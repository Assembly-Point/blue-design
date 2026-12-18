// Vite dev plugin: "stable mode". Keeps hot reload available but lets you freeze it.
// While stable (?stable=1, or remembered), the HMR socket's updates, full reloads, errors and
// reconnect-reloads are held back: no surprise refresh, no broken-build overlay. A small pill in the
// top right shows the state, how many changes are waiting, and a Refresh button applies them.
// Dev server only; nothing ships to production.

// biome-ignore lint/complexity/noUselessStringRaw: keeps the injected script's backslashes literal
const CLIENT = String.raw`(() => {
  const KEY = 'blue-design-stable';
  const read = () => {
    const q = new URLSearchParams(location.search).get('stable');
    if (q === '1' || q === '0') return q === '1';
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  };
  const write = (on) => {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
    const u = new URL(location.href);
    u.searchParams.set('stable', on ? '1' : '0');
    history.replaceState(history.state, '', u);
  };
  const st = { pending: 0, error: '' };
  let render = () => {};
  const HELD = new Set(['update', 'full-reload', 'prune', 'error']);

  const Native = window.WebSocket;
  window.WebSocket = class extends Native {
    constructor(url, protocols) {
      super(url, protocols);
      if (![].concat(protocols || []).includes('vite-hmr')) return;
      const add = this.addEventListener.bind(this);
      this.addEventListener = (type, fn, opts) => {
        if (type === 'message') {
          return add(type, (ev) => {
            let msg;
            try { msg = JSON.parse(ev.data); } catch { return fn(ev); }
            if (!read() || !HELD.has(msg.type)) {
              if (msg.type === 'update' || msg.type === 'full-reload') st.error = '';
              render();
              return fn(ev);
            }
            if (msg.type === 'error') st.error = (msg.err && msg.err.message) || 'Build error';
            else { st.pending += 1; st.error = ''; }
            render();
          }, opts);
        }
        if (type === 'close') {
          // The client reloads the page once the server comes back; hold that too.
          return add(type, (ev) => {
            if (!read()) return fn(ev);
            st.pending += 1;
            render();
          }, opts);
        }
        return add(type, fn, opts);
      };
    }
  };

  const mount = () => {
    const host = document.createElement('div');
    host.id = 'blue-design-stable-mode';
    host.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483000;';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' +
      '.p{display:flex;align-items:center;gap:6px;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:999px;border:1px solid rgba(128,128,128,.45);background:rgba(20,20,24,.88);color:#eee;cursor:pointer;backdrop-filter:blur(6px)}' +
      '.p:hover,.p:focus-visible{background:#2d2d36}' +
      '.d{width:8px;height:8px;border-radius:50%;background:#3ecf6e}' +
      '.stable .d{background:#f5b53d}.bad .d{background:#ef4b4b}' +
      '.r{border:0;border-radius:999px;padding:4px 8px;font:inherit;background:#f5b53d;color:#111;cursor:pointer}' +
      '.r:hover,.r:focus-visible{background:#ffd27a}' +
      '.w{display:flex;gap:6px;align-items:center}' +
      '</style><div class="w"><button class="p" id="t" type="button"></button><button class="r" id="r" type="button" hidden>Refresh</button></div>';
    const t = root.getElementById('t');
    const r = root.getElementById('r');
    render = () => {
      const on = read();
      t.className = 'p' + (on ? ' stable' : '') + (st.error ? ' bad' : '');
      t.innerHTML = '<span class="d"></span>' + (on ? 'Stable' : 'Live') +
        (st.error ? ' · build broken' : st.pending ? ' · ' + st.pending + ' waiting' : '');
      t.title = on ? 'Stable: hot reload is paused. Click to go live.' : 'Live: hot reload is on. Click to freeze.';
      t.setAttribute('aria-pressed', String(on));
      r.hidden = !(on && (st.pending || st.error));
      r.textContent = st.error ? 'Refresh (broken)' : 'Refresh';
    };
    t.onclick = () => {
      const next = !read();
      write(next);
      if (!next && st.pending && !st.error) return location.reload();
      render();
    };
    r.onclick = () => location.reload();
    document.body.appendChild(host);
    render();
  };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();`;

export function stableMode() {
  return {
    name: 'blue-design-stable-mode',
    apply: 'serve',
    transformIndexHtml() {
      return [{ tag: 'script', children: CLIENT, injectTo: 'head-prepend' }];
    },
  };
}
