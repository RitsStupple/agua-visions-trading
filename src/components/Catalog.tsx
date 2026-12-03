import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Droplets,
  FileText,
  FolderOpen,
  LayoutGrid,
  List,
  MapPin,
  Minus,
  Package,
  Pill,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CATALOG_PRODUCTS, type CatalogProduct, type ProductCategory } from '../data/catalog';

interface CatalogProps {
  activeFilter: 'all' | ProductCategory;
  onFilterChange: (filter: 'all' | ProductCategory) => void;
  quoteSkus: Set<string>;
  onAddToQuote: (sku: string, name: string, qty: number) => void;
}

const FILTER_TABS: { id: 'all' | ProductCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All Essentials', count: CATALOG_PRODUCTS.length },
  { id: 'eyedrops', label: 'Eye Drops', count: CATALOG_PRODUCTS.filter((p) => p.category === 'eyedrops').length },
  { id: 'medicine', label: 'Medicine', count: CATALOG_PRODUCTS.filter((p) => p.category === 'medicine').length },
  { id: 'office', label: 'Office Supplies', count: CATALOG_PRODUCTS.filter((p) => p.category === 'office').length },
];

const CAT_STYLES: Record<ProductCategory, { pill: string; bg: string; iconColor: string }> = {
  eyedrops: {
    pill: 'bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
    bg: 'bg-gradient-to-br from-sky-50 to-sky-100/80 dark:from-sky-500/15 dark:to-sky-400/5',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
  medicine: {
    pill: 'bg-teal-100 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300',
    bg: 'bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-500/15 dark:to-teal-400/5',
    iconColor: 'text-teal-600 dark:text-teal-400',
  },
  office: {
    pill: 'bg-slate-200/80 dark:bg-slate-400/15 text-slate-700 dark:text-slate-300',
    bg: 'bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-slate-400/15 dark:to-slate-500/5',
    iconColor: 'text-slate-700 dark:text-slate-300',
  },
};

function CategoryArtwork({ category }: { category: ProductCategory }) {
  if (category === 'eyedrops') return <Droplets size={34} strokeWidth={1.8} />;
  if (category === 'medicine') return <Pill size={34} strokeWidth={1.8} />;
  return <FolderOpen size={34} strokeWidth={1.8} />;
}

export function Catalog({ activeFilter, onFilterChange, quoteSkus, onAddToQuote }: CatalogProps) {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    try {
      return window.localStorage.getItem('avt-catalog-view') === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [quickViewProduct, setQuickViewProduct] = useState<CatalogProduct | null>(null);
  const [qvQty, setQvQty] = useState(1);

  useEffect(() => {
    try {
      window.localStorage.setItem('avt-catalog-view', viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      const catMatch = activeFilter === 'all' || p.category === activeFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.spec.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeFilter, search]);

  const openQuickView = (product: CatalogProduct) => {
    setQvQty(1);
    setQuickViewProduct(product);
  };

  return (
    <section
      id="catalog"
      className="py-20 lg:py-28 bg-gradient-to-b from-white via-[#F6FAFD] to-[#F3F8FC] dark:from-[#091924] dark:via-[#06121A] dark:to-[#06121A] border-t border-slate-900/8 dark:border-sky-300/12"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div>
            <div className="font-mono text-xs font-semibold tracking-[0.14em] uppercase text-sky-600 dark:text-sky-400 mb-3">
              WHOLESALE, INSTITUTIONAL &amp; RETAIL SELECTION
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-slate-950 dark:text-sky-50">
              Featured Essentials Ready for <em className="editorial-italic text-sky-600 dark:text-sky-400">Quotation.</em>
            </h2>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-3">
            {/* Search + Grid/List View Toggle */}
            <div className="flex items-center gap-2.5 w-full sm:w-[460px]">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product or SKU (e.g. hyaluronate, bond paper)..."
                  aria-label="Search catalog products or SKU codes"
                  className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white dark:bg-[#0B1D28] border border-slate-900/15 dark:border-sky-300/20 text-sm text-slate-950 dark:text-sky-50 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-3 focus:ring-sky-500/15 shadow-2xs transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-100 dark:bg-sky-500/15 text-slate-600 dark:text-sky-300 grid place-items-center hover:bg-sky-100 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div
                className="inline-flex items-center p-1 rounded-full bg-sky-100/70 dark:bg-[#112938] border border-slate-900/8 dark:border-sky-300/15 shrink-0"
                role="group"
                aria-label="Catalog layout view"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  title="Card Grid View"
                  className={`w-8 h-8 rounded-full grid place-items-center transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-[#0B1D28] text-sky-600 dark:text-sky-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  title="Compact B2B Spec List View"
                  className={`w-8 h-8 rounded-full grid place-items-center transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-[#0B1D28] text-sky-600 dark:text-sky-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <List size={15} />
                </button>
              </div>
            </div>

            {/* Morphing Pill Filter Tabs */}
            <div
              className="inline-flex items-center p-1 rounded-full bg-sky-100/70 dark:bg-[#112938] border border-slate-900/8 dark:border-sky-300/15 overflow-x-auto max-w-full"
              role="tablist"
            >
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onFilterChange(tab.id)}
                    className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300/80 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalogFilterPill"
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#0B1D28] shadow-xs"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      {tab.label}
                      <span
                        className={`font-mono text-[0.68rem] px-1.5 py-0.5 rounded-full ${
                          active
                            ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300'
                            : 'bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-slate-300'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compliance & Procurement Readiness Trust Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 mb-7 rounded-2xl bg-[#F0F7FC] dark:bg-[#0B1D28] border border-sky-900/12 dark:border-sky-300/12 shadow-2xs text-xs font-bold text-[#102A43] dark:text-sky-100">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck size={15} className="text-teal-700 dark:text-teal-400" />
            FDA LTO &amp; CPR Verified
          </span>
          <span className="inline-flex items-center gap-2">
            <FileText size={15} className="text-sky-700 dark:text-sky-400" />
            PhilGEPS &amp; Batch COA Ready
          </span>
          <span className="inline-flex items-center gap-2">
            <Package size={15} className="text-teal-700 dark:text-teal-400" />
            Cold-Chain &amp; Dry-Zone Packed
          </span>
          <span className="inline-flex items-center gap-2 text-sky-800 dark:text-sky-300">
            <Clock size={15} />
            Click any product for Quick Specs &amp; Bulk Qty
          </span>
        </div>

        {/* Product Grid or Compact B2B Spec List */}
        {filteredProducts.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'grid grid-cols-1 gap-3'
                : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5'
            }
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const style = CAT_STYLES[product.category];
                const isAdded = quoteSkus.has(product.sku);

                if (viewMode === 'list') {
                  return (
                    <motion.article
                      layout
                      key={product.sku}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="group rounded-2xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/12 hover:border-sky-500/40 p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-2xs hover:shadow-md transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => openQuickView(product)}
                        className={`hidden sm:grid w-16 h-16 rounded-xl place-items-center shrink-0 cursor-pointer ${style.bg} ${style.iconColor}`}
                        aria-label={`View specs for ${product.name}`}
                      >
                        <CategoryArtwork category={product.category} />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 mb-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold ${style.pill}`}>
                            {product.categoryLabel}
                          </span>
                          <span className="font-mono text-[0.72rem] text-slate-400">{product.sku}</span>
                          <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-emerald-600 dark:text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {product.stockBadge}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openQuickView(product)}
                          className="text-left text-base font-bold text-slate-950 dark:text-sky-50 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors cursor-pointer"
                        >
                          {product.shortName}
                        </button>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300/80 line-clamp-1 mt-0.5">
                          {product.spec}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-900/8 dark:border-sky-300/10 shrink-0">
                        <span className="text-xs font-semibold text-slate-400">{product.packUnit}</span>
                        <button
                          type="button"
                          onClick={() => onAddToQuote(product.sku, product.name, 1)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            isAdded
                              ? 'bg-teal-600 text-white hover:bg-teal-500'
                              : 'bg-sky-100/80 dark:bg-[#132C3C] text-slate-900 dark:text-sky-50 hover:bg-sky-600 hover:text-white'
                          }`}
                        >
                          {isAdded ? <Check size={14} /> : <Plus size={14} />}
                          <span>{isAdded ? 'Added (+1)' : 'Add to Quote'}</span>
                        </button>
                      </div>
                    </motion.article>
                  );
                }

                return (
                  <motion.article
                    layout
                    key={product.sku}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -5 }}
                    className="group rounded-2xl bg-white dark:bg-[#0B1D28] border border-slate-900/10 dark:border-sky-300/12 hover:border-sky-500/40 p-5 flex flex-col shadow-2xs hover:shadow-[0_18px_40px_-12px_rgba(2,132,199,0.16)] dark:hover:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.6)] transition-all"
                  >
                    <div className="flex items-center justify-between mb-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[0.72rem] font-bold ${style.pill}`}>
                        {product.categoryLabel}
                      </span>
                      <span className="font-mono text-[0.72rem] text-slate-400">{product.sku}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className={`relative h-32 rounded-xl grid place-items-center mb-4 overflow-hidden cursor-pointer ${style.bg} ${style.iconColor}`}
                      aria-label={`Quick view specs for ${product.name}`}
                    >
                      <span className="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-0.5">
                        <CategoryArtwork category={product.category} />
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-[#06121A]/85 text-[0.7rem] font-semibold text-slate-800 dark:text-sky-100 border border-slate-900/5 dark:border-sky-300/15">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {product.stockBadge}
                      </span>
                    </button>

                    <div className="flex flex-col flex-1">
                      <button
                        type="button"
                        onClick={() => openQuickView(product)}
                        className="text-left text-[1.04rem] font-bold tracking-tight text-slate-950 dark:text-sky-50 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors mb-1.5 cursor-pointer"
                      >
                        {product.shortName}
                      </button>
                      <p className="text-[0.85rem] text-slate-600 dark:text-slate-300/80 mb-4 flex-1">
                        {product.spec}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-3.5 border-t border-slate-900/8 dark:border-sky-300/10">
                        <span className="text-[0.74rem] font-semibold text-slate-400">{product.packUnit}</span>
                        <button
                          type="button"
                          onClick={() => onAddToQuote(product.sku, product.name, 1)}
                          className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                            isAdded
                              ? 'bg-teal-600 text-white hover:bg-teal-500'
                              : 'bg-sky-100/80 dark:bg-[#132C3C] text-slate-900 dark:text-sky-50 hover:bg-sky-600 hover:text-white'
                          }`}
                        >
                          {isAdded ? <Check size={13} /> : <Plus size={13} />}
                          <span>{isAdded ? 'Added' : 'Add to Quote'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="p-10 rounded-3xl bg-white dark:bg-[#0B1D28] border border-dashed border-slate-900/20 dark:border-sky-300/25 text-center">
            <p className="text-base font-bold text-slate-950 dark:text-sky-50 mb-1">
              No featured items matched “{search}”.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300/80 max-w-lg mx-auto mb-5">
              We source hundreds of additional generic medicines, specialty eye drops, and office supplies for institutional RFQs.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  onFilterChange('all');
                }}
                className="px-5 py-2.5 rounded-full border border-slate-900/15 dark:border-sky-300/20 text-sm font-semibold text-slate-900 dark:text-sky-50 hover:border-sky-500 cursor-pointer"
              >
                Reset Filter
              </button>
              <a
                href="#quote-section"
                className="px-5 py-2.5 rounded-full bg-sky-600 text-white text-sm font-semibold hover:bg-sky-500"
              >
                Send Custom RFQ List →
              </a>
            </div>
          </div>
        )}

        {/* Bottom Custom Sourcing Banner */}
        <div className="mt-9 p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/12 dark:border-sky-300/15 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <strong className="block text-base sm:text-lg font-extrabold text-slate-950 dark:text-sky-50">
              Need a full PhilGEPS Purchase Request (PR) or hospital formulary quote?
            </strong>
            <span className="text-sm text-slate-600 dark:text-slate-300/80">
              Send us your itemized list for same-day wholesale pricing and FDA documentation.
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href="#coverage" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-900/15 px-4 py-2 text-sm font-bold text-slate-900 hover:border-teal-600 dark:border-sky-300/20 dark:text-sky-100">
              <MapPin size={16} aria-hidden="true" /> Check delivery coverage
            </a>
            <a href="#quote-section" className="inline-flex min-h-11 items-center rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500">
              Submit Custom PR List →
            </a>
          </div>
        </div>
      </div>

      {/* Product Quick-View Specification Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="fixed inset-0 z-50 bg-[#040D13]/65 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="qv-modal-title"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24 }}
              className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(540px,calc(100vw-32px))] max-h-[calc(100dvh-48px)] overflow-y-auto rounded-3xl bg-white dark:bg-[#0B1D28] border border-slate-900/15 dark:border-sky-300/20 shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/8 dark:border-sky-300/12">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${CAT_STYLES[quickViewProduct.category].pill}`}>
                    {quickViewProduct.categoryLabel}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{quickViewProduct.sku}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(null)}
                  aria-label="Close specifications"
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#132C3C] text-slate-700 dark:text-sky-100 grid place-items-center hover:rotate-90 transition-transform cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6">
                <div className="flex items-center flex-wrap gap-2.5 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {quickViewProduct.stockBadge}
                  </span>
                  <span className="font-mono text-[0.7rem] text-slate-400">{quickViewProduct.storageZone}</span>
                </div>

                <h3 id="qv-modal-title" className="text-xl font-extrabold text-slate-950 dark:text-sky-50 mb-2">
                  {quickViewProduct.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300/85 mb-5">{quickViewProduct.spec}</p>

                <div className="grid sm:grid-cols-2 gap-3 mb-6">
                  <div className="p-3.5 rounded-xl bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/8 dark:border-sky-300/12">
                    <div className="font-mono text-[0.66rem] uppercase tracking-wider text-slate-400 mb-0.5">
                      Packaging / Unit
                    </div>
                    <div className="text-xs font-bold text-slate-950 dark:text-sky-50">{quickViewProduct.packUnit}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/8 dark:border-sky-300/12">
                    <div className="font-mono text-[0.66rem] uppercase tracking-wider text-slate-400 mb-0.5">
                      Included Documents
                    </div>
                    <div className="text-xs font-bold text-slate-950 dark:text-sky-50">
                      {quickViewProduct.complianceDocs}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F3F8FC] dark:bg-[#07151F] border border-slate-900/15 dark:border-sky-300/20">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-300 pl-1">Qty:</span>
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-[#132C3C] border border-slate-900/12 dark:border-sky-300/20 grid place-items-center text-slate-900 dark:text-white cursor-pointer"
                    >
                      <Minus size={13} />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={qvQty}
                      onChange={(e) => setQvQty(Math.max(1, Math.min(9999, parseInt(e.target.value, 10) || 1)))}
                      className="w-12 text-center font-mono text-sm font-bold bg-transparent text-slate-950 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.min(9999, q + 1))}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-[#132C3C] border border-slate-900/12 dark:border-sky-300/20 grid place-items-center text-slate-900 dark:text-white cursor-pointer"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToQuote(quickViewProduct.sku, quickViewProduct.name, qvQty);
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 min-w-[180px] py-3 px-5 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white text-sm font-bold shadow-md cursor-pointer transition-all"
                  >
                    + Add {qvQty > 1 ? `${qvQty}× ` : ''}to Quote List
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
