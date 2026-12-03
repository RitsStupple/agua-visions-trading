import { ArrowRight, Eye, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { MARQUEE_SECTORS } from '../data/content';
import type { ProductCategory } from '../data/catalog';

interface HeroProps {
  onJumpToCategory: (cat: ProductCategory) => void;
}

export function Hero({ onJumpToCategory }: HeroProps) {
  return (
    <>
      <section
        id="hero"
        className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24 bg-[linear-gradient(175deg,#E6F3FC_0%,#F6FAFD_52%,#FFFFFF_100%)] dark:from-[#051018] dark:via-[#06121A] dark:to-[#06121A] dark:bg-gradient-to-b"
      >
        {/* Ambient Background Orbs & Architectural Grid */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-28 -right-20 w-[520px] h-[520px] rounded-full bg-sky-400/22 dark:bg-sky-400/15 blur-[95px]" />
          <div className="absolute -bottom-32 -left-24 w-[440px] h-[440px] rounded-full bg-teal-400/20 dark:bg-teal-400/15 blur-[90px]" />
          <div className="absolute top-1/3 left-1/3 w-[320px] h-[320px] rounded-full bg-amber-300/12 dark:bg-transparent blur-[90px]" />
          <div className="hero-grid-bg absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 grid lg:grid-cols-[1.06fr_0.94fr] items-center gap-12 lg:gap-16">
          {/* Left Editorial Column */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white dark:bg-[#0B1D28]/90 border border-sky-700/20 dark:border-sky-400/30 shadow-xs text-xs font-bold text-sky-800 dark:text-sky-300 mb-6"
            >
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              <span>Trusted Healthcare, Ophthalmic &amp; Office Supplier in the Philippines</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-[4.15rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-slate-950 dark:text-sky-50 mb-6"
            >
              Clearer <em className="editorial-italic text-sky-600 dark:text-sky-400 text-[1.08em]">Vision.</em>
              <br />
              Trusted Medicine &amp;
              <br />
              <span className="accent-gradient-text">Workplace Supply.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="text-base sm:text-[1.08rem] leading-relaxed text-slate-600 dark:text-slate-300/85 max-w-[56ch] mb-8"
            >
              Based in La Union and serving institutions across all 18 Philippine regions,{' '}
              <strong className="text-slate-950 dark:text-white font-semibold">Agua Visions Trading</strong> delivers
              FDA-registered <strong className="text-slate-950 dark:text-white font-semibold">medicines</strong>,
              clinical <strong className="text-slate-950 dark:text-white font-semibold">ophthalmic eye drops</strong>,
              and dependable <strong className="text-slate-950 dark:text-white font-semibold">office supplies</strong>{' '}
              to hospitals, eye clinics, pharmacies, LGUs, and enterprises.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="flex flex-wrap items-center gap-3.5 mb-8"
            >
              <a
                href="#catalog"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white font-semibold text-sm sm:text-base shadow-[0_12px_28px_-6px_rgba(2,132,199,0.5)] hover:-translate-y-0.5 transition-all"
              >
                <span>Explore Product Lineup</span>
                <ArrowRight size={17} />
              </a>
              <a
                href="#coverage"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/90 dark:bg-[#0B1D28]/90 border border-slate-900/15 dark:border-sky-300/20 text-slate-900 dark:text-sky-50 font-semibold text-sm sm:text-base hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 hover:-translate-y-0.5 transition-all shadow-xs"
              >
                <span>View PH Coverage Map</span>
              </a>
            </motion.div>

            {/* Quick Category Jump Chips */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="flex flex-wrap gap-2.5 pt-6 border-t border-slate-900/10 dark:border-sky-300/12"
            >
              {(
                [
                  { cat: 'eyedrops', label: 'Ophthalmic & Eye Drops', dot: 'bg-sky-500' },
                  { cat: 'medicine', label: 'Drugs, Medicines & Vaccines', dot: 'bg-teal-500' },
                  { cat: 'office', label: 'Office & Institutional Supplies', dot: 'bg-slate-600 dark:bg-slate-400' },
                ] as const
              ).map((item) => (
                <button
                  key={item.cat}
                  type="button"
                  onClick={() => onJumpToCategory(item.cat)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/85 dark:bg-[#0B1D28]/85 border border-slate-900/10 dark:border-sky-300/15 text-xs font-semibold text-slate-800 dark:text-sky-100 hover:border-sky-500 hover:-translate-y-0.5 transition-all shadow-2xs cursor-pointer"
                >
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </motion.div>
          </div>

          {/* Right Studio Visual Frame & Floating Telemetry Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14 }}
            className="relative p-2 sm:p-4 max-w-[620px] mx-auto w-full"
          >
            <div className="relative rounded-[28px] bg-white dark:bg-[#0B1D28] p-3 border border-sky-600/15 dark:border-sky-400/20 shadow-[0_28px_60px_-14px_rgba(7,45,72,0.18)] dark:shadow-[0_28px_64px_-12px_rgba(0,0,0,0.68)] overflow-hidden">
              <img
                src="/assets/hero-showcase.svg"
                alt="Agua Visions Trading studio showcase featuring sterile eye drops, pharmaceuticals, and office supplies"
                className="w-full h-auto rounded-[20px] object-cover"
                width={760}
                height={620}
              />
              <div className="flex items-center justify-between flex-wrap gap-2 px-3.5 pt-3 pb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="font-mono text-[0.68rem] uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  AGUA VISIONS TRADING • REGION I &amp; NATIONWIDE
                </span>
                <span>PhilGEPS &amp; Institutional Partner</span>
              </div>
            </div>

            {/* Floating Telemetry Card 1 */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0C1F2B]/90 backdrop-blur-md border border-sky-600/15 dark:border-sky-400/25 shadow-lg absolute top-8 -left-3"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 grid place-items-center">
                <Eye size={18} />
              </div>
              <div>
                <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">
                  Vision &amp; Ophthalmic
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-sky-50">Sterile Clinical Grade</div>
              </div>
            </motion.div>

            {/* Floating Telemetry Card 2 */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0C1F2B]/90 backdrop-blur-md border border-sky-600/15 dark:border-sky-400/25 shadow-lg absolute bottom-12 -left-4"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400 grid place-items-center">
                <ShieldCheck size={18} />
              </div>
              <div>
                <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">
                  Public &amp; Private Bids
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-sky-50">PhilGEPS &amp; CPR Verified</div>
              </div>
            </motion.div>

            {/* Floating Telemetry Card 3 */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0C1F2B]/90 backdrop-blur-md border border-sky-600/15 dark:border-sky-400/25 shadow-lg absolute top-1/2 -right-3"
            >
              <div className="w-10 h-10 rounded-full bg-sky-500/15 border-2 border-sky-500 grid place-items-center font-mono text-[0.68rem] font-bold text-slate-950 dark:text-sky-50">
                99.9%
              </div>
              <div>
                <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">
                  Lot &amp; Batch Tracked
                </div>
                <div className="text-sm font-bold text-slate-950 dark:text-sky-50">Hospital-Grade Supply</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Seamless Marquee Sector Ticker */}
      <section
        aria-label="Sectors Served by Agua Visions Trading"
        className="py-5 bg-white dark:bg-[#0B1D28] border-y border-slate-900/8 dark:border-sky-300/12 flex items-center gap-6 overflow-hidden"
      >
        <div className="hidden md:block pl-8 font-mono text-[0.7rem] font-semibold tracking-[0.16em] text-slate-400 whitespace-nowrap shrink-0">
          PROUDLY SUPPLYING
        </div>
        <div className="marquee-viewport flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-10 pr-10" aria-hidden={dup === 1}>
                {MARQUEE_SECTORS.map((sector) => (
                  <span
                    key={`${dup}-${sector}`}
                    className="inline-flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-sky-100 whitespace-nowrap"
                  >
                    <span className="text-sky-500 text-xs">✦</span>
                    {sector}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
