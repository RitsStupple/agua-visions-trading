import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, Check, MessageCircle, Minus, Phone, Plus, Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { QuoteItem, RfqSnapshot } from './QuoteSection';
import type { ProductCategory } from '../data/catalog';

export interface ToastItem {
  id: number;
  title: string;
  subtitle: string;
}

interface QuoteDrawerProps {
  open: boolean;
  items: QuoteItem[];
  onClose: () => void;
  onUpdateQty: (sku: string, delta: number) => void;
  onProceedToForm: () => void;
  onPrintCurrent: () => void;
}

export function QuoteDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onProceedToForm,
  onPrintCurrent,
}: QuoteDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#040D13]/60 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            aria-label="Your Quote List"
            className="fixed top-0 right-0 bottom-0 z-50 w-[min(430px,100vw)] h-[100dvh] bg-white dark:bg-[#0B1D28] border-l border-slate-900/10 dark:border-sky-300/15 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-900/8 dark:border-sky-300/12">
              <div>
                <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold">
                  AGUA VISIONS TRADING • RFQ LIST
                </span>
                <h3 className="text-xl font-extrabold text-slate-950 dark:text-sky-50">Your Quote List</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Quote List"
                className="w-9 h-9 rounded-full bg-slate-100 dark:bg-[#132C3C] text-slate-700 dark:text-sky-100 grid place-items-center hover:rotate-90 transition-transform cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {items.length === 0 ? (
                <div className="my-auto text-center py-14 px-4 text-slate-500 dark:text-slate-300/80">
                  <p className="font-bold text-slate-950 dark:text-sky-50 mb-1.5">Your quote list is currently empty.</p>
                  <span className="text-sm">
                    Click <strong>+ Add to Quote</strong> on any medicine, eye drop, or office supply item to build an itemized request.
                  </span>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.sku}
                    className="p-3.5 rounded-xl bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/8 dark:border-sky-300/12 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-950 dark:text-sky-50 truncate">{item.name}</div>
                      <div className="font-mono text-[0.7rem] text-slate-400">{item.sku}</div>
                    </div>
                    <div className="inline-flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.sku, -1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#132C3C] border border-slate-900/15 dark:border-sky-300/20 grid place-items-center text-slate-900 dark:text-white cursor-pointer"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="font-mono text-xs font-bold min-w-[20px] text-center text-slate-950 dark:text-sky-50">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.sku, 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#132C3C] border border-slate-900/15 dark:border-sky-300/20 grid place-items-center text-slate-900 dark:text-white cursor-pointer"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-slate-900/8 dark:border-sky-300/12 bg-white dark:bg-[#0B1D28] space-y-2.5">
              <button
                type="button"
                onClick={onPrintCurrent}
                className="w-full py-2.5 px-4 rounded-full border border-slate-900/15 dark:border-sky-300/20 text-xs font-bold text-slate-900 dark:text-sky-50 hover:border-sky-500 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Printer size={15} />
                <span>Print / Save RFQ Canvass (PDF)</span>
              </button>
              <button
                type="button"
                onClick={onProceedToForm}
                className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <span>Proceed to Request Quotation</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FloatingChrome({
  toasts,
  onOpenDrawer,
  onDismissToast,
}: {
  toasts: ToastItem[];
  onOpenDrawer: () => void;
  onDismissToast: (id: number) => void;
}) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop((window.scrollY || 0) > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="no-print">
      {/* Actionable Toast Stack (Bottom-Left) */}
      <div className="fixed left-4 sm:left-6 bottom-20 sm:bottom-6 z-40 flex flex-col gap-2.5 max-w-[min(360px,calc(100vw-32px))] pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="pointer-events-auto flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-[#061821]/95 dark:bg-[#0B1D28]/96 border border-sky-400/30 text-white shadow-xl backdrop-blur-md"
            >
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 grid place-items-center shrink-0">
                <Check size={13} strokeWidth={3} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-sky-50 truncate">{t.title}</div>
                <div className="text-[0.7rem] text-white/70">{t.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onDismissToast(t.id);
                  onOpenDrawer();
                }}
                className="px-3 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-[0.72rem] font-bold shrink-0 cursor-pointer"
              >
                View List
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Back-to-Top Floating Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed right-4 sm:right-6 bottom-[76px] z-30 w-10 h-10 rounded-full bg-white dark:bg-[#0B1D28] border border-slate-900/15 dark:border-sky-300/20 text-slate-900 dark:text-sky-50 shadow-lg grid place-items-center hover:border-sky-500 hover:text-sky-600 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <ArrowUp size={17} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Messenger & Call Quick-Connect Dock */}
      <div className="fixed right-4 sm:right-6 bottom-4 sm:bottom-6 z-30 flex items-center gap-2.5">
        <a
          href="https://m.me/aguavisionstrading"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-sky-500 to-sky-600 text-white text-xs sm:text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all"
        >
          <MessageCircle size={16} />
          <span>Messenger</span>
        </a>
        <a
          href="tel:+639166409398"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#0B1D28] border border-slate-900/15 dark:border-sky-300/20 text-slate-950 dark:text-sky-50 text-xs sm:text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all"
        >
          <Phone size={15} className="text-sky-600 dark:text-sky-400" />
          <span>0916-640-9398</span>
        </a>
      </div>
    </div>
  );
}

