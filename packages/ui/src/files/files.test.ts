import { describe, expect, it } from 'vitest';
import { matchesAccept } from './accept';
import { convertFile, csvToRows, registerConverter } from './convert';
import { ingestFiles, ingestUrls } from './ingest';

const file = (name: string, body: string, type = '') => new File([body], name, { type });

describe('matchesAccept', () => {
  it('matches extensions, wildcards and exact types; empty takes all', () => {
    const png = file('a.PNG', '', 'image/png');
    expect(matchesAccept(png, '.png')).toBe(true);
    expect(matchesAccept(png, ['application/pdf', 'image/*'])).toBe(true);
    expect(matchesAccept(png, 'image/jpeg, .pdf')).toBe(false);
    expect(matchesAccept(png)).toBe(true);
  });
});

describe('ingestFiles', () => {
  it('rejects by type, size and count with a reason', async () => {
    const out = await ingestFiles(
      [
        file('a.txt', 'aaaa'),
        file('b.png', 'x', 'image/png'),
        file('c.txt', 'c'),
        file('d.txt', 'd'),
      ],
      { accept: '.txt', maxSize: 3, maxFiles: 2 },
    );
    expect(out.map((o) => o.reason ?? o.status)).toEqual(['size', 'type', 'imported', 'imported']);
    const third = await ingestFiles([file('a.txt', 'a'), file('b.txt', 'b')], { multiple: false });
    expect(third.map((o) => o.reason ?? o.status)).toEqual(['imported', 'count']);
  });

  it('reads text on import and links without reading in link mode', async () => {
    const [imp] = await ingestFiles([file('n.txt', 'hello')], { readAs: 'text' });
    expect(imp?.text).toBe('hello');
    const [lnk] = await ingestFiles([file('n.txt', 'hello')], { mode: 'link', readAs: 'text' });
    expect(lnk?.status).toBe('linked');
    expect(lnk?.url).toMatch(/^blob:/);
    expect(lnk?.text).toBeUndefined();
  });

  it('auto mode links big files and listed types, imports the rest', async () => {
    const o = { mode: 'auto', linkAbove: 5, linkAccept: 'video/*' } as const;
    const out = await ingestFiles(
      [file('big.bin', '123456'), file('s.txt', '12'), file('v.mp4', '1', 'video/mp4')],
      o,
    );
    expect(out.map((i) => i.status)).toEqual(['linked', 'imported', 'linked']);
  });

  it('converts on import with a matching local rule and keeps the original on failure', async () => {
    const csv = file('t.csv', 'a,b\n1,"x,y"\n', 'text/csv');
    const [done] = await ingestFiles([csv], {
      convert: [{ from: '.csv', to: 'application/json' }],
    });
    expect(done?.converted).toBe(true);
    expect(done?.name).toBe('t.json');
    const text = (await done?.file?.text()) ?? '';
    expect(JSON.parse(text)).toEqual([{ a: '1', b: 'x,y' }]);
    const [failed] = await ingestFiles([csv], { convert: [{ from: '.csv', to: 'image/gif' }] });
    expect(failed?.converted).toBe(false);
    expect(failed?.convertError).toMatch(/No converter/);
    expect(failed?.file).toBe(csv);
  });

  it('skips server converters unless localOnly is off', async () => {
    const off = registerConverter({
      id: 'remote',
      from: '.zzz',
      to: 'text/plain',
      ext: '.txt',
      local: false,
      convert: async () => new Blob(['ok']),
    });
    const f = file('x.zzz', 'q');
    await expect(convertFile(f, { from: '.zzz', to: 'text/plain' })).rejects.toThrow();
    expect((await convertFile(f, { from: '.zzz', to: 'text/plain' }, false)).name).toBe('x.txt');
    off();
  });
});

describe('ingestUrls and csv', () => {
  it('links dropped URLs as they are, filtered by accept', () => {
    const out = ingestUrls(['https://h/a/photo%201.png?x=1', 'https://h/doc.pdf'], '.png');
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      status: 'linked',
      name: 'photo 1.png',
      url: 'https://h/a/photo%201.png?x=1',
    });
  });
  it('parses quoted CSV', () => {
    expect(csvToRows('h\n"a ""q"" b"\n')).toEqual([{ h: 'a "q" b' }]);
  });
});
