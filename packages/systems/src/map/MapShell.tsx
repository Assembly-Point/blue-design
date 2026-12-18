/**
 * MapShell.tsx: the interactive map view: layers by category, a selected event, previous and next
 *
 * Context: some Blue Design apps show places on a map (events, sites, routes). This is the map screen they
 * share: a basemap, one layer per category that can be switched on and off, and a card for the chosen
 * event with previous and next buttons. The map engine (MapLibre) is loaded here, and the decisions
 * (what to draw, what changed, which event is on top) come from model.ts, so they can be tested alone.
 * What it implements: MapShell creates the map once, then uses diffLayers() so that a category change
 * only touches the layers that actually changed. A click picks the topmost feature (pickTopmost). The
 * selected event is written to the URL (withEventParam), so a link opens the same place, and
 * readEventParam restores it on load. Loading and error states are shown as text, and every string
 * comes from mapMessages in French and English.
 * Gotcha: MapLibre needs a browser, so this file must not render during server rendering.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';
import { ChevronLeft, ChevronRight, Layers, MapPin, X } from 'lucide-react';
import type maplibregl from 'maplibre-gl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Btn, frosted, type Lang, tk } from '../kit';
import {
  type BasemapProvider,
  countByCategory,
  diffLayers,
  type LayerSpec,
  layersFromEvents,
  type MapEvent,
  neighbours,
  pickTopmost,
  readEventParam,
  withEventParam,
} from './model';

export const mapMessages = defineMessages(
  {
    'Map.Categories.Label': 'Catégories',
    'Map.Event.Close.Label': 'Fermer',
    'Map.Event.Prev.Label': 'Précédent',
    'Map.Event.Next.Label': 'Suivant',
    'Map.Event.Of': 'sur',
    'Map.Events.Empty': 'Aucun événement dans ces catégories',
    'Map.Status.Loading': 'Chargement de la carte',
    'Map.Status.Error': 'La carte n’a pas pu démarrer',
  },
  {
    'Map.Categories.Label': 'Categories',
    'Map.Event.Close.Label': 'Close',
    'Map.Event.Prev.Label': 'Previous',
    'Map.Event.Next.Label': 'Next',
    'Map.Event.Of': 'of',
    'Map.Events.Empty': 'No events in these categories',
    'Map.Status.Loading': 'Loading map',
    'Map.Status.Error': 'The map could not start',
  },
);

export const { useT: useMapT } = createI18n(mapMessages);
registerCatalog('systems.map', mapMessages); // catalogs.test.ts reads this registry

export interface MapCategory {
  id: string;
  label: string;
  color: string;
}

/** `?event=` state, written with replaceState so Back does not fill with selections. */
export function useEventParam(): [string | null, (id: string | null) => void] {
  const [id, setId] = useState<string | null>(() =>
    typeof window === 'undefined' ? null : readEventParam(window.location.search),
  );
  const set = useCallback((next: string | null) => {
    setId(next);
    if (typeof window !== 'undefined')
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${withEventParam(window.location.search, next)}${window.location.hash}`,
      );
  }, []);
  return [id, set];
}

export interface CategoryBarProps {
  categories: MapCategory[];
  counts: Record<string, number>;
  enabled: ReadonlySet<string>;
  onToggle: (id: string) => void;
  lang?: Lang;
}

/** Toggle chips with live counts. */
export function CategoryBar({
  categories,
  counts,
  enabled,
  onToggle,
  lang = 'fr',
}: CategoryBarProps) {
  const t = useMapT(lang);
  return (
    <div
      role="toolbar"
      aria-label={t('Map.Categories.Label')}
      style={{
        ...frosted,
        borderRadius: 999,
        padding: 4,
        display: 'flex',
        gap: 4,
        overflowX: 'auto',
        maxWidth: '100%',
      }}
    >
      {categories.map((c) => (
        <Btn
          key={c.id}
          pressed={enabled.has(c.id)}
          icon={<span style={{ width: 10, height: 10, borderRadius: 5, background: c.color }} />}
          onClick={() => onToggle(c.id)}
          style={{ borderRadius: 999, whiteSpace: 'nowrap' }}
        >
          {c.label} {counts[c.id] ?? 0}
        </Btn>
      ))}
    </div>
  );
}

export interface EventPanelProps {
  event: MapEvent;
  ids: string[];
  onSelect: (id: string | null) => void;
  lang?: Lang;
}

/** Detail panel with keyboard-friendly prev/next following the filtered list. */
export function EventPanel({ event, ids, onSelect, lang = 'fr' }: EventPanelProps) {
  const t = useMapT(lang);
  const n = neighbours(ids, event.id);
  return (
    <article aria-label={event.title} style={{ display: 'grid', gap: 8 }}>
      <header
        style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}
      >
        <h3 style={{ margin: 0, fontSize: 16 }}>{event.title}</h3>
        <Btn
          aria-label={t('Map.Event.Close.Label')}
          icon={<X size={16} />}
          onClick={() => onSelect(null)}
        />
      </header>
      {event.date && <span style={{ color: tk('mute'), fontSize: 13 }}>{event.date}</span>}
      {event.summary && <p style={{ margin: 0 }}>{event.summary}</p>}
      <footer
        style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'space-between' }}
      >
        <Btn
          aria-label={t('Map.Event.Prev.Label')}
          icon={<ChevronLeft size={16} />}
          disabled={!n.prev}
          onClick={() => onSelect(n.prev)}
        />
        <span style={{ fontSize: 13, color: tk('mute') }}>
          {n.index + 1} {t('Map.Event.Of')} {ids.length}
        </span>
        <Btn
          aria-label={t('Map.Event.Next.Label')}
          icon={<ChevronRight size={16} />}
          disabled={!n.next}
          onClick={() => onSelect(n.next)}
        />
      </footer>
    </article>
  );
}

export interface MapShellProps {
  events: MapEvent[];
  categories: MapCategory[];
  basemap: BasemapProvider;
  lang?: Lang;
  mode?: 'light' | 'dark';
  /** "side" docks the panel on the right; "sheet" slides it up from the bottom (phones). */
  panel?: 'side' | 'sheet';
  height?: number | string;
}

type MapLib = typeof import('maplibre-gl');

function syncLayers(map: maplibregl.Map, applied: { current: LayerSpec[] }, next: LayerSpec[]) {
  const d = diffLayers(applied.current, next);
  for (const id of [...d.remove, ...d.update.map((l) => l.id)]) {
    if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource(id)) map.removeSource(id);
  }
  for (const l of [...d.add, ...d.update].sort((a, b) => a.order - b.order)) {
    map.addSource(l.id, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: l.features.map((f) => ({
          type: 'Feature',
          properties: { id: f.id },
          geometry: { type: 'Point', coordinates: [f.lng, f.lat] },
        })),
      },
    });
    map.addLayer({
      id: l.id,
      type: 'circle',
      source: l.id,
      paint: {
        'circle-radius': 7,
        'circle-color': l.color,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    });
  }
  applied.current = next;
}

export function MapShell({
  events,
  categories,
  basemap,
  lang = 'fr',
  mode = 'dark',
  panel = 'side',
  height = 460,
}: MapShellProps) {
  const t = useMapT(lang);
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const applied = useRef<LayerSpec[]>([]);
  const specsRef = useRef<LayerSpec[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [enabled, setEnabled] = useState<ReadonlySet<string>>(
    () => new Set(categories.map((c) => c.id)),
  );
  const [selectedId, select] = useEventParam();
  const colors = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.color])),
    [categories],
  );
  const visible = useMemo(() => events.filter((e) => enabled.has(e.category)), [events, enabled]);
  const specs = useMemo(() => layersFromEvents(events, colors, enabled), [events, colors, enabled]);
  const selected = visible.find((e) => e.id === selectedId) ?? null;
  specsRef.current = specs;

  // biome-ignore lint/correctness/useExhaustiveDependencies: the map is created once per basemap and mode
  useEffect(() => {
    let disposed = false;
    let map: maplibregl.Map | null = null;
    (async () => {
      try {
        const mod = await import('maplibre-gl');
        await import('maplibre-gl/dist/maplibre-gl.css');
        if (disposed || !host.current) return;
        const L = (mod as { default?: MapLib }).default ?? mod;
        map = new L.Map({
          container: host.current,
          style: basemap.style(mode) as never,
          center: [-73.6, 45.5],
          zoom: 9,
          attributionControl: { compact: true },
        });
        mapRef.current = map;
        map.on('load', () => {
          applied.current = [];
          syncLayers(map as maplibregl.Map, applied, specsRef.current);
          setStatus('ready');
        });
        map.on('click', (e) => {
          const ids = specsRef.current
            .map((s) => s.id)
            .filter((id) => (map as maplibregl.Map).getLayer(id));
          const feats = ids.length
            ? (map as maplibregl.Map).queryRenderedFeatures(e.point, { layers: ids })
            : [];
          const hit = pickTopmost(
            feats.map((f) => ({ layerId: f.layer.id, featureId: String(f.properties?.id) })),
            specsRef.current,
          );
          select(hit ? hit.featureId : null);
        });
      } catch {
        if (!disposed) setStatus('error');
      }
    })();
    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
      applied.current = [];
    };
  }, [basemap, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && status === 'ready') syncLayers(map, applied, specs);
  }, [specs, status]);

  useEffect(() => {
    if (selected && mapRef.current && status === 'ready')
      mapRef.current.easeTo({ center: [selected.lng, selected.lat], duration: 400 });
  }, [selected, status]);

  const toggle = (id: string) =>
    setEnabled((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const side = panel === 'side';
  const panelNode = selected && (
    <div
      style={{
        ...frosted,
        position: 'absolute',
        zIndex: 5,
        borderRadius: 12,
        padding: 12,
        color: tk('fg'),
        overflow: 'auto',
        ...(side
          ? { top: 12, right: 12, bottom: 64, width: 'min(320px, calc(100% - 24px))' }
          : { left: 12, right: 12, bottom: 64, maxHeight: '45%' }),
      }}
    >
      <EventPanel event={selected} ids={visible.map((e) => e.id)} onSelect={select} lang={lang} />
    </div>
  );
  return (
    <div
      style={{
        position: 'relative',
        height,
        borderRadius: 12,
        overflow: 'hidden',
        border: `1px solid ${tk('line')}`,
        background: tk('panel'),
      }}
    >
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {status !== 'ready' && (
        <p
          role="status"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            margin: 0,
            color: tk(status === 'error' ? 'bad' : 'mute'),
          }}
        >
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <MapPin size={16} aria-hidden />
            {status === 'error' ? t('Map.Status.Error') : t('Map.Status.Loading')}
          </span>
        </p>
      )}
      {panelNode}
      <div
        style={{
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 12,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <CategoryBar
          categories={categories}
          counts={countByCategory(events)}
          enabled={enabled}
          onToggle={toggle}
          lang={lang}
        />
      </div>
      {visible.length === 0 && (
        <p
          style={{
            ...frosted,
            position: 'absolute',
            top: 12,
            left: 12,
            margin: 0,
            padding: '6px 12px',
            borderRadius: 999,
            color: tk('mute'),
          }}
        >
          <Layers size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />
          {t('Map.Events.Empty')}
        </p>
      )}
    </div>
  );
}
