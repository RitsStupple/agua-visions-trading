import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MapPin, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import {
  MAP_GEOGRAPHY,
  NATIONAL_LABELS,
  QUICK_JUMP_ORDER,
  REGION_COVERAGE,
  SERVICE_HUBS,
  type DeliveryTier,
  type RegionBoundary,
} from '../data/regions';

interface PhilippinesCoverageMapProps {
  deliveryRegionId: string;
  onRequestRegionQuote: (regionId: string) => void;
}

interface ViewState {
  x: number;
  y: number;
  zoom: number;
}

const { width: MAP_W, height: MAP_H, scale: SCALE, originX: ORIGIN_X, originY: ORIGIN_Y } = MAP_GEOGRAPHY;
const RAD = Math.PI / 180;

function project(lat: number, lng: number) {
  return {
    x: ORIGIN_X + SCALE * lng * RAD,
    y: ORIGIN_Y - SCALE * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)),
  };
}

function clampView(x: number, y: number, zoom: number): ViewState {
  if (zoom <= 1.01) return { x: 0, y: 0, zoom: 1 };
  const padX = (MAP_W / zoom) * 0.35;
  const padY = (MAP_H / zoom) * 0.35;
  return {
    zoom,
    x: Math.max(-padX, Math.min(MAP_W - MAP_W / zoom + padX, x)),
    y: Math.max(-padY, Math.min(MAP_H - MAP_H / zoom + padY, y)),
  };
}

const TIER_BADGE_CLASS: Record<DeliveryTier, string> = {
  hq: 'bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
  express: 'bg-teal-100 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300',
  nationwide: 'bg-slate-200/80 dark:bg-slate-400/15 text-slate-700 dark:text-slate-300',
};

const TIER_DOT_CLASS: Record<DeliveryTier, string> = {
  hq: 'bg-sky-500',
  express: 'bg-teal-500',
  nationwide: 'bg-slate-500',
};

