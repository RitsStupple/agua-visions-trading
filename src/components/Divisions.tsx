import { ArrowRight, Check, Eye, FileSpreadsheet, Pill } from 'lucide-react';
import { motion } from 'framer-motion';
import { DIVISIONS } from '../data/content';
import type { ProductCategory } from '../data/catalog';

interface DivisionsProps {
  onSelectDivision: (cat: ProductCategory) => void;
}

const ICONS = {
  eyedrops: Eye,
  medicine: Pill,
  office: FileSpreadsheet,
} as const;

const TONE_BADGE = {
  aqua: 'bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
  teal: 'bg-teal-100 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300',
  slate: 'bg-slate-200/80 dark:bg-slate-400/15 text-slate-700 dark:text-slate-300',
} as const;

export function Divisions({ onSelectDivision }: DivisionsProps) {
  return (
    <section id="divisions" className="py-20 lg:py-28 bg-[#F4F8FB] dark:bg-[#06121A]">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="max-w-2xl mb-14">
          <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-600 dark:text-sky-400 mb-3">
            THREE SPECIALIZED DIVISIONS • ONE RELIABLE PARTNER
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.95rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-slate-950 dark:text-sky-50 mb-4">
            Built for clinical precision and <em className="editorial-italic text-sky-600 dark:text-sky-400">everyday operations.</em>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300/85">
            Consolidate your healthcare, ophthalmology, and administrative supply chains under one FDA-compliant, PhilGEPS-accredited distributor.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DIVISIONS.map((div, idx) => {
            const Icon = ICONS[div.filter];
            return (
              <motion.article
                key={div.index}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className={`group rounded-3xl bg-white dark:bg-[#0B1D28] border flex flex-col overflow-hidden transition-shadow duration-300 ${
                  div.featured
                    ? 'border-sky-500/35 dark:border-sky-400/35 shadow-[0_18px_40px_-12px_rgba(2,132,199,0.16)] dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.55)]'
                    : 'border-slate-900/10 dark:border-sky-300/12 shadow-sm hover:shadow-[0_20px_44px_-12px_rgba(2,132,199,0.16)] dark:hover:shadow-[0_24px_52px_-12px_rgba(0,0,0,0.65)]'
                }`}
              >
                <div className="relative aspect-[16/10] bg-sky-50/70 dark:bg-[#102635] overflow-hidden border-b border-slate-900/8 dark:border-sky-300/10">
                  <img
                    src={div.image}
                    alt={div.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#061821]/75 backdrop-blur-md text-white font-mono text-[0.68rem] font-semibold tracking-wider">
                    {div.index}
                  </span>
                  <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/92 dark:bg-[#06121A]/85 backdrop-blur-md text-xs font-bold text-sky-700 dark:text-sky-300 border border-slate-900/5 dark:border-sky-300/20">
                    {div.tag}
                  </span>
                </div>

                <div className="p-6 sm:p-7 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl grid place-items-center ${TONE_BADGE[div.tone]}`}>
                      <Icon size={20} />
                    </div>
                    <span className="font-mono text-[0.7rem] text-slate-400 font-medium">{div.code}</span>
                  </div>

                  <h3 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-sky-50 mb-2">
                    {div.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300/85 mb-5">{div.desc}</p>

                  <ul className="space-y-2.5 pt-4 mb-6 border-t border-slate-900/8 dark:border-sky-300/10">
                    {div.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[0.84rem] font-medium text-slate-800 dark:text-sky-100">
                        <Check size={16} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onSelectDivision(div.filter)}
                    className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-slate-950 dark:hover:text-white group-hover:gap-3 transition-all cursor-pointer"
                  >
                    <span>{div.ctaLabel}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
