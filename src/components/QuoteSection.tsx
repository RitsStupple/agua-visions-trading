import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Mail, MessageCircle, Printer } from 'lucide-react';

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
  notes: string;
  items: QuoteItem[];
}

interface QuoteSectionProps {
  quoteItems: QuoteItem[];
  quoteNotes: string;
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
  const [copiedMsg, setCopiedMsg] = useState(false);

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
    if (honeypot) return;

    const nextErr: Record<string, boolean> = {
      fullName: fullName.trim().length < 2,
      organization: organization.trim().length < 2,
      workEmail: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim()),
    };
    setErrors(nextErr);
    if (Object.values(nextErr).some(Boolean)) return;

    const refCode = `#AVT-${Math.floor(1000 + Math.random() * 9000)}`;
    const snap: RfqSnapshot = {
      refCode,
      fullName: fullName.trim(),
      organization: organization.trim(),
      workEmail: workEmail.trim(),
      categoryKey: category,
      categoryLabel: CATEGORY_LABELS[category] || category,
      notes: quoteNotes.trim(),
      items: [...quoteItems],
    };

    let message =
      'Your itemized RFQ has been prepared. Choose your preferred instant dispatch channel below or save an official PDF canvass sheet:';

    try {
      const resp = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        const result = (await resp.json()) as { deliveredVia?: string };
        if (result.deliveredVia === 'email_api') {
          message =
            'Your itemized RFQ has been emailed directly to Agua Visions Trading! You can also message us on Messenger or save your official PDF canvass slip below:';
        }
      }
    } catch {
      // Static fallback still offers Email / Messenger / Print
    }

    setSubmitted({ snap, message });
    setFullName('');
    setOrganization('');
    setWorkEmail('');
    onQuoteNotesChange('');
    onClearQuoteItems();
  };

  const handleCopyMessenger = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard?.writeText(buildPlainTextRfq(submitted.snap));
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 3000);
    } catch {
      // ignore
    }
    window.open('https://m.me/aguavisionstrading', '_blank', 'noopener,noreferrer');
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

            <div className="grid sm:grid-cols-2 items-end gap-4 mb-4">
              <div className="min-w-0">
                <label htmlFor="rfqFullName" className="block text-xs font-bold text-slate-800 dark:text-sky-100 mb-1.5">
                  Full Name&nbsp;<span className="text-sky-600 dark:text-sky-400">*</span>
                </label>
                <input
                  id="rfqFullName"
                  type="text"
                  value={fullName}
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
                placeholder="Type your needed medicines, eye drops, or office supplies—or click '+ Add to Quote' on any catalog product above to auto-fill here..."
                className="w-full min-h-[112px] p-3.5 rounded-xl border border-[#C7DCE9] dark:border-sky-300/20 text-sm bg-[#F4F9FC] dark:bg-[#0C1F2B] text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#102838] focus:border-sky-500 focus:ring-3 focus:ring-sky-500/20 resize-y transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_12px_26px_-6px_rgba(2,132,199,0.5)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>Submit Quotation Request</span>
              <ArrowRight size={17} />
            </button>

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
                      <MessageCircle size={13} /> {copiedMsg ? 'Copied! Opening...' : 'Copy & Open Messenger'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrintSnapshot(submitted.snap)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0B1D28] border border-emerald-400/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                    >
                      <Printer size={13} /> Print / Save PDF
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
