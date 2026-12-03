import { useEffect, useState } from 'react';
import { ArrowRight, ClipboardList, Menu, Moon, Sun, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  quoteTotalUnits: number;
  onOpenDrawer: () => void;
}

const NAV_LINKS = [
  { href: '#divisions', label: 'Divisions' },
  { href: '#catalog', label: 'Product Catalog' },
  { href: '#standards', label: 'Quality & Bids' },
  { href: '#coverage', label: 'Coverage Map' },
  { href: '#testimonials', label: 'Clients' },
  { href: '#faq', label: 'FAQ' },
];

export function Navbar({ theme, onToggleTheme, quoteTotalUnits, onOpenDrawer }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 24);
      setScrollProgress(max > 0 ? Math.min(Math.max(top / max, 0), 1) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.href.slice(1))).filter(Boolean) as HTMLElement[];
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-22% 0px -58% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="no-print">
      {/* Top Scroll Progress Hairline */}
      <div
        className="fixed top-0 left-0 z-50 h-[3px] w-full origin-left bg-gradient-to-r from-teal-500 via-sky-500 to-sky-400 pointer-events-none"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      {/* Top Utility Announcement Bar */}
      <div className="bg-[#071921] dark:bg-[#030A0F] text-white/85 text-xs py-2 border-b border-white/10">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_0_4px_rgba(45,212,191,0.22)] animate-pulse" />
            <span>
              <strong className="text-white font-semibold">PhilGEPS Accredited &amp; FDA-Compliant Distributor</strong>{' '}
              <span className="hidden sm:inline">• Serving Hospitals, Clinics, LGUs &amp; Offices</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-white/75">
            <span>Aringay, La Union, PH</span>
            <span className="opacity-35">•</span>
            <a href="tel:+639166409398" className="text-sky-300 hover:text-white font-medium transition-colors">
              0916-640-9398
            </a>
            <span className="opacity-35">•</span>
            <a
              href="https://www.facebook.com/aguavisionstrading"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:text-white font-medium transition-colors"
            >
              @aguavisionstrading
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Glassmorphic Navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 backdrop-blur-xl ${
          scrolled
            ? 'py-2.5 bg-white/92 dark:bg-[#071620]/90 border-b border-slate-900/10 dark:border-sky-300/12 shadow-[0_10px_30px_-12px_rgba(7,45,72,0.12)] dark:shadow-[0_12px_32px_-10px_rgba(0,0,0,0.55)]'
            : 'py-4 bg-[#F3F8FC]/85 dark:bg-[#051018]/80 border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand Emblem */}
          <a href="#hero" className="inline-flex items-center gap-2.5 group">
            <span className="w-9 h-9 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
              <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="aguaDropGrad" x1="8" y1="4" x2="36" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#0284C7" />
                  </linearGradient>
                </defs>
                <path
                  d="M22 3.5C22 3.5 8.5 18.2 8.5 26.8C8.5 34.25 14.544 39.5 22 39.5C29.456 39.5 35.5 34.25 35.5 26.8C35.5 18.2 22 3.5 22 3.5Z"
                  fill="url(#aguaDropGrad)"
                  fillOpacity="0.16"
                  stroke="url(#aguaDropGrad)"
                  strokeWidth="2.3"
                />
                <path
                  d="M13.2 26.8C15.8 22.6 18.7 20.8 22 20.8C25.3 20.8 28.2 22.6 30.8 26.8C28.2 31 25.3 32.8 22 32.8C18.7 32.8 15.8 31 13.2 26.8Z"
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <circle cx="22" cy="26.8" r="2.7" className="fill-sky-600 dark:fill-sky-400" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[1.12rem] font-extrabold tracking-tight text-slate-950 dark:text-sky-50">
                AGUA VISIONS
              </span>
              <span className="font-mono text-[0.62rem] font-semibold tracking-[0.2em] text-sky-600 dark:text-sky-400 mt-0.5">
                TRADING
              </span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[0.9rem] font-semibold transition-colors ${
                    isActive
                      ? 'text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300/80 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-sky-600 dark:bg-sky-400"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-10 h-10 rounded-full border border-slate-900/15 dark:border-sky-300/20 bg-white dark:bg-[#0B1D28] text-slate-700 dark:text-amber-300 grid place-items-center hover:border-sky-500 hover:scale-105 active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Sun size={18} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Moon size={18} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Quote List Drawer Button */}
            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-900/15 dark:border-sky-300/20 bg-white dark:bg-[#0B1D28] text-slate-800 dark:text-sky-50 text-sm font-semibold hover:border-sky-500 hover:-translate-y-0.5 transition-all shadow-xs cursor-pointer"
            >
              <ClipboardList size={17} className="text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">Quote List</span>
              <motion.span
                key={quoteTotalUnits}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className={`inline-grid place-items-center min-w-[22px] h-[22px] px-1.5 rounded-full font-mono text-xs font-bold ${
                  quoteTotalUnits > 0
                    ? 'bg-sky-600 text-white'
                    : 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300'
                }`}
              >
                {quoteTotalUnits}
              </motion.span>
            </button>

            {/* Primary CTA */}
            <a
              href="#quote-section"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white text-sm font-semibold shadow-[0_8px_22px_-6px_rgba(2,132,199,0.5)] hover:shadow-[0_12px_28px_-4px_rgba(14,165,233,0.55)] hover:-translate-y-0.5 transition-all"
            >
              <span>Request Quotation</span>
              <ArrowRight size={15} />
            </a>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-10 h-10 rounded-full border border-slate-900/15 dark:border-sky-300/20 bg-white dark:bg-[#0B1D28] text-slate-900 dark:text-white grid place-items-center cursor-pointer"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden mx-4 mt-3 p-4 rounded-2xl bg-white/95 dark:bg-[#0B1D28]/95 backdrop-blur-xl border border-slate-900/10 dark:border-sky-300/20 shadow-xl flex flex-col gap-1"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-sky-50 hover:bg-sky-50 dark:hover:bg-sky-500/10"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#quote-section"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-sky-600 text-white text-sm font-semibold"
              >
                Request Quotation <ArrowRight size={15} />
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
