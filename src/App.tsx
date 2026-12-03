import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Divisions } from './components/Divisions';
import { Catalog } from './components/Catalog';
import type { QuoteItem, RfqSnapshot } from './components/QuoteSection';
import { FloatingChrome, Footer, PrintRfqSheet, QuoteDrawer, type ToastItem } from './components/QuoteDrawer';
import type { ProductCategory } from './data/catalog';

const Standards = lazy(() => import('./components/Standards').then((m) => ({ default: m.Standards })));
const PhilippinesCoverageMap = lazy(() =>
  import('./components/PhilippinesCoverageMap').then((m) => ({ default: m.PhilippinesCoverageMap }))
);
const TestimonialsAndFaq = lazy(() =>
  import('./components/TestimonialsAndFaq').then((m) => ({ default: m.TestimonialsAndFaq }))
);
const QuoteSection = lazy(() => import('./components/QuoteSection').then((m) => ({ default: m.QuoteSection })));

const THEME_KEY = 'avt-theme';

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

  const syncNotesWithItems = useCallback((nextItems: QuoteItem[]) => {
    if (nextItems.length === 0) return;
    const lines = ['Selected Catalog Items for Quote:'];
    nextItems.forEach((it) => lines.push(`• [${it.sku}] ${it.name} — Qty: ${it.qty} unit(s)`));
    setQuoteNotes(lines.join('\n'));
  }, []);

  const handleAddToQuote = useCallback(
    (sku: string, name: string, qty: number) => {
      const safeQty = Math.max(1, Math.min(9999, qty));
      setQuoteItems((prev) => {
        const existing = prev.find((it) => it.sku === sku);
        const next = existing
          ? prev.map((it) => (it.sku === sku ? { ...it, qty: it.qty + safeQty } : it))
          : [...prev, { sku, name, qty: safeQty }];
        syncNotesWithItems(next);

        const total = next.reduce((s, it) => s + it.qty, 0);
        const toastId = Date.now() + Math.random();
        setToasts((cur) => [
          ...cur.slice(-1),
          {
            id: toastId,
            title: `Added ${safeQty > 1 ? `${safeQty}× ` : ''}${name}`,
            subtitle: `Quote List: ${total} total unit(s)`,
          },
        ]);
        window.setTimeout(() => {
          setToasts((cur) => cur.filter((t) => t.id !== toastId));
        }, 4200);

        return next;
      });
    },
    [syncNotesWithItems]
  );

  const handleUpdateQty = useCallback(
    (sku: string, delta: number) => {
      setQuoteItems((prev) => {
        const next = prev
          .map((it) => (it.sku === sku ? { ...it, qty: it.qty + delta } : it))
          .filter((it) => it.qty > 0);
        syncNotesWithItems(next);
        return next;
      });
    },
    [syncNotesWithItems]
  );

  const handleJumpToCategory = useCallback((cat: ProductCategory) => {
    setCatalogFilter(cat);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleRequestRegionQuote = useCallback((regionTitle: string) => {
    setQuoteNotes((prev) => {
      if (prev.includes(regionTitle)) return prev;
      const prefix = `Delivery Area: ${regionTitle}\n`;
      return prev ? `${prefix}${prev}` : `${prefix}Items needed: `;
    });
    document.getElementById('quote-section')?.scrollIntoView({ behavior: 'smooth' });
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
      notes: quoteNotes,
      items: quoteItems,
    });
  }, [handlePrintSnapshot, quoteItems, quoteNotes]);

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
          <PhilippinesCoverageMap onRequestRegionQuote={handleRequestRegionQuote} />
          <TestimonialsAndFaq />
          <QuoteSection
            quoteItems={quoteItems}
            quoteNotes={quoteNotes}
            onQuoteNotesChange={setQuoteNotes}
            onClearQuoteItems={() => setQuoteItems([])}
            onPrintSnapshot={handlePrintSnapshot}
          />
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
          document.getElementById('quote-section')?.scrollIntoView({ behavior: 'smooth' });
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