export function PhilippinesCoverageMap({ deliveryRegionId, onRequestRegionQuote }: PhilippinesCoverageMapProps) {
  const [regions, setRegions] = useState<RegionBoundary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const hasSelection = selectedId !== null;
  const [view, setView] = useState<ViewState>({ x: 0, y: 0, zoom: 1 });
  const [tooltip, setTooltip] = useState<{ text: string; left: number; top: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hubListRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingRegion = useRef<string | null>(null);

  // Keep latest view in ref for smooth rAF camera glides & drag
  const viewRef = useRef<ViewState>(view);
  viewRef.current = view;
  const animRafRef = useRef<number | null>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    pointerId: number;
    captured: boolean;
    startView: ViewState;
  } | null>(null);
  const didPanRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let active = true;
    let fetched = false;
    const aborter = new AbortController();

    const loadBoundaries = () => {
      if (fetched) return;
      fetched = true;
      fetch('/assets/ph-regions.json', { signal: aborter.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Could not load the coverage map');
          return res.json() as Promise<RegionBoundary[]>;
        })
        .then((data) => {
          if (!Array.isArray(data) || data.length !== QUICK_JUMP_ORDER.length ||
              new Set(data.map((region) => region?.id)).size !== QUICK_JUMP_ORDER.length ||
              !data.every((region) => region && Object.hasOwn(REGION_COVERAGE, region.id) && region.path &&
                region.bounds?.length === 4 && region.bounds.every(Number.isFinite))) {
            throw new Error('Invalid coverage boundaries');
          }
          if (active) setRegions(data);
        })
        .catch(() => {
          if (active) setLoadFailed(true);
        });
    };

    if (loadAttempt || !('IntersectionObserver' in window)) {
      loadBoundaries();
      return () => {
        active = false;
        aborter.abort();
      };
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadBoundaries();
          obs.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    obs.observe(el);

    return () => {
      active = false;
      aborter.abort();
      obs.disconnect();
    };
  }, [loadAttempt]);

  const cancelAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const animateViewTo = useCallback(
    (target: ViewState, duration = 520) => {
      cancelAnim();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || duration <= 0) {
        setView(target);
        return;
      }

      const start = { ...viewRef.current };
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min((now - startTime) / duration, 1);
        const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        setView({
          x: start.x + (target.x - start.x) * ease,
          y: start.y + (target.y - start.y) * ease,
          zoom: start.zoom + (target.zoom - start.zoom) * ease,
        });
        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [cancelAnim]
  );

  useEffect(() => cancelAnim, [cancelAnim]);

  const scrollChipIntoCenter = useCallback((regionId: string) => {
    const list = hubListRef.current;
    const chip = chipRefs.current[regionId];
    if (!list || !chip) return;
    const targetTop = list.scrollTop + chip.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - chip.clientHeight) / 2;
    list.scrollTo({
      top: Math.max(0, targetTop),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, []);

  const focusRegion = useCallback(
    (regionId: string) => {
      setTooltip(null);
      setSelectedId(regionId);
      scrollChipIntoCenter(regionId);

      const reg = regions.find((r) => r.id === regionId);
      if (!reg) {
        pendingRegion.current = regionId;
        return;
      }
      pendingRegion.current = null;

      const [left, top, right, bottom] = reg.bounds;
      const zoom = Math.max(1.65, Math.min(4.2, MAP_W / (right - left + 75), MAP_H / (bottom - top + 75)));
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      const target = clampView(centerX - MAP_W / zoom / 2, centerY - MAP_H / zoom / 2, zoom);
      animateViewTo(target, 540);
    },
    [regions, animateViewTo, scrollChipIntoCenter]
  );

  useEffect(() => {
    if (regions.length && pendingRegion.current) focusRegion(pendingRegion.current);
  }, [regions, focusRegion]);

  const resetToFullMap = useCallback(() => {
    setTooltip(null);
    setSelectedId(null);
    pendingRegion.current = null;
    animateViewTo({ x: 0, y: 0, zoom: 1 }, 460);
  }, [animateViewTo]);

  const zoomBy = useCallback(
    (factor: number) => {
      const cur = viewRef.current;
      const nextZoom = Math.max(1, Math.min(5.5, cur.zoom * factor));
      const target = clampView(
        cur.x + (MAP_W / cur.zoom - MAP_W / nextZoom) / 2,
        cur.y + (MAP_H / cur.zoom - MAP_H / nextZoom) / 2,
        nextZoom
      );
      animateViewTo(target, 300);
    },
    [animateViewTo]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    dragRef.current = null;
    didPanRef.current = false;
    if (viewRef.current.zoom <= 1.01) return;
    cancelAnim();
    // IMPORTANT: Do NOT call setPointerCapture here — only capture after a 4px drag
    // so clicking another region while zoomed in ALWAYS hits the clicked <path>!
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      captured: false,
      startView: { ...viewRef.current },
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId || !svgRef.current) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!didPanRef.current && Math.hypot(dx, dy) < 4) return;
    if (!drag.captured) {
      drag.captured = true;
      try {
        svgRef.current.setPointerCapture(drag.pointerId);
      } catch {
        // ignore
      }
    }
    didPanRef.current = true;
    const matrix = svgRef.current.getScreenCTM();
    if (!matrix) return;
    const currentZoom = viewRef.current.zoom;
    setView(
      clampView(
        drag.startView.x - dx / matrix.a * currentZoom / drag.startView.zoom,
        drag.startView.y - dy / matrix.d * currentZoom / drag.startView.zoom,
        drag.startView.zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
  };

  const handleShowTooltip = (e: React.MouseEvent, text: string) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const estHalfW = Math.min(140, Math.max(75, text.length * 3.8));
    const left = Math.min(Math.max(e.clientX - rect.left, estHalfW), Math.max(estHalfW, rect.width - estHalfW));
    const top = Math.max(e.clientY - rect.top - 14, 34);
    setTooltip({ text, left, top });
  };

  const visibleRegionIds = useMemo(() => {
    const terms = search.toLocaleLowerCase('en-PH').trim().split(/\s+/).filter(Boolean);
    return QUICK_JUMP_ORDER.filter((id) => {
      const { shortLabel, title, areas, code } = REGION_COVERAGE[id];
      const searchable = [shortLabel, title, areas, code].join(' ').toLocaleLowerCase('en-PH');
      return terms.every((term) => searchable.includes(term));
    });
  }, [search]);
  const activeInfo = selectedId ? REGION_COVERAGE[selectedId] : null;
  const viewBox = `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${(MAP_W / view.zoom).toFixed(2)} ${(MAP_H / view.zoom).toFixed(2)}`;

  return (
    <section
      id="coverage"
      className="py-20 lg:py-28 bg-gradient-to-b from-[#EFF6FC] to-[#F3F8FC] dark:from-[#06121A] dark:to-[#06121A] border-b border-slate-900/8 dark:border-sky-300/12"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-600 dark:text-sky-400 mb-3">
            NATIONWIDE AVAILABILITY • PHILIPPINE COVERAGE MAP
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.9rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-slate-950 dark:text-sky-50 mb-4">
            Where we are <em className="editorial-italic text-sky-600 dark:text-sky-400">available.</em>
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300/85">
            Check dispatch estimates and service areas across all 18 Philippine regions. Select a region on the map or in the list to add it to your quotation request.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 items-start">
          {/* Interactive Map Card */}
          <div className="rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/15 shadow-[0_18px_40px_-12px_rgba(7,45,72,0.12)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col">
            {/* Map Toolbar */}
            <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3.5 border-b border-slate-900/8 dark:border-sky-300/12">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-sky-50">
                <MapPin size={16} className="text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{activeInfo ? activeInfo.title.split(' — ')[0] : 'Philippines Coverage (18 Regions)'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5" role="group" aria-label="Map zoom controls">
                <button
                  type="button"
                  onClick={() => zoomBy(1.4)}
                  disabled={!regions.length || view.zoom >= 5.5}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-lg border border-slate-900/15 dark:border-sky-300/20 bg-[#F3F8FC] dark:bg-[#07151F] text-slate-800 dark:text-sky-100 grid place-items-center hover:border-sky-500 hover:text-sky-600 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => zoomBy(1 / 1.4)}
                  disabled={!regions.length || view.zoom <= 1.01}
                  aria-label="Zoom out"
                  className="w-8 h-8 rounded-lg border border-slate-900/15 dark:border-sky-300/20 bg-[#F3F8FC] dark:bg-[#07151F] text-slate-800 dark:text-sky-100 grid place-items-center hover:border-sky-500 hover:text-sky-600 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <Minus size={15} />
                </button>
                <button
                  type="button"
                  onClick={resetToFullMap}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-900/15 dark:border-sky-300/20 bg-[#F3F8FC] dark:bg-[#07151F] text-xs font-bold text-slate-800 dark:text-sky-100 hover:border-sky-500 hover:text-sky-600 cursor-pointer transition-colors"
                >
                  <RotateCcw size={12} />
                  <span>Reset map</span>
                </button>
              </div>
            </div>

            {/* Map SVG Canvas */}
            <div
              ref={wrapRef}
              className="relative w-full aspect-[440/480] max-h-[560px] overflow-hidden select-none bg-[#E7F2F6] dark:bg-[#091E2D]"
            >
              {!regions.length && <div role="status" className="absolute inset-0 z-10 grid place-items-center px-5 text-center text-sm text-slate-700 dark:text-slate-200">
                <div className="max-w-xs rounded-xl border border-slate-900/10 bg-white p-4 dark:border-sky-300/20 dark:bg-[#0B1D28]">
                  {loadFailed ? <><p>Map boundaries are unavailable. You can still select a delivery region from the list.</p>
                    <button type="button" className="mt-3 font-bold text-sky-700 underline dark:text-sky-300" onClick={() => { setLoadFailed(false); setLoadAttempt((n) => n + 1); }}>Retry map</button></> : 'Loading region boundaries…'}
                </div>
              </div>}
              <svg
                ref={svgRef}
                viewBox={viewBox}
                style={{ '--map-zoom': view.zoom.toFixed(3) } as React.CSSProperties}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onLostPointerCapture={handlePointerUp}
                onPointerLeave={() => { if (!dragRef.current?.captured) dragRef.current = null; setTooltip(null); }}
                className={`ph-svg w-full h-full block ${hasSelection ? 'has-selection' : ''} ${
                  view.zoom > 1.01 ? 'touch-none cursor-grab active:cursor-grabbing' : 'touch-pan-y'
                }`}
                role="group"
                aria-label="Interactive map of the Philippines showing Agua Visions Trading delivery regions"
              >
                <defs>
                  <pattern id="phOceanGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                    <path
                      d="M 28 0 L 0 0 0 28"
                      fill="none"
                      className="stroke-sky-600/10 dark:stroke-sky-400/10"
                      strokeWidth="0.8"
                    />
                  </pattern>
                </defs>

                {/* Overscan ocean grid so edge centering never shows blank edges */}
                <rect x={-220} y={-265} width={MAP_W + 440} height={MAP_H + 530} fill="url(#phOceanGrid)" />

                {/* 18 Regions */}
                <g>
                  {regions.map((reg) => {
                    const info = REGION_COVERAGE[reg.id] ?? { tier: 'nationwide' as DeliveryTier, eta: '2–5 Days' };
                    const isSelected = hasSelection && reg.id === selectedId;
                    return (
                      <path
                        key={reg.id}
                        d={reg.path}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isSelected}
                        aria-label={`${reg.name} — ${info.eta}`}
                        className={`map-region tier-${info.tier} ${isSelected ? 'is-selected' : ''}`}
                        onMouseMove={(e) => handleShowTooltip(e, `${reg.name} • ${info.eta}`)}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => {
                          if (didPanRef.current) return;
                          focusRegion(reg.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            focusRegion(reg.id);
                          }
                        }}
                      />
                    );
                  })}
                </g>

                {/* Offshore National Region Labels */}
                <g pointerEvents="none">
                  {regions.map((reg) => {
                    const pos = NATIONAL_LABELS[reg.id] ?? reg.label;
                    if (!pos) return null;
                    return (
                      <text key={`lbl-${reg.id}`} x={pos[0]} y={pos[1]} textAnchor="middle" className="map-region-label">
                        {reg.short || reg.id}
                      </text>
                    );
                  })}
                </g>

                {/* Service Hub Pins */}
                <g>
                  {SERVICE_HUBS.map((hub) => {
                    const pt = project(hub.lat, hub.lng);
                    return (
                      <g
                        key={hub.id}
                        transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
                        role="button"
                        tabIndex={0}
                        aria-label={hub.name}
                        className="cursor-pointer"
                        onMouseMove={(e) => handleShowTooltip(e, hub.name)}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (didPanRef.current) return;
                          focusRegion(hub.regionId);
                        }}
                      >
                        {hub.isHq ? (
                          <>
                            <circle r={10} className="hq-pulse-ring" />
                            <circle r={5.2} className="fill-sky-600 dark:fill-sky-400 stroke-white dark:stroke-[#06121A]" strokeWidth={2} />
                          </>
                        ) : (
                          <circle r={3.4} className="fill-slate-900 dark:fill-sky-50 stroke-white dark:stroke-[#06121A] hover:fill-sky-500 transition-colors" strokeWidth={1.5} />
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Floating Clamped Tooltip */}
              {tooltip && (
                <div
                  style={{ left: tooltip.left, top: tooltip.top }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-full px-3 py-1.5 rounded-lg bg-[#061821]/95 dark:bg-[#0C1F2B]/96 border border-sky-400/25 text-white text-xs font-semibold whitespace-nowrap shadow-lg z-10"
                >
                  {tooltip.text}
                </div>
              )}
            </div>

            {/* Map Legend & Attribution Footer */}
            <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3.5 border-t border-slate-900/8 dark:border-sky-300/12 bg-white dark:bg-[#0B1D28]">
              <div className="flex items-center flex-wrap gap-4 text-xs font-bold text-[#243B53] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-600" />
                  HQ &amp; Direct Fleet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-600" />
                  Express Luzon (1–2 Days)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#6E9BB8]" />
                  Nationwide Dispatch
                </span>
              </div>
              <a
                href="/assets/regional-map-license.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[0.68rem] text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:underline"
              >
                NAMRIA / PSA Boundaries
              </a>
            </div>
          </div>

          <aside className="min-w-0 rounded-3xl border border-slate-900/10 bg-white p-4 shadow-sm dark:border-sky-300/15 dark:bg-[#0B1D28] sm:p-5" aria-labelledby="delivery-regions-title">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 id="delivery-regions-title" className="text-lg font-extrabold text-slate-950 dark:text-sky-50">Delivery regions</h3>
                <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-800 dark:bg-teal-500/15 dark:text-teal-200" role="status">
                  {visibleRegionIds.length} {visibleRegionIds.length === 1 ? 'region' : 'regions'}
                </span>
              </div>
              <label className="relative mb-3 block">
                <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500 dark:text-slate-300" />
                <input type="search" aria-label="Search delivery regions" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search region, province or city"
                  className="w-full rounded-xl border border-slate-900/15 bg-[#F3F8FC] py-2.5 pl-9 pr-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-sky-300/20 dark:bg-[#07151F] dark:text-sky-50" />
              </label>
              {!visibleRegionIds.length && <p className="py-4 text-sm text-slate-700 dark:text-slate-300">No regions match this search. Try a region name or province, or <button type="button" className="font-bold underline" onClick={() => setSearch('')}>clear the search</button>.</p>}

              <div
                ref={hubListRef}
                className="grid gap-2 max-h-[272px] overflow-y-auto p-1 [scrollbar-width:thin]"
              >
                {visibleRegionIds.map((regId) => {
                  const info = REGION_COVERAGE[regId];
                  const active = selectedId === regId;
                  return (
                    <button
                      key={regId}
                      ref={(el) => {
                        chipRefs.current[regId] = el;
                      }}
                      type="button"
                      aria-pressed={active}
                      onClick={() => focusRegion(regId)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-100/80 dark:bg-sky-500/18'
                          : 'border-slate-900/8 dark:border-sky-300/12 bg-[#F3F8FC] dark:bg-[#07151F] hover:border-sky-500/50'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${TIER_DOT_CLASS[info.tier]}`} />
                      <span className="min-w-0 flex-1 text-xs font-bold text-slate-950 dark:text-sky-50">
                        {info.shortLabel}
                      </span>
                      <span
                        className={`font-mono text-[0.65rem] font-semibold whitespace-nowrap ${
                          active ? 'text-sky-700 dark:text-sky-300' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {info.shortEta}
                      </span>
                    </button>
                  );
                })}
              </div>
              <section aria-label="Selected delivery region" className="mt-4 border-t border-slate-900/10 pt-4 dark:border-sky-300/15">
                <div aria-live="polite">
                  {activeInfo ? <>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TIER_BADGE_CLASS[activeInfo.tier]}`}>{activeInfo.tierLabel}</span>
                      {deliveryRegionId === activeInfo.id && <span className="text-xs font-semibold text-teal-800 dark:text-teal-200">Selected for your RFQ</span>}
                    </div>
                    <h4 className="mb-1 text-lg font-extrabold text-slate-950 dark:text-sky-50">{activeInfo.title}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{activeInfo.desc}</p>
                    <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-lg bg-[#F3F8FC] p-2.5 dark:bg-[#07151F]"><dt className="text-xs text-slate-600 dark:text-slate-300">Estimated dispatch</dt><dd className="text-sm font-bold">{activeInfo.eta}</dd></div>
                      <div className="rounded-lg bg-[#F3F8FC] p-2.5 dark:bg-[#07151F]"><dt className="text-xs text-slate-600 dark:text-slate-300">Key areas served</dt><dd className="text-sm font-bold">{activeInfo.areas}</dd></div>
                    </dl>
                  </> : <p className="text-sm text-slate-600 dark:text-slate-300">Select a region to see its service areas and estimated dispatch.</p>}
                </div>
                {activeInfo && <button type="button" onClick={() => onRequestRegionQuote(activeInfo.id)}
                  className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#075E65] px-4 py-2 text-sm font-bold text-white hover:bg-[#064E54] dark:bg-teal-300 dark:text-[#102D40] dark:hover:bg-teal-200">
                  Request quote for this area <ArrowRight size={16} aria-hidden="true" />
                </button>}
              </section>
          </aside>
        </div>
      </div>
    </section>
  );
}
