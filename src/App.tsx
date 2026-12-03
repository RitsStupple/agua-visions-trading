import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Divisions } from './components/Divisions';
import { Catalog } from './components/Catalog';
import type { QuoteItem, RfqSnapshot } from './components/QuoteSection';
import { FloatingChrome, Footer, PrintRfqSheet, QuoteDrawer, type ToastItem } from './components/QuoteDrawer';
import type { ProductCategory } from './data/catalog';
import { REGION_COVERAGE } from './data/regions';

const Standards = lazy(() => import('./components/Standards').then((m) => ({ default: m.Standards })));
const PhilippinesCoverageMap = lazy(() =>
  import('./components/PhilippinesCoverageMap').then((m) => ({ default: m.PhilippinesCoverageMap }))
);
const TestimonialsAndFaq = lazy(() =>
  import('./components/TestimonialsAndFaq').then((m) => ({ default: m.TestimonialsAndFaq }))
);
const QuoteSection = lazy(() => import('./components/QuoteSection').then((m) => ({ default: m.QuoteSection })));

const THEME_KEY = 'avt-theme';
const MAX_QUOTE_QUANTITY = 9999;

function jumpToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}

function RestoreSectionAnchor() {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return null;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [catalogFilter, setCatalogFilter] = useState<'all' | ProductCategory>('all');
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [quoteNotes, setQuoteNotes] = useState('');
  const [deliveryRegionId, setDeliveryRegionId] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [printSnapshot, setPrintSnapshot] = useState<RfqSnapshot | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#051018' : '#071921');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    window.setTimeout(() => root.classList.remove('theme-transitioning'), 340);
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const quoteTotalUnits = useMemo(() => quoteItems.reduce((sum, it) => sum + it.qty, 0), [quoteItems]);
  const quoteSkus = useMemo(() => new Set(quoteItems.map((it) => it.sku)), [quoteItems]);

  const handleAddToQuote = useCallback(
    (sku: string, name: string, qty: number) => {
      if (!Number.isFinite(qty)) return;
      const safeQty = Math.max(1, Math.min(MAX_QUOTE_QUANTITY, Math.trunc(qty)));
      setQuoteItems((prev) => {
        return prev.some((it) => it.sku === sku)
          ? prev.map((it) => (it.sku === sku ? { ...it, qty: Math.min(MAX_QUOTE_QUANTITY, it.qty + safeQty) } : it))
          : [...prev, { sku, name, qty: safeQty }];
      });
      const toastId = Date.now() + Math.random();
      setToasts((cur) => [...cur.slice(-1), { id: toastId, title: 'Quote list updated', subtitle: name }]);
      window.setTimeout(() => setToasts((cur) => cur.filter((t) => t.id !== toastId)), 4200);
    },
    []
  );

  const handleUpdateQty = useCallback(
    (sku: string, delta: number) => {
      setQuoteItems((prev) => prev
        .map((it) => (it.sku === sku ? { ...it, qty: Math.min(MAX_QUOTE_QUANTITY, it.qty + delta) } : it))
        .filter((it) => it.qty > 0));
    },
    []
  );

  const handleJumpToCategory = useCallback((cat: ProductCategory) => {
    setCatalogFilter(cat);
    jumpToSection('catalog');
  }, []);

  const handleRequestRegionQuote = useCallback((regionId: string) => {
    if (!Object.hasOwn(REGION_COVERAGE, regionId)) return;
    setDeliveryRegionId(regionId);
    jumpToSection('quote-section');
  }, []);

  const handlePrintSnapshot = useCallback((snap: RfqSnapshot) => {
    setPrintSnapshot(snap);
    window.setTimeout(() => window.print(), 60);
  }, []);

  const handlePrintCurrentDrawer = useCallback(() => {
    handlePrintSnapshot({
      refCode: '#AVT-DRAFT',
      fullName: '',
      organization: '',
      workEmail: '',
      categoryKey: 'all',
      categoryLabel: 'All Divisions',
      deliveryArea: REGION_COVERAGE[deliveryRegionId]?.title ?? '',
      notes: quoteNotes,
      items: quoteItems,
    });
  }, [handlePrintSnapshot, quoteItems, quoteNotes, deliveryRegionId]);

  return (
    <div className="min-h-screen bg-[#F3F8FC] dark:bg-[#06121A] text-slate-950 dark:text-sky-50">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        quoteTotalUnits={quoteTotalUnits}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <main className="no-print">
        <Hero onJumpToCategory={handleJumpToCategory} />
        <Divisions onSelectDivision={handleJumpToCategory} />
        <Catalog
          activeFilter={catalogFilter}
          onFilterChange={setCatalogFilter}
          quoteSkus={quoteSkus}
          onAddToQuote={handleAddToQuote}
        />
        <Suspense fallback={null}>
          <Standards />
          <PhilippinesCoverageMap deliveryRegionId={deliveryRegionId} onRequestRegionQuote={handleRequestRegionQuote} />
          <TestimonialsAndFaq />
          <QuoteSection
            quoteItems={quoteItems}
            quoteNotes={quoteNotes}
            deliveryRegionId={deliveryRegionId}
            onDeliveryRegionChange={setDeliveryRegionId}
            onQuoteNotesChange={setQuoteNotes}
            onClearQuoteItems={() => setQuoteItems((current) => current === quoteItems ? [] : current)}
            onPrintSnapshot={handlePrintSnapshot}
          />
          <RestoreSectionAnchor />
        </Suspense>
      </main>

      <Footer onJumpToCategory={handleJumpToCategory} />

      <QuoteDrawer
        open={drawerOpen}
        items={quoteItems}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onProceedToForm={() => {
          setDrawerOpen(false);
          jumpToSection('quote-section');
        }}
        onPrintCurrent={handlePrintCurrentDrawer}
      />

      <FloatingChrome
        toasts={toasts}
        onOpenDrawer={() => setDrawerOpen(true)}
        onDismissToast={(id) => setToasts((cur) => cur.filter((t) => t.id !== id))}
      />

      <PrintRfqSheet snapshot={printSnapshot} />
    </div>
  );
}
