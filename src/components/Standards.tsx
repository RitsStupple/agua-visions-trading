import { STANDARDS_METRICS, WORKFLOW_STEPS } from '../data/content';

export function Standards() {
  return (
    <section
      id="standards"
      className="relative overflow-hidden py-20 lg:py-28 bg-[#061821] dark:bg-[#040D13] text-white border-y border-white/10"
    >
      <div
        className="pointer-events-none absolute -top-44 -right-28 w-[560px] h-[560px] rounded-full bg-sky-500/15 blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] items-end gap-8 mb-14">
          <div>
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-400 mb-3">
              PROCUREMENT &amp; CLINICAL ASSURANCE
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.95rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-white">
              Audit-ready supply built for <em className="editorial-italic text-sky-400">zero compromise.</em>
            </h2>
          </div>
          <p className="text-base text-white/75">
            Whether fulfilling a DOH hospital Purchase Request, a municipal LGU bid, or a private eye clinic restock, every shipment follows strict batch, temperature, and documentation controls.
          </p>
        </div>

        {/* Metrics Bento */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {STANDARDS_METRICS.map((m) => (
            <div
              key={m.title}
              className="p-6 rounded-2xl bg-[#0B222E] dark:bg-[#0A1B26] border border-white/10 hover:border-sky-400/40 transition-colors"
            >
              <div className="text-4xl lg:text-[2.85rem] font-extrabold tracking-tight leading-none tabular-nums mb-3">
                {m.target.toLocaleString('en-PH', { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}<span className="text-sky-400">{m.suffix}</span>
              </div>
              <div className="text-sm font-bold text-sky-50 mb-1.5">{m.title}</div>
              <p className="text-xs text-white/65 leading-relaxed">{m.note}</p>
            </div>
          ))}
        </div>

        {/* 4-Step Workflow */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7 pt-11 border-t border-white/10">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="group"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-400/12 border border-sky-400/30 group-hover:border-sky-400/70 group-hover:shadow-[0_0_20px_rgba(56,189,248,0.3)] font-mono text-xs font-bold text-sky-300 grid place-items-center mb-4 transition-all">
                {step.num}
              </div>
              <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
              <p className="text-sm text-white/65 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
