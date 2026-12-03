/**
 * AGUA TRADING CO. — Professional Motion & Interactive Commerce Engine
 * Features:
 *  - Choreographed page curtain & masked headline reveal
 *  - rAF-throttled scroll progress bar & adaptive glass header
 *  - IntersectionObserver scroll-triggered reveals & Expo-Out metric counters
 *  - Lerped 3D hero parallax & cursor-tracking card spotlights
 *  - Magnetic CTA buttons
 *  - Morphing pill glider for live product category filtering
 *  - Interactive Wholesale/Retail Quote List Drawer synced with Inquiry Form
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     0. DARK / LIGHT MODE THEME MANAGER
     -------------------------------------------------------------------------- */
  const THEME_STORAGE_KEY = 'avt-theme';

  const applyTheme = (theme, animate = false) => {
    const root = document.documentElement;
    const isDark = theme === 'dark';

    if (animate && !prefersReducedMotion) {
      root.classList.add('theme-transitioning');
      window.setTimeout(() => root.classList.remove('theme-transitioning'), 380);
    }

    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#06121A' : '#071921');
    }

    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      toggleBtn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }
  };

  // Apply saved or system preference immediately to minimize flash
  (() => {
    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      saved = null;
    }
    const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (systemDark ? 'dark' : 'light'), false);
  })();

  const initThemeToggle = () => {
    const toggleBtn = document.getElementById('themeToggle');
    const isDarkNow = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDarkNow ? 'dark' : 'light', false);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, true);
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch {
          // Ignore storage quota / privacy mode errors
        }
      });
    }

    // Sync with OS theme changes if user hasn't manually set a preference
    if (window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const onMediaChange = (e) => {
        try {
          if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
        } catch {
          // Ignore
        }
        applyTheme(e.matches ? 'dark' : 'light', true);
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onMediaChange);
      }
    }
  };

  /* --------------------------------------------------------------------------
     0B. ENHANCED 3D CARD TILT & BUTTON RIPPLE MICRO-INTERACTIONS
     -------------------------------------------------------------------------- */
  const initEnhancedAnimations = () => {
    if (prefersReducedMotion) return;

    // Gentle 3D tilt on cards for fine pointers (desktop)
    if (!window.matchMedia('(pointer: coarse)').matches) {
      const tiltCards = document.querySelectorAll('.division-card, .product-card, .testimonial-card');
      tiltCards.forEach((card) => {
        card.classList.add('tilt-card');

        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          const maxTilt = 3.2;
          card.style.setProperty('--tilt-x', `${(-py * maxTilt * 2).toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${(px * maxTilt * 2).toFixed(2)}deg`);
        });

        card.addEventListener('pointerleave', () => {
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
        });
      });
    }

    // Tactile click ripple on primary CTA buttons
    const rippleBtns = document.querySelectorAll('.btn-primary');
    rippleBtns.forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.65;
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 620);
      });
    });
  };

  /* --------------------------------------------------------------------------
     0C. SCROLL-SPY ACTIVE NAVIGATION LINK HIGHLIGHTING
     -------------------------------------------------------------------------- */
  const initScrollSpy = () => {
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link[href^="#"]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sectionPairs = navLinks
      .map((link) => {
        const id = link.getAttribute('href').slice(1);
        const section = document.getElementById(id);
        return section ? { id, link, section } : null;
      })
      .filter(Boolean);

    if (!sectionPairs.length) return;

    const setActive = (activeId) => {
      sectionPairs.forEach(({ id, link }) => {
        link.classList.toggle('is-active', id === activeId);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sectionPairs.forEach(({ section }) => observer.observe(section));
  };

  /* --------------------------------------------------------------------------
     1. PAGE ENTRANCE CHOREOGRAPHY
     -------------------------------------------------------------------------- */
  const initPageEntrance = (onReady) => {
    const revealPage = () => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      if (typeof onReady === 'function') onReady();
    };

    if (prefersReducedMotion) {
      revealPage();
      return;
    }

    // Brief intentional beat so fonts & vector artwork settle cleanly
    window.setTimeout(revealPage, 220);
  };

  /* --------------------------------------------------------------------------
     2. SCROLL PROGRESS BAR & ADAPTIVE STICKY HEADER
     -------------------------------------------------------------------------- */
  const initScrollChrome = () => {
    const progressEl = document.getElementById('scrollProgress');
    const headerEl = document.getElementById('siteHeader');
    let ticking = false;

    const updateChrome = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      if (progressEl) {
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (headerEl) {
        headerEl.classList.toggle('is-scrolled', scrollTop > 24);
      }

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateChrome);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateChrome();
  };

  /* --------------------------------------------------------------------------
     3. MOBILE NAVIGATION TOGGLE
     -------------------------------------------------------------------------- */
  const initMobileMenu = () => {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const nav = document.getElementById('mainNav');
    if (!toggleBtn || !nav) return;

    const closeMenu = () => {
      nav.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = nav.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggleBtn.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });
  };

  /* --------------------------------------------------------------------------
     4. INTERSECTION OBSERVER SCROLL REVEALS
     -------------------------------------------------------------------------- */
  const initScrollReveals = () => {
    const targets = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-scale');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    targets.forEach((el) => observer.observe(el));
  };

  /* --------------------------------------------------------------------------
     5. LERPED HERO PARALLAX & CURSOR SPOTLIGHT CARDS
     -------------------------------------------------------------------------- */
  const initPointerEffects = () => {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    // A. Cursor-tracking radial spotlight on cards
    const spotlightCards = document.querySelectorAll('.spotlight-card');
    spotlightCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });

    // B. Hero visual stage subtle 3D depth parallax
    const heroSection = document.getElementById('hero');
    const parallaxLayers = document.querySelectorAll('[data-parallax]');
    if (heroSection && parallaxLayers.length) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let rafId = null;

      const animateParallax = () => {
        currentX += (targetX - currentX) * 0.09;
        currentY += (targetY - currentY) * 0.09;

        parallaxLayers.forEach((layer) => {
          const speed = parseFloat(layer.getAttribute('data-parallax') || '0');
          const moveX = (currentX * speed).toFixed(2);
          const moveY = (currentY * speed).toFixed(2);
          layer.style.setProperty('--px', `${moveX}px`);
          layer.style.setProperty('--py', `${moveY}px`);
        });

        if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
          rafId = window.requestAnimationFrame(animateParallax);
        } else {
          rafId = null;
        }
      };

      heroSection.addEventListener('pointermove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        targetX = e.clientX - (rect.left + rect.width / 2);
        targetY = e.clientY - (rect.top + rect.height / 2);
        if (!rafId) {
          rafId = window.requestAnimationFrame(animateParallax);
        }
      });

      heroSection.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        if (!rafId) {
          rafId = window.requestAnimationFrame(animateParallax);
        }
      });
    }

    // C. Subtle Magnetic Buttons
    const magneticButtons = document.querySelectorAll('[data-magnetic]');
    magneticButtons.forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  };

  /* --------------------------------------------------------------------------
     6. ANIMATED METRIC COUNTERS (EXPO-OUT EASING)
     -------------------------------------------------------------------------- */
  const initMetricCounters = () => {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const runCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-target') || '0');
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);

      if (prefersReducedMotion) {
        el.textContent = decimals > 0 ? target.toFixed(decimals) : Math.round(target).toLocaleString();
        return;
      }

      const duration = 1700;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Expo-Out curve
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = target * eased;

        el.textContent =
          decimals > 0
            ? current.toFixed(decimals)
            : Math.round(current).toLocaleString();

        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      };

      window.requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((c) => observer.observe(c));
  };

  /* --------------------------------------------------------------------------
     7. PRODUCT CATALOG FILTERING & MORPHING TAB GLIDER
     -------------------------------------------------------------------------- */
  const initCatalogFilter = () => {
    const tabList = document.getElementById('catalogFilterTabs');
    const glider = document.getElementById('filterGlider');
    const searchInput = document.getElementById('catalogSearchInput');
    const clearSearchBtn = document.getElementById('clearCatalogSearch');
    const emptyState = document.getElementById('catalogEmptyState');
    const resetFiltersBtn = document.getElementById('resetCatalogFilters');
    const tabs = tabList ? Array.from(tabList.querySelectorAll('.filter-tab')) : [];
    const cards = Array.from(document.querySelectorAll('.product-card'));
    const catalogSection = document.getElementById('catalog');

    if (!tabs.length || !cards.length) return;

    let currentCategory = 'all';
    let currentQuery = '';

    const positionGlider = (activeTab) => {
      if (!glider || !activeTab) return;
      glider.style.width = `${activeTab.offsetWidth}px`;
      glider.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0)`;
    };

    const applyCatalogFilters = (animate = true) => {
      const normalizedQuery = currentQuery.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.hidden = normalizedQuery.length === 0;
      }

      let visibleIndex = 0;
      cards.forEach((card) => {
        const catMatch = currentCategory === 'all' || card.dataset.category === currentCategory;
        let queryMatch = true;
        if (normalizedQuery) {
          const searchable = `${card.dataset.name || ''} ${card.dataset.sku || ''} ${card.textContent || ''}`.toLowerCase();
          queryMatch = searchable.includes(normalizedQuery);
        }

        if (catMatch && queryMatch) {
          card.classList.remove('is-hidden', 'is-revealing');
          if (animate && !prefersReducedMotion) {
            void card.offsetWidth;
            card.style.animationDelay = `${visibleIndex * 0.045}s`;
            card.classList.add('is-revealing');
          }
          visibleIndex += 1;
        } else {
          card.classList.add('is-hidden');
          card.classList.remove('is-revealing');
        }
      });

      if (emptyState) {
        emptyState.hidden = visibleIndex > 0;
      }
    };

    const setFilter = (category, shouldCenterTab = false) => {
      currentCategory = category;
      const matchingTab = tabs.find((t) => t.dataset.filter === category) || tabs[0];

      tabs.forEach((tab) => {
        const active = tab === matchingTab;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      positionGlider(matchingTab);
      if (shouldCenterTab && tabList && matchingTab && tabList.scrollWidth > tabList.clientWidth) {
        const targetScroll = matchingTab.offsetLeft - (tabList.clientWidth - matchingTab.offsetWidth) / 2;
        tabList.scrollTo({
          left: Math.max(0, targetScroll),
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
      applyCatalogFilters(true);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        setFilter(tab.dataset.filter || 'all', true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        currentQuery = searchInput.value;
        applyCatalogFilters(false);
      });
    }

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        currentQuery = '';
        applyCatalogFilters(true);
        searchInput.focus();
      });
    }

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        currentQuery = '';
        setFilter('all');
      });
    }

    // External jump buttons (Hero chips, Division CTAs, Footer links)
    document.querySelectorAll('[data-jump-filter]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const targetFilter = trigger.getAttribute('data-jump-filter') || 'all';
        if (searchInput) searchInput.value = '';
        currentQuery = '';
        setFilter(targetFilter);
        if (catalogSection) {
          catalogSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    // Initial glider placement & responsive recalculation
    const initGlider = () => {
      const active = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
      positionGlider(active);
    };

    window.addEventListener('load', initGlider);
    window.addEventListener('resize', initGlider);
    initGlider();
  };

  /* --------------------------------------------------------------------------
     8. FAQ ACCORDION
     -------------------------------------------------------------------------- */
  const initFaqAccordion = () => {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');

        items.forEach((other) => {
          other.classList.remove('is-open');
          const btn = other.querySelector('.faq-trigger');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  };

  /* --------------------------------------------------------------------------
     9. INTERACTIVE QUOTE LIST DRAWER & INQUIRY FORM SYNC
     -------------------------------------------------------------------------- */
  const initQuoteSystem = () => {
    const quoteItems = new Map(); // sku -> { sku, name, qty }

    const countBadge = document.getElementById('quoteCountBadge');
    const drawer = document.getElementById('quoteDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const openBtn = document.getElementById('openQuoteDrawer');
    const closeBtn = document.getElementById('closeQuoteDrawer');
    const itemsContainer = document.getElementById('drawerItemsContainer');
    const applyBtn = document.getElementById('applyQuoteToForm');
    const printDrawerBtn = document.getElementById('printDrawerRfqBtn');
    const printSubmittedBtn = document.getElementById('printSubmittedRfqBtn');
    const sendMailtoBtn = document.getElementById('sendMailtoBtn');
    const copyMessengerBtn = document.getElementById('copyMessengerBtn');
    const successMessageEl = document.getElementById('formSuccessMessage');
    const quoteNotesField = document.getElementById('quoteNotes');
    const quoteForm = document.getElementById('quoteForm');
    const successBanner = document.getElementById('formSuccessBanner');
    const refCodeEl = document.getElementById('inquiryRefCode');

    let lastSubmittedSnapshot = null;

    const openDrawer = () => {
      if (!drawer || !backdrop) return;
      backdrop.hidden = false;
      document.body.classList.add('is-drawer-open');
      window.requestAnimationFrame(() => {
        backdrop.classList.add('is-visible');
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
      });
    };

    const closeDrawer = () => {
      if (!drawer || !backdrop) return;
      backdrop.classList.remove('is-visible');
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-drawer-open');
      window.setTimeout(() => {
        if (!drawer.classList.contains('is-open')) {
          backdrop.hidden = true;
        }
      }, 360);
    };

    const syncButtonsAndBadge = () => {
      let totalUnits = 0;
      quoteItems.forEach((item) => {
        totalUnits += item.qty;
      });

      if (countBadge) {
        countBadge.textContent = String(totalUnits);
        countBadge.classList.toggle('has-items', totalUnits > 0);
        countBadge.classList.remove('bump');
        void countBadge.offsetWidth;
        countBadge.classList.add('bump');
        window.setTimeout(() => countBadge.classList.remove('bump'), 320);
      }

      document.querySelectorAll('[data-add-sku]').forEach((btn) => {
        const sku = btn.getAttribute('data-add-sku');
        const inList = sku && quoteItems.has(sku);
        btn.classList.toggle('is-added', Boolean(inList));
        btn.replaceChildren();
        if (inList) {
          const span = document.createElement('span');
          span.textContent = `✓ In Quote (${quoteItems.get(sku).qty})`;
          btn.appendChild(span);
        } else {
          const plus = document.createElement('span');
          plus.className = 'btn-plus';
          plus.textContent = '+';
          btn.append(plus, document.createTextNode(' Add to Quote'));
        }
      });
    };

    const syncTextareaSummary = () => {
      if (!quoteNotesField) return;
      if (quoteItems.size === 0) return;

      const lines = ['Selected Catalog Items for Quote:'];
      quoteItems.forEach((item) => {
        lines.push(`• [${item.sku}] ${item.name} — Qty: ${item.qty} unit(s)`);
      });
      quoteNotesField.value = lines.join('\n');
    };

    const renderDrawer = () => {
      if (!itemsContainer) return;
      itemsContainer.replaceChildren();

      if (quoteItems.size === 0) {
        const emptyWrap = document.createElement('div');
        emptyWrap.className = 'drawer-empty';

        const p = document.createElement('p');
        p.textContent = 'Your quote list is currently empty.';

        const hint = document.createElement('span');
        hint.append(document.createTextNode('Click '));
        const strong = document.createElement('strong');
        strong.textContent = '+ Add to Quote';
        hint.append(
          strong,
          document.createTextNode(' on any medicine, eye drop, or office supply item to build an itemized request.')
        );

        emptyWrap.append(p, hint);
        itemsContainer.appendChild(emptyWrap);
        return;
      }

      quoteItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'drawer-item';

        const infoDiv = document.createElement('div');
        const titleEl = document.createElement('div');
        titleEl.className = 'drawer-item-title';
        titleEl.textContent = item.name;

        const skuEl = document.createElement('div');
        skuEl.className = 'drawer-item-sku';
        skuEl.textContent = item.sku;
        infoDiv.append(titleEl, skuEl);

        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'drawer-qty-controls';

        const decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.className = 'qty-btn';
        decBtn.setAttribute('data-qty-action', 'dec');
        decBtn.setAttribute('data-sku', item.sku);
        decBtn.setAttribute('aria-label', 'Decrease quantity');
        decBtn.textContent = '−';

        const qtySpan = document.createElement('span');
        qtySpan.className = 'qty-val';
        qtySpan.textContent = String(item.qty);

        const incBtn = document.createElement('button');
        incBtn.type = 'button';
        incBtn.className = 'qty-btn';
        incBtn.setAttribute('data-qty-action', 'inc');
        incBtn.setAttribute('data-sku', item.sku);
        incBtn.setAttribute('aria-label', 'Increase quantity');
        incBtn.textContent = '+';

        controlsDiv.append(decBtn, qtySpan, incBtn);
        row.append(infoDiv, controlsDiv);
        itemsContainer.appendChild(row);
      });
    };

    // Add to quote buttons on product cards
    document.querySelectorAll('[data-add-sku]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-add-sku');
        const card = btn.closest('.product-card');
        const name = card?.getAttribute('data-name') || sku || 'Catalog Item';
        if (!sku) return;

        if (quoteItems.has(sku)) {
          const existing = quoteItems.get(sku);
          existing.qty += 1;
        } else {
          quoteItems.set(sku, { sku, name, qty: 1 });
        }

        syncButtonsAndBadge();
        renderDrawer();
        syncTextareaSummary();
      });
    });

    // Delegate +/- inside drawer
    if (itemsContainer) {
      itemsContainer.addEventListener('click', (e) => {
        const target = e.target.closest('[data-qty-action]');
        if (!target) return;
        const sku = target.getAttribute('data-sku');
        const action = target.getAttribute('data-qty-action');
        if (!sku || !quoteItems.has(sku)) return;

        const entry = quoteItems.get(sku);
        if (action === 'inc') {
          entry.qty += 1;
        } else if (action === 'dec') {
          entry.qty -= 1;
          if (entry.qty <= 0) {
            quoteItems.delete(sku);
          }
        }

        syncButtonsAndBadge();
        renderDrawer();
        syncTextareaSummary();
      });
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        syncTextareaSummary();
        closeDrawer();
        const quoteSection = document.getElementById('quote-section');
        if (quoteSection) {
          quoteSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        window.setTimeout(() => {
          document.getElementById('fullName')?.focus();
        }, 550);
      });
    }

    const categoryLabels = {
      all: 'All 3 Divisions (Consolidated Order)',
      eyedrops: 'Ophthalmic Care & Eye Drops',
      medicine: 'Pharmaceuticals, Drugs & Medicines',
      office: 'Office & Institutional Supplies',
    };

    const buildCurrentSnapshot = (customRef) => {
      const fullName = document.getElementById('fullName')?.value.trim() || '';
      const organization = document.getElementById('organization')?.value.trim() || '';
      const workEmail = document.getElementById('workEmail')?.value.trim() || '';
      const catKey = document.getElementById('interestCategory')?.value || 'all';
      const notes = quoteNotesField?.value.trim() || '';
      const items = Array.from(quoteItems.values()).map((it) => ({ ...it }));

      return {
        refCode: customRef || `#AVT-${Math.floor(1000 + Math.random() * 9000)}`,
        dateStr: new Date().toLocaleDateString('en-PH', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        }),
        fullName,
        organization,
        workEmail,
        categoryKey: catKey,
        categoryLabel: categoryLabels[catKey] || categoryLabels.all,
        notes,
        items,
      };
    };

    const buildPlainTextRfq = (snap) => {
      const lines = [
        `AGUA VISIONS TRADING — QUOTATION REQUEST (${snap.refCode})`,
        `Date: ${snap.dateStr}`,
        `Organization: ${snap.organization || 'N/A'}`,
        `Contact Person: ${snap.fullName || 'N/A'}`,
        `Email: ${snap.workEmail || 'N/A'}`,
        `Primary Division: ${snap.categoryLabel}`,
        '',
      ];

      if (snap.items.length > 0) {
        lines.push('Requested Catalog Items:');
        snap.items.forEach((it, idx) => {
          lines.push(`${idx + 1}. [${it.sku}] ${it.name} — Qty: ${it.qty}`);
        });
        lines.push('');
      }

      if (snap.notes) {
        lines.push('Notes / Specifications:');
        lines.push(snap.notes);
      }

      return lines.join('\n');
    };

    const populateAndPrintRfq = (snapshotSource) => {
      const snap = snapshotSource || buildCurrentSnapshot('#AVT-CANVASS');

      const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      setText('printRefNo', snap.refCode);
      setText('printDate', snap.dateStr);
      setText('printBuyerOrg', snap.organization || '_______________________________');
      setText('printBuyerName', snap.fullName || '_______________________________');
      setText('printBuyerEmail', snap.workEmail || '_______________________________');
      setText('printBuyerCategory', snap.categoryLabel);
      setText('printExtraNotes', snap.notes || 'None specified.');

      const tbody = document.getElementById('printTableBody');
      if (tbody) {
        tbody.replaceChildren();
        const rowsToRender = snap.items.length > 0 ? snap.items : [];

        rowsToRender.forEach((item, index) => {
          const tr = document.createElement('tr');
          const cells = [
            String(index + 1),
            item.sku,
            item.name,
            String(item.qty),
            '',
            '',
          ];
          cells.forEach((val) => {
            const td = document.createElement('td');
            td.textContent = val;
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });

        // Add blank canvass lines up to at least 5 rows for manual additions
        const minRows = Math.max(5, rowsToRender.length);
        for (let i = rowsToRender.length; i < minRows; i += 1) {
          const tr = document.createElement('tr');
          for (let c = 0; c < 6; c += 1) {
            const td = document.createElement('td');
            td.textContent = c === 0 ? String(i + 1) : '\u00A0';
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
      }

      window.print();
    };

    if (printDrawerBtn) {
      printDrawerBtn.addEventListener('click', () => {
        populateAndPrintRfq(null);
      });
    }

    if (printSubmittedBtn) {
      printSubmittedBtn.addEventListener('click', () => {
        populateAndPrintRfq(lastSubmittedSnapshot);
      });
    }

    if (copyMessengerBtn) {
      copyMessengerBtn.addEventListener('click', async () => {
        const snap = lastSubmittedSnapshot || buildCurrentSnapshot();
        const text = buildPlainTextRfq(snap);
        const labelSpan = copyMessengerBtn.querySelector('span');

        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            if (labelSpan) labelSpan.textContent = '✓ RFQ Copied! Opening Messenger...';
          }
        } catch {
          // Clipboard permission denied — still open Messenger cleanly
        }

        window.open('https://m.me/aguavisionstrading', '_blank', 'noopener,noreferrer');
        window.setTimeout(() => {
          if (labelSpan) labelSpan.textContent = '💬 Copy & Open Messenger';
        }, 3200);
      });
    }

    // Form validation, serverless API dispatch & 1-click Email/Messenger/Print options
    if (quoteForm) {
      quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const honeypot = document.getElementById('hpGotcha');
        if (honeypot && honeypot.value) return;

        const requiredIds = ['fullName', 'organization', 'workEmail'];
        let valid = true;

        requiredIds.forEach((id) => {
          const input = document.getElementById(id);
          if (!input) return;
          const isEmail = input.type === 'email';
          const value = input.value.trim();
          const fieldOk = isEmail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : value.length > 1;

          input.classList.toggle('is-invalid', !fieldOk);
          if (!fieldOk) valid = false;

          input.addEventListener(
            'input',
            () => input.classList.remove('is-invalid'),
            { once: true }
          );
        });

        if (!valid) return;

        const generatedRef = `#AVT-${Math.floor(1000 + Math.random() * 9000)}`;
        const snapshot = buildCurrentSnapshot(generatedRef);
        lastSubmittedSnapshot = snapshot;

        if (refCodeEl) {
          refCodeEl.textContent = snapshot.refCode;
        }

        if (sendMailtoBtn) {
          const subject = encodeURIComponent(`[RFQ ${snapshot.refCode}] ${snapshot.organization} — Agua Visions Trading`);
          const body = encodeURIComponent(buildPlainTextRfq(snapshot));
          sendMailtoBtn.href = `mailto:aguavisions@gmail.com?subject=${subject}&body=${body}`;
        }

        if (successBanner) {
          successBanner.hidden = false;
        }

        // Attempt serverless Cloudflare Pages Function delivery (/api/quote) if hosted there
        try {
          const resp = await fetch('/api/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              refCode: snapshot.refCode,
              fullName: snapshot.fullName,
              organization: snapshot.organization,
              workEmail: snapshot.workEmail,
              interestCategory: snapshot.categoryKey,
              quoteNotes: buildPlainTextRfq(snapshot),
              _gotcha: '',
            }),
          });

          if (resp.ok) {
            const result = await resp.json();
            if (result.deliveredVia === 'email_api' && successMessageEl) {
              successMessageEl.textContent =
                'Your itemized RFQ has been emailed directly to Agua Visions Trading! You can also message us on Messenger or save your official PDF canvass slip below:';
            }
          }
        } catch {
          // Running locally or on static GitHub Pages — Email/Messenger/PDF buttons work immediately
        }

        quoteForm.reset();
        quoteItems.clear();
        syncButtonsAndBadge();
        renderDrawer();
      });
    }
  };

  /* --------------------------------------------------------------------------
     BOOT ALL MODULES
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initPageEntrance(() => {
      initScrollReveals();
    });
    initScrollChrome();
    initScrollSpy();
    initMobileMenu();
    initPointerEffects();
    initEnhancedAnimations();
    initMetricCounters();
    initCatalogFilter();
    initFaqAccordion();
    initQuoteSystem();
  });
})();
