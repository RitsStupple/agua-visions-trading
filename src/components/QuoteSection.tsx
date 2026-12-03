import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Mail, MessageCircle, Printer } from 'lucide-react';
import { QUICK_JUMP_ORDER, REGION_COVERAGE } from '../data/regions';

export interface QuoteItem {
  sku: string;
  name: string;
  qty: number;
}

export interface RfqSnapshot {
  refCode: string;
  fullName: string;
  organization: string;
  workEmail: string;
  categoryKey: string;
  categoryLabel: string;
  deliveryArea: string;
  notes: string;
  items: QuoteItem[];
}

interface QuoteSectionProps {
  quoteItems: QuoteItem[];
  quoteNotes: string;
  deliveryRegionId: string;
  onDeliveryRegionChange: (id: string) => void;
  onQuoteNotesChange: (val: string) => void;
  onClearQuoteItems: () => void;
  onPrintSnapshot: (snap: RfqSnapshot) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All 3 Divisions (Combined)',
  eyedrops: 'Ophthalmic & Eye Drops',
  medicine: 'Drugs & Medicines',
  office: 'Office & Clinic Supplies',
};

export function QuoteSection({
  quoteItems,
  quoteNotes,
  deliveryRegionId,
  onDeliveryRegionChange,
  onQuoteNotesChange,
  onClearQuoteItems,
  onPrintSnapshot,
}: QuoteSectionProps) {
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [category, setCategory] = useState('all');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState<{ snap: RfqSnapshot; message: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [isSending, setIsSending] = useState(false);
  const sending = useRef(false);

  const buildPlainTextRfq = (snap: RfqSnapshot) => {
    const itemLines =
      snap.items.length > 0
        ? snap.items.map((it, i) => `${i + 1}. [${it.sku}] ${it.name} — Qty: ${it.qty}`).join('\n')
        : 'See notes below.';
    return [
      `AGUA VISIONS TRADING — REQUEST FOR QUOTATION (${snap.refCode})`,
      `Name: ${snap.fullName}`,
      `Organization: ${snap.organization}`,
      `Email: ${snap.workEmail}`,
      `Primary Category: ${snap.categoryLabel}`,
      `Delivery Area: ${snap.deliveryArea || 'To be confirmed'}`,
      '',
      'Items:',
      itemLines,
      '',
      'Notes / Specifications:',
      snap.notes || 'None',
    ].join('\n');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot || sending.current) return;

    const nextErr: Record<string, boolean> = {
      fullName: fullName.trim().length < 2,
      organization: organization.trim().length < 2,
      workEmail: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim()),
    };
    setErrors(nextErr);
    if (Object.values(nextErr).some(Boolean)) return;

    sending.current = true;
    setIsSending(true);
    setSubmitted(null);
    setCopyStatus('idle');
    const refCode = `#AVT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const snap: RfqSnapshot = {
      refCode,
      fullName: fullName.trim(),
      organization: organization.trim(),
      workEmail: workEmail.trim(),
      categoryKey: category,
      categoryLabel: CATEGORY_LABELS[category] || category,
      deliveryArea: REGION_COVERAGE[deliveryRegionId]?.title ?? '',
      notes: quoteNotes.trim(),
      items: [...quoteItems],
    };

    let delivered = false;

    try {
      const resp = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          refCode: snap.refCode,
          fullName: snap.fullName,
          organization: snap.organization,
          workEmail: snap.workEmail,
          interestCategory: snap.categoryKey,
          quoteNotes: buildPlainTextRfq(snap),
          _gotcha: '',
        }),
      });
      if (resp.ok) {
        const result = (await resp.json()) as { ok?: boolean; deliveredVia?: string };
        delivered = result.ok === true && result.deliveredVia === 'email_api';
      }
    } catch {
      // Static fallback still offers Email / Messenger / Print
    } finally {
      sending.current = false;
      setIsSending(false);
    }

    setSubmitted({ snap, message: delivered
      ? 'Your RFQ was emailed to Agua Visions Trading. You can also save a copy for your records.'
      : 'Automatic email delivery could not be confirmed. Your draft is still here. Use Email or Messenger to send it, or save a PDF.' });
    if (delivered) {
      setFullName('');
      setOrganization('');
      setWorkEmail('');
      onQuoteNotesChange('');
      onClearQuoteItems();
    }
  };

  const handleCopyMessenger = async () => {
    if (!submitted) return;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(buildPlainTextRfq(submitted.snap));
      setCopyStatus('copied');
    } catch {
      setCopyStatus('manual');
    }
  };

  const mailtoHref = submitted
    ? `mailto:aguavisions@gmail.com?subject=${encodeURIComponent(
        `[RFQ ${submitted.snap.refCode}] ${submitted.snap.organization} — Agua Visions Trading`
      )}&body=${encodeURIComponent(buildPlainTextRfq(submitted.snap))}`
    : 'mailto:aguavisions@gmail.com';

  return (
    <section id="quote-section" className="py-20 lg:py-28 bg-[#F3F8FC] dark:bg-[#06121A]">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#061821] to-[#0B2736] dark:from-[#081A26] dark:to-[#0D293B] border border-sky-400/15 p-6 sm:p-10 lg:p-14 grid lg:grid-cols-[0.88fr_1.12fr] items-center gap-10 lg:gap-14 shadow-2xl text-white">
          <div
            className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-sky-400/15 blur-[90px]"
            aria-hidden="true"
          />

          {/* Left Info Column */}
          <div className="relative z-10">
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-400 mb-3">
              REQUEST A QUOTATION OR RFQ
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-white mb-4">
              Partner with <em className="editorial-italic text-sky-400">Agua Visions Trading.</em>
            </h2>
            <p className="text-white/75 text-sm sm:text-base leading-relaxed mb-8">
              Whether you’re sourcing ophthalmic eye drops for an eye center, medicines for a hospital or pharmacy, or bulk office supplies for your organization—send us your list for fast wholesale pricing.
            </p>

            <div className="space-y-3.5">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/40 hover:translate-x-1 transition-all">
                <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-sky-400 mb-1">
                  Principal Office Address
                </span>
                <div className="font-semibold text-sm sm:text-base text-white">
                  2DD Bldg., San Benito Sur, Aringay, La Union, Philippines
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=San+Benito+Sur,+Aringay,+La+Union,+Philippines"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-1 text-xs font-semibold text-sky-300 hover:underline"
                >
                  Open in Google Maps (Aringay, La Union) ↗
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/40 hover:translate-x-1 transition-all">
                <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-sky-400 mb-1">
                  Direct Mobile &amp; Email
                </span>
                <div className="font-semibold text-sm sm:text-base text-white flex flex-wrap gap-x-2">
                  <a href="tel:+639166409398" className="hover:text-sky-300">
                    0916-640-9398
                  </a>
                  <span className="opacity-40">•</span>
                  <a href="mailto:aguavisions@gmail.com" className="hover:text-sky-300">
                    aguavisions@gmail.com
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/40 hover:translate-x-1 transition-all">
                <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-sky-400 mb-1">
                  Official Facebook Page
                </span>
                <a
                  href="https://www.facebook.com/aguavisionstrading"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sm sm:text-base text-sky-300 hover:underline"
                >
                  facebook.com/aguavisionstrading ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right Form Card (pixel-aligned 2-column grid) */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative z-10 rounded-3xl bg-white dark:bg-[#07151F] border border-white/85 dark:border-sky-300/18 text-slate-950 dark:text-sky-50 p-6 sm:p-9 shadow-2xl"
          >
            {/* Honeypot */}
            <input
              type="text"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only"
            />

            <fieldset disabled={isSending} className="min-w-0">
            <div className="grid sm:grid-cols-2 items-end gap-4 mb-4">
              <div className="min-w-0">
                <label htmlFor="rfqFullName" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                  Full Name&nbsp;<span className="text-sky-600 dark:text-sky-400">*</span>
                </label>
                <input
                  id="rfqFullName"
                  type="text"
                  value={fullName}
                  aria-invalid={errors.fullName || undefined}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((prev) => ({ ...prev, fullName: false }));
                  }}
                  placeholder="e.g. Juan Dela Cruz"
                  maxLength={100}
                  className={`w-full h-[46px] px-3.5 rounded-xl border text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:ring-3 focus:ring-sky-500/20 transition-all ${
                    errors.fullName
                      ? 'border-red-500 ring-3 ring-red-500/15'
                      : 'border-[#C7DCE9] dark:border-sky-300/20 focus:border-sky-500'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="rfqOrg" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                  Hospital / Clinic / Office&nbsp;<span className="text-sky-600 dark:text-sky-400">*</span>
                </label>
                <input
                  id="rfqOrg"
                  type="text"
                  value={organization}
                  aria-invalid={errors.organization || undefined}
                  onChange={(e) => {
                    setOrganization(e.target.value);
                    setErrors((prev) => ({ ...prev, organization: false }));
                  }}
                  placeholder="e.g. St. Jude Eye Clinic"
                  maxLength={140}
                  className={`w-full h-[46px] px-3.5 rounded-xl border text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:ring-3 focus:ring-sky-500/20 transition-all ${
                    errors.organization
                      ? 'border-red-500 ring-3 ring-red-500/15'
                      : 'border-[#C7DCE9] dark:border-sky-300/20 focus:border-sky-500'
                  }`}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 items-end gap-4 mb-4">
              <div className="min-w-0">
                <label htmlFor="rfqEmail" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                  Email Address&nbsp;<span className="text-sky-600 dark:text-sky-400">*</span>
                </label>
                <input
                  id="rfqEmail"
                  type="email"
                  value={workEmail}
                  aria-invalid={errors.workEmail || undefined}
                  onChange={(e) => {
                    setWorkEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, workEmail: false }));
                  }}
                  placeholder="name@organization.ph"
                  maxLength={120}
                  className={`w-full h-[46px] px-3.5 rounded-xl border text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:ring-3 focus:ring-sky-500/20 transition-all ${
                    errors.workEmail
                      ? 'border-red-500 ring-3 ring-red-500/15'
                      : 'border-[#C7DCE9] dark:border-sky-300/20 focus:border-sky-500'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="rfqCat" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                  Primary Supply Category
                </label>
                <select
                  id="rfqCat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="custom-select w-full h-[46px] pl-3.5 pr-9 rounded-xl border border-[#C7DCE9] dark:border-sky-300/20 text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:border-sky-500 focus:ring-3 focus:ring-sky-500/20 truncate cursor-pointer transition-all"
                >
                  <option value="all">All 3 Divisions (Combined)</option>
                  <option value="eyedrops">Ophthalmic &amp; Eye Drops</option>
                  <option value="medicine">Drugs &amp; Medicines</option>
                  <option value="office">Office &amp; Clinic Supplies</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="rfqDeliveryRegion" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">Delivery region</label>
              <select
                id="rfqDeliveryRegion"
                className="custom-select w-full h-[46px] pl-3.5 pr-9 rounded-xl border border-[#C7DCE9] dark:border-sky-300/20 text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 focus:ring-3 focus:ring-sky-500/20"
                value={deliveryRegionId}
                onChange={(e) => onDeliveryRegionChange(e.target.value)}
              >
                <option value="">To be confirmed</option>
                {QUICK_JUMP_ORDER.map((id) => <option key={id} value={id}>{REGION_COVERAGE[id].shortLabel}</option>)}
              </select>
              {deliveryRegionId && <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">Estimated dispatch: {REGION_COVERAGE[deliveryRegionId].eta}</p>}
            </div>

            {quoteItems.length > 0 && <div className="mb-4 rounded-xl border border-[#C7DCE9] dark:border-sky-300/20 px-3.5 py-3">
              <h3 className="text-xs font-bold text-slate-800 dark:text-sky-100">Items in your RFQ</h3>
              <ul aria-label="Items in your RFQ" className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {quoteItems.map((item) => <li key={item.sku} className="flex justify-between gap-3"><span>{item.name}</span><span className="shrink-0 font-semibold">×{item.qty}</span></li>)}
              </ul>
            </div>}

            <div className="mb-5">
              <label htmlFor="rfqNotes" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                Items Needed / RFQ Details / Quantities
              </label>
              <textarea
                id="rfqNotes"
                rows={4}
                maxLength={2000}
                value={quoteNotes}
                onChange={(e) => onQuoteNotesChange(e.target.value)}
                placeholder="Add custom items, delivery instructions or specifications. Catalog items appear above."
                className="w-full min-h-[112px] p-3.5 rounded-xl border border-[#C7DCE9] dark:border-sky-300/20 text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:border-sky-500 focus:ring-3 focus:ring-sky-500/20 resize-y transition-all"
              />
            </div>

            {Object.values(errors).some(Boolean) && <p role="alert" className="mb-3 text-sm font-semibold text-red-700 dark:text-red-300">Enter your name, organization, and a valid email address.</p>}
            <button
              type="submit"
              disabled={isSending}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_12px_26px_-6px_rgba(2,132,199,0.5)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>{isSending ? 'Submitting request…' : 'Submit Quotation Request'}</span>
              <ArrowRight size={17} />
            </button>
            </fieldset>

            <p className="mt-3 text-center text-[0.76rem] font-medium text-slate-600 dark:text-slate-400">
              Prescription pharmaceutical &amp; ophthalmic orders require valid FDA LTO / clinic credentials upon fulfillment.
            </p>

            {submitted && (
              <div
                role="status"
                aria-live="polite"
                className="mt-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-300 dark:border-emerald-400/40 text-emerald-900 dark:text-emerald-200 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-white grid place-items-center shrink-0 mt-0.5">
                  <Check size={14} strokeWidth={3} />
                </span>
                <div className="flex-1 text-xs sm:text-sm">
                  <strong className="block font-bold">
                    Quotation Request Ready — Ref <span className="font-mono">{submitted.snap.refCode}</span>
                  </strong>
                  <p className="mt-1 opacity-90">{submitted.message}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-800 text-white text-xs font-bold hover:opacity-90"
                    >
                      <Mail size={13} /> Send via Email
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyMessenger}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-600 text-white text-xs font-bold hover:bg-sky-500 cursor-pointer"
                    >
                      {copyStatus === 'copied' ? 'RFQ copied' : 'Copy RFQ'}
                    </button>
                    <a href="https://m.me/aguavisionstrading" target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-600 text-white text-xs font-bold hover:bg-sky-500">
                      <MessageCircle size={13} /> Open Messenger
                    </a>
                    <button
                      type="button"
                      onClick={() => onPrintSnapshot(submitted.snap)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0B1D28] border border-emerald-400/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                    >
                      <Printer size={13} /> Print / Save PDF
                    </button>
                  </div>
                  {copyStatus === 'manual' && <label className="mt-3 block font-semibold">Copy this RFQ manually
                    <textarea readOnly rows={5} value={buildPlainTextRfq(submitted.snap)} onFocus={(e) => e.currentTarget.select()}
                      className="mt-1 block w-full rounded bg-white p-2 text-slate-950" />
                  </label>}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
