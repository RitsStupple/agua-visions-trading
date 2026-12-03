import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { FAQS, TESTIMONIALS } from '../data/content';

const AVATAR_TONE = {
  aqua: 'bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
  teal: 'bg-teal-100 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300',
  slate: 'bg-slate-200/80 dark:bg-slate-400/15 text-slate-700 dark:text-slate-300',
} as const;

export function TestimonialsAndFaq() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <>
      {/* Testimonials */}
      <section id="testimonials" className="py-20 lg:py-28 bg-[#F3F8FC] dark:bg-[#06121A]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl mb-14">
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-600 dark:text-sky-400 mb-3">
              PARTNER FEEDBACK
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-slate-950 dark:text-sky-50">
              Trusted by medical centers, eye clinics &amp; <em className="editorial-italic text-sky-600 dark:text-sky-400">procurement teams.</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.blockquote
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                whileHover={{ y: -5 }}
                className="p-7 rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/12 shadow-sm hover:shadow-[0_18px_40px_-12px_rgba(2,132,199,0.16)] flex flex-col transition-shadow"
              >
                <div className="text-amber-500 text-sm tracking-[3px] mb-4" aria-label="5 out of 5 stars">
                  ★★★★★
                </div>
                <p className="text-[0.95rem] leading-relaxed text-slate-800 dark:text-sky-100/90 mb-6 flex-1">
                  {t.quote}
                </p>
                <footer className="flex items-center gap-3 pt-4 border-t border-slate-900/8 dark:border-sky-300/10">
                  <div className={`w-10 h-10 rounded-full grid place-items-center text-xs font-extrabold shrink-0 ${AVATAR_TONE[t.tone]}`}>
                    {t.initials}
                  </div>
                  <div>
                    <cite className="not-italic block text-sm font-bold text-slate-950 dark:text-sky-50">{t.name}</cite>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 lg:py-28 bg-white dark:bg-[#081722] border-t border-slate-900/8 dark:border-sky-300/12">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 items-start">
          <div>
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-600 dark:text-sky-400 mb-3">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.12] text-slate-950 dark:text-sky-50 mb-4">
              Everything you need to know before <em className="editorial-italic text-sky-600 dark:text-sky-400">ordering.</em>
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300/85 mb-7">
              Reach out via our quote form, phone, email, or official Facebook page—our team responds promptly to both wholesale RFQs and clinic inquiries.
            </p>
            <a
              href="https://www.facebook.com/aguavisionstrading"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 rounded-full border border-slate-900/15 dark:border-sky-300/20 bg-white dark:bg-[#0B1D28] text-sm font-semibold text-slate-950 dark:text-sky-50 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
            >
              Message Us on Facebook ↗
            </a>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-all ${
                    isOpen
                      ? 'bg-white dark:bg-[#0F2636] border-sky-500/40 shadow-sm'
                      : 'bg-[#F4F9FD] dark:bg-[#0B1D28] border-slate-900/8 dark:border-sky-300/12'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left text-[0.98rem] font-bold text-slate-950 dark:text-sky-50 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`w-7 h-7 rounded-full grid place-items-center shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? 'rotate-180 bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-300'
                          : 'bg-sky-100/60 dark:bg-[#132C3C] text-slate-600 dark:text-sky-200'
                      }`}
                    >
                      <ChevronDown size={16} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300/85">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