export function Footer({ onJumpToCategory }: { onJumpToCategory: (cat: ProductCategory) => void }) {
  return (
    <footer className="no-print bg-[#05131A] dark:bg-[#030A0F] text-white/75 pt-16 pb-24 sm:pb-10 border-t border-white/10">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] gap-10 pb-12 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-4">
              <span className="text-lg font-extrabold tracking-tight text-white">AGUA VISIONS</span>
              <span className="font-mono text-[0.65rem] tracking-[0.18em] text-sky-400 font-semibold">TRADING</span>
            </div>
            <p className="text-sm text-white/60 max-w-[34ch] leading-relaxed">
              Philippine importer, wholesaler, and institutional distributor of certified medicines, sterile ophthalmic eye drops, and dependable office supplies.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Core Divisions</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onJumpToCategory('eyedrops')} className="hover:text-sky-400 cursor-pointer">
                  Ophthalmic &amp; Eye Drops
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpToCategory('medicine')} className="hover:text-sky-400 cursor-pointer">
                  Pharmaceuticals &amp; Medicine
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpToCategory('office')} className="hover:text-sky-400 cursor-pointer">
                  Office &amp; Clinic Supplies
                </button>
              </li>
              <li>
                <a href="#quote-section" className="hover:text-sky-400">
                  PhilGEPS &amp; Bulk RFQs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#divisions" className="hover:text-sky-400">Our 3 Pillars</a></li>
              <li><a href="#standards" className="hover:text-sky-400">Quality &amp; Procurement</a></li>
              <li><a href="#coverage" className="hover:text-sky-400">Philippines Coverage Map</a></li>
              <li><a href="#testimonials" className="hover:text-sky-400">Partner Sectors</a></li>
              <li><a href="#faq" className="hover:text-sky-400">Compliance FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Contact &amp; Location</h4>
            <ul className="space-y-2.5 text-sm">
              <li>2DD Bldg., San Benito Sur, Aringay, La Union</li>
              <li><a href="tel:+639166409398" className="hover:text-sky-400">0916-640-9398</a></li>
              <li><a href="mailto:aguavisions@gmail.com" className="hover:text-sky-400">aguavisions@gmail.com</a></li>
              <li>
                <a
                  href="https://www.facebook.com/aguavisionstrading"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline"
                >
                  Facebook: @aguavisionstrading ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-white/50">
          <span>&copy; 2026 Agua Visions Trading. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <a href="https://www.facebook.com/aguavisionstrading" target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Facebook Page
            </a>
            <a href="#quote-section" className="hover:text-white">Request Quotation</a>
            <a href="#hero" className="hover:text-white">Back to Top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PrintRfqSheet({ snapshot }: { snapshot: RfqSnapshot | null }) {
  const items = snapshot?.items ?? [];
  const minRows = Math.max(5, items.length);
  const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <section className="print-rfq-sheet" aria-hidden="true">
      <div className="flex justify-between items-start pb-3 border-b-2 border-sky-600 mb-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-950">AGUA VISIONS TRADING</h1>
          <p className="text-xs font-semibold text-sky-700">
            Pharmaceuticals • Ophthalmic Care &amp; Eye Drops • Office &amp; Institutional Supplies
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            2DD Bldg., San Benito Sur, Aringay, La Union, Philippines • 0916-640-9398 • aguavisions@gmail.com
          </p>
        </div>
        <div className="text-right p-2 border border-slate-300 rounded">
          <div className="text-xs font-extrabold">REQUEST FOR QUOTATION</div>
          <div className="font-mono text-[11px]">Ref: {snapshot?.refCode || '#AVT-DRAFT'}</div>
          <div className="font-mono text-[11px]">Date: {today}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border border-slate-300 rounded mb-4 text-xs">
        <div><strong>Organization:</strong> {snapshot?.organization || '_________________________'}</div>
        <div><strong>Requested By:</strong> {snapshot?.fullName || '_________________________'}</div>
        <div><strong>Email:</strong> {snapshot?.workEmail || '_________________________'}</div>
        <div><strong>Category:</strong> {snapshot?.categoryLabel || 'All Divisions'}</div>
        <div className="col-span-2"><strong>Delivery area:</strong> {snapshot?.deliveryArea || 'To be confirmed'}</div>
      </div>

      <table className="w-full border-collapse mb-4 text-xs">
        <thead>
          <tr className="bg-sky-100">
            <th className="border border-slate-400 p-2 text-left w-[7%]">#</th>
            <th className="border border-slate-400 p-2 text-left w-[18%]">SKU</th>
            <th className="border border-slate-400 p-2 text-left w-[43%]">Item Description</th>
            <th className="border border-slate-400 p-2 text-left w-[10%]">Qty</th>
            <th className="border border-slate-400 p-2 text-left w-[11%]">Unit Price</th>
            <th className="border border-slate-400 p-2 text-left w-[11%]">Total</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: minRows }).map((_, idx) => {
            const it = items[idx];
            return (
              <tr key={idx}>
                <td className="border border-slate-400 p-2">{idx + 1}</td>
                <td className="border border-slate-400 p-2 font-mono">{it?.sku ?? '\u00A0'}</td>
                <td className="border border-slate-400 p-2">{it?.name ?? '\u00A0'}</td>
                <td className="border border-slate-400 p-2">{it ? it.qty : '\u00A0'}</td>
                <td className="border border-slate-400 p-2">&nbsp;</td>
                <td className="border border-slate-400 p-2">&nbsp;</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="p-3 border border-slate-300 rounded mb-10 text-xs">
        <strong>Additional Notes:</strong>
        <p className="mt-1 whitespace-pre-wrap">{snapshot?.notes || 'None specified.'}</p>
      </div>

      <div className="grid grid-cols-2 gap-10 mt-10 text-center text-[11px]">
        <div>
          <div className="border-b border-slate-900 h-9 mb-1" />
          <span>Requested / Canvassed By (Signature over Printed Name)</span>
        </div>
        <div>
          <div className="border-b border-slate-900 h-9 mb-1" />
          <span>Quoted By — Agua Visions Trading Authorized Representative</span>
        </div>
      </div>
    </section>
  );
}
