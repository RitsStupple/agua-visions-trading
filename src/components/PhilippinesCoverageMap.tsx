import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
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
  onRequestRegionQuote: (regionTitle: string) => void;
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

export function PhilippinesCoverageMap({ onRequestRegionQuote }: PhilippinesCoverageMapProps) {
  const [regions, setRegions] = useState<RegionBoundary[]>([]);
  const [selectedId, setSelectedId] = useState<string>('01');
  const [hasSelection, setHasSelection] = useState(false);
  const [view, setView] = useState<ViewState>({ x: 0, y: 0, zoom: 1 });
  const [tooltip, setTooltip] = useState<{ text: string; left: number; top: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hubListRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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

    const loadBoundaries = () => {
      if (fetched) return;
      fetched = true;
      fetch('/assets/ph-regions.json')
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
        .then((data: RegionBoundary[]) => {
          if (active) setRegions(data);
        })
        .catch(() => {
          // Graceful fallback
        });
    };

    if (!('IntersectionObserver' in window)) {
      loadBoundaries();
      return () => {
        active = false;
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
      obs.disconnect();
    };
  }, []);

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
    const targetTop = chip.offsetTop - list.offsetTop - (list.clientHeight - chip.clientHeight) / 2;
    list.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, []);

  const focusRegion = useCallback(
    (regionId: string) => {
      setTooltip(null);
      setSelectedId(regionId);
      setHasSelection(true);
      scrollChipIntoCenter(regionId);

      const reg = regions.find((r) => r.id === regionId);
      if (!reg) return;

      const [left, top, right, bottom] = reg.bounds;
      const zoom = Math.max(1.65, Math.min(4.2, MAP_W / (right - left + 75), MAP_H / (bottom - top + 75)));
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      const target = clampView(centerX - MAP_W / zoom / 2, centerY - MAP_H / zoom / 2, zoom);
      animateViewTo(target, 540);
    },
    [regions, animateViewTo, scrollChipIntoCenter]
  );

  const resetToFullMap = useCallback(() => {
    setTooltip(null);
    setHasSelection(false);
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
    didPanRef.current = false;
    cancelAnim();
    if (viewRef.current.zoom <= 1.01 || e.button !== 0) return;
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
    if (!drag || !svgRef.current) return;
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
    const rect = svgRef.current.getBoundingClientRect();
    setView(
      clampView(
        drag.startView.x - (dx * MAP_W) / rect.width / drag.startView.zoom,
        drag.startView.y - (dy * MAP_H) / rect.height / drag.startView.zoom,
        drag.startView.zoom
      )
    );
  };

  const handlePointerUp = () => {
    dragRef.current = null;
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

  // Render selected region last so its luminous border sits cleanly above neighbors
  const orderedRegions = useMemo(() => {
    if (!hasSelection) return regions;
    return [...regions].sort((a, b) => (a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0));
  }, [regions, selectedId, hasSelection]);

  const activeInfo = REGION_COVERAGE[selectedId] ?? REGION_COVERAGE['01'];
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
            Headquartered in Aringay, La Union (Region I), Agua Visions Trading delivers medicines, sterile eye drops, and institutional office supplies across all 18 Philippine regions. Click any region or hub pin to center and inspect coverage.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.08fr_0.92fr] gap-7 items-start">
          {/* Interactive Map Card */}
          <div className="rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/15 shadow-[0_18px_40px_-12px_rgba(7,45,72,0.12)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col">
            {/* Map Toolbar */}
            <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-3.5 border-b border-slate-900/8 dark:border-sky-300/12">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-sky-50">
                <MapPin size={16} className="text-sky-600 dark:text-sky-400 shrink-0" />
                <span>{hasSelection ? activeInfo.title.split(' — ')[0] : 'Philippines Coverage (18 Regions)'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5" role="group" aria-label="Map zoom controls">
                <button
                  type="button"
                  onClick={() => zoomBy(1.4)}
                  disabled={view.zoom >= 5.5}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-lg border border-slate-900/15 dark:border-sky-300/20 bg-[#F3F8FC] dark:bg-[#07151F] text-slate-800 dark:text-sky-100 grid place-items-center hover:border-sky-500 hover:text-sky-600 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => zoomBy(1 / 1.4)}
                  disabled={view.zoom <= 1.01}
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
                  <span>Full Map</span>
                </button>
              </div>
            </div>

            {/* Map SVG Canvas */}
            <div
              ref={wrapRef}
              className="relative w-full aspect-[440/480] max-h-[560px] overflow-hidden select-none bg-[radial-gradient(circle_at_50%_42%,#F0F9FF_0%,#D9EEFB_100%)] dark:bg-[linear-gradient(180deg,#061520_0%,#091E2D_100%)]"
            >
              <svg
                ref={svgRef}
                viewBox={viewBox}
                style={{ '--map-zoom': view.zoom.toFixed(3) } as React.CSSProperties}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={() => setTooltip(null)}
                className={`ph-svg w-full h-full block touch-none ${hasSelection ? 'has-selection' : ''} ${
                  view.zoom > 1.01 ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
                role="img"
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
                  {orderedRegions.map((reg) => {
                    const info = REGION_COVERAGE[reg.id] ?? { tier: 'nationwide' as DeliveryTier, eta: '2–5 Days' };
                    const isSelected = hasSelection && reg.id === selectedId;
                    return (
                      <path
                        key={reg.id}
                        d={reg.path}
                        tabIndex={0}
                        role="button"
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
              <div className="flex items-center flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" />
                  HQ &amp; Direct Fleet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-teal-500" />
                  Express Luzon (1–2 Days)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-500" />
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

          {/* Right Column: Selected Region Detail + All 18 Regions Quick Jump */}
          <div className="flex flex-col gap-5">
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/15 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3.5">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${TIER_BADGE_CLASS[activeInfo.tier]}`}>
                  {activeInfo.tierLabel}
                </span>
                <span className="font-mono text-xs font-medium text-slate-400">{activeInfo.code}</span>
              </div>

              <h3 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-sky-50 mb-2">
                {activeInfo.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300/85 mb-5">{activeInfo.desc}</p>

              <div className="grid sm:grid-cols-2 gap-3 mb-5">
                <div className="p-3.5 rounded-xl bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/8 dark:border-sky-300/12">
                  <span className="block font-mono text-[0.66rem] uppercase tracking-wider text-slate-400 mb-0.5">
                    Estimated Dispatch
                  </span>
                  <strong className="text-sm font-bold text-slate-950 dark:text-sky-50">{activeInfo.eta}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/8 dark:border-sky-300/12">
                  <span className="block font-mono text-[0.66rem] uppercase tracking-wider text-slate-400 mb-0.5">
                    Key Areas Served
                  </span>
                  <strong className="text-sm font-bold text-slate-950 dark:text-sky-50">{activeInfo.areas}</strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {['Ophthalmic Eye Drops', 'Medicines & Vaccines', 'Office Supplies', 'PhilGEPS / LGU Bids'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-sky-100/70 dark:bg-[#132C3C] text-xs font-semibold text-slate-800 dark:text-sky-100"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => onRequestRegionQuote(activeInfo.title)}
                className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(2,132,199,0.5)] cursor-pointer transition-all"
              >
                <span>Request Quote for This Area</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {/* All 18 Regions Quick Jump List */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/15 shadow-sm">
              <div className="flex items-center justify-between mb-3.5">
                <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  QUICK JUMP • ALL 18 PH REGIONS
                </span>
                <button
                  type="button"
                  onClick={resetToFullMap}
                  className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Show All PH
                </button>
              </div>

              <div
                ref={hubListRef}
                className="grid sm:grid-cols-2 gap-2 max-h-[230px] overflow-y-auto pr-1 [scrollbar-width:thin]"
              >
                {QUICK_JUMP_ORDER.map((regId) => {
                  const info = REGION_COVERAGE[regId];
                  const active = selectedId === regId;
                  return (
                    <button
                      key={regId}
                      ref={(el) => {
                        chipRefs.current[regId] = el;
                      }}
                      type="button"
                      onClick={() => focusRegion(regId)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-100/80 dark:bg-sky-500/18'
                          : 'border-slate-900/8 dark:border-sky-300/12 bg-[#F3F8FC] dark:bg-[#07151F] hover:border-sky-500/50'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${TIER_DOT_CLASS[info.tier]}`} />
                      <span className="text-xs font-bold text-slate-950 dark:text-sky-50 flex-1 truncate">
                        {info.shortLabel}
                      </span>
                      <span
                        className={`font-mono text-[0.65rem] font-semibold whitespace-nowrap ${
                          active ? 'text-sky-700 dark:text-sky-300' : 'text-slate-400'
                        }`}
                      >
                        {info.shortEta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
