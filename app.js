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

    // Actionable Toast Notification helper
    const toastRegion = document.getElementById('toastRegion');
    const showQuoteToast = (itemName, addedQty) => {
      if (!toastRegion) return;
      // Keep at most 2 stacked toasts
      while (toastRegion.children.length >= 2) {
        toastRegion.firstElementChild.remove();
      }

      let totalUnits = 0;
      quoteItems.forEach((it) => {
        totalUnits += it.qty;
      });

      const toast = document.createElement('div');
      toast.className = 'toast-card';

      const icon = document.createElement('span');
      icon.className = 'toast-icon';
      icon.textContent = '✓';

      const copy = document.createElement('div');
      copy.className = 'toast-copy';
      const title = document.createElement('div');
      title.className = 'toast-title';
      title.textContent = `Added ${addedQty > 1 ? `${addedQty}× ` : ''}${itemName}`;
      const sub = document.createElement('div');
      sub.className = 'toast-sub';
      sub.textContent = `Quote List: ${totalUnits} total unit(s)`;
      copy.append(title, sub);

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'toast-action-btn';
      actionBtn.textContent = 'View List';
      actionBtn.addEventListener('click', () => {
        toast.remove();
        openDrawer();
      });

      toast.append(icon, copy, actionBtn);
      toastRegion.appendChild(toast);

      let timerId = null;
      const scheduleDismiss = () => {
        timerId = window.setTimeout(() => {
          toast.classList.add('is-leaving');
          window.setTimeout(() => toast.remove(), 260);
        }, 4200);
      };

      toast.addEventListener('pointerenter', () => {
        if (timerId) window.clearTimeout(timerId);
      });
      toast.addEventListener('pointerleave', scheduleDismiss);
      scheduleDismiss();
    };

    const addItemToQuote = (sku, name, qty = 1) => {
      if (!sku) return;
      const safeQty = Math.max(1, Math.min(9999, parseInt(String(qty), 10) || 1));
      if (quoteItems.has(sku)) {
        quoteItems.get(sku).qty += safeQty;
      } else {
        quoteItems.set(sku, { sku, name, qty: safeQty });
      }
      syncButtonsAndBadge();
      renderDrawer();
      syncTextareaSummary();
      showQuoteToast(name, safeQty);
    };

    // Add to quote buttons on product cards
    document.querySelectorAll('[data-add-sku]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sku = btn.getAttribute('data-add-sku');
        const card = btn.closest('.product-card');
        const name = card?.getAttribute('data-name') || sku || 'Catalog Item';
        addItemToQuote(sku, name, 1);
      });
    });

    // Product Quick-View Specification Modal
    const qvBackdrop = document.getElementById('quickViewBackdrop');
    const qvModal = document.getElementById('productQuickViewModal');
    const qvCloseBtn = document.getElementById('closeQuickView');
    const qvCategoryEl = document.getElementById('qvCategory');
    const qvSkuEl = document.getElementById('qvSku');
    const qvStockEl = document.getElementById('qvStock');
    const qvStorageEl = document.getElementById('qvStorage');
    const qvTitleEl = document.getElementById('qvTitle');
    const qvSpecEl = document.getElementById('qvSpec');
    const qvPackEl = document.getElementById('qvPack');
    const qvDocsEl = document.getElementById('qvDocs');
    const qvQtyMinus = document.getElementById('qvQtyMinus');
    const qvQtyPlus = document.getElementById('qvQtyPlus');
    const qvQtyInput = document.getElementById('qvQtyInput');
    const qvAddBtn = document.getElementById('qvAddToQuoteBtn');
    let activeQvItem = null;

    const closeQuickView = () => {
      if (!qvModal || !qvBackdrop) return;
      qvBackdrop.classList.remove('is-visible');
      qvModal.classList.remove('is-open');
      window.setTimeout(() => {
        if (!qvModal.classList.contains('is-open')) {
          qvBackdrop.hidden = true;
          qvModal.hidden = true;
        }
      }, 280);
    };

    const openQuickView = (card) => {
      if (!qvModal || !qvBackdrop || !card) return;
      const sku = card.getAttribute('data-sku') || '';
      const name = card.getAttribute('data-name') || card.querySelector('.product-name')?.textContent || sku;
      const cat = card.getAttribute('data-category') || 'medicine';
      const catLabel = card.querySelector('.product-cat-pill')?.textContent || cat;
      const spec = card.querySelector('.product-spec')?.textContent || '';
      const pack = card.querySelector('.pack-unit')?.textContent || 'Standard Wholesale Pack';
      const stockText = card.querySelector('.stock-pill')?.textContent?.trim() || 'In Stock';

      activeQvItem = { sku, name };

      if (qvCategoryEl) {
        qvCategoryEl.textContent = catLabel;
        qvCategoryEl.className = `product-cat-pill ${cat}`;
      }
      if (qvSkuEl) qvSkuEl.textContent = sku;
      if (qvStockEl) {
        qvStockEl.replaceChildren();
        const dot = document.createElement('span');
        dot.className = 'dot';
        qvStockEl.append(dot, document.createTextNode(` ${stockText}`));
      }
      if (qvStorageEl) {
        qvStorageEl.textContent =
          cat === 'office'
            ? 'Dry-Zone Commercial Warehouse'
            : 'Climate-Monitored Clinical Storage';
      }
      if (qvTitleEl) qvTitleEl.textContent = name;
      if (qvSpecEl) qvSpecEl.textContent = spec;
      if (qvPackEl) qvPackEl.textContent = pack;
      if (qvDocsEl) {
        qvDocsEl.textContent =
          cat === 'office'
            ? 'Official SI, Delivery Receipt & PhilGEPS Docs'
            : 'FDA CPR, Batch COA, Official SI & DR';
      }
      if (qvQtyInput) qvQtyInput.value = '1';

      qvBackdrop.hidden = false;
      qvModal.hidden = false;
      window.requestAnimationFrame(() => {
        qvBackdrop.classList.add('is-visible');
        qvModal.classList.add('is-open');
      });
    };

    document.querySelectorAll('.product-card').forEach((card) => {
      const visual = card.querySelector('.product-visual');
      const title = card.querySelector('.product-name');
      [visual, title].forEach((trigger) => {
        if (!trigger) return;
        trigger.addEventListener('click', () => openQuickView(card));
      });
    });

    if (qvCloseBtn) qvCloseBtn.addEventListener('click', closeQuickView);
    if (qvBackdrop) qvBackdrop.addEventListener('click', closeQuickView);
    if (qvQtyMinus && qvQtyInput) {
      qvQtyMinus.addEventListener('click', () => {
        const cur = parseInt(qvQtyInput.value, 10) || 1;
        qvQtyInput.value = String(Math.max(1, cur - 1));
      });
    }
    if (qvQtyPlus && qvQtyInput) {
      qvQtyPlus.addEventListener('click', () => {
        const cur = parseInt(qvQtyInput.value, 10) || 1;
        qvQtyInput.value = String(Math.min(9999, cur + 1));
      });
    }
    if (qvAddBtn) {
      qvAddBtn.addEventListener('click', () => {
        if (!activeQvItem) return;
        const qty = parseInt(qvQtyInput?.value || '1', 10) || 1;
        addItemToQuote(activeQvItem.sku, activeQvItem.name, qty);
        closeQuickView();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qvModal && qvModal.classList.contains('is-open')) {
        closeQuickView();
      }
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
     10. INTERACTIVE PHILIPPINES COVERAGE MAP (NAMRIA / PSA 18 REGIONS)
     -------------------------------------------------------------------------- */
  const initCoverageMap = () => {
    const svg = document.getElementById('phCoverageSvg');
    if (!svg) return;

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const MAP_W = 440;
    const MAP_H = 530;
    const SCALE = 1669.1783535495304;
    const ORIGIN_X = -3327.9588106056526;
    const ORIGIN_Y = 647.782625967687;
    const RAD = Math.PI / 180;

    const NATIONAL_LABELS = {
      '01': [132, 153], '02': [259, 122], '03': [133, 185], '04': [157, 245],
      '05': [308, 226], '06': [198, 305], '07': [332, 341], '08': [351, 278],
      '09': [211, 413], '10': [358, 369], '11': [373, 440], '12': [276, 493],
      '13': [145, 215], '14': [148, 114], '16': [367, 399], '17': [95, 358],
      '18': [208, 366], '19': [236, 448],
    };

    const REGION_INFO = {
      '01': {
        tier: 'hq',
        tierLabel: 'HQ & Direct Fleet',
        code: 'REGION I • HQ',
        title: 'Region I (Ilocos Region) — Principal HQ',
        eta: 'Same-Day – 24 Hours',
        areas: 'La Union (HQ), Pangasinan, Ilocos Sur & Ilocos Norte',
        desc: 'Direct same-day and next-day institutional dispatch from our principal warehouse at 2DD Bldg., San Benito Sur, Aringay, La Union serving hospitals, eye clinics, pharmacies, and LGUs.',
      },
      '14': {
        tier: 'hq',
        tierLabel: 'HQ & Direct Fleet',
        code: 'CAR • DIRECT',
        title: 'Cordillera Administrative Region (CAR)',
        eta: 'Same-Day – Next-Day',
        areas: 'Baguio City, Benguet, Abra, Ifugao, Kalinga & Mt. Province',
        desc: 'Rapid highland delivery from nearby La Union HQ to Baguio medical centers, ophthalmology clinics, pharmacies, and provincial health offices.',
      },
      '02': {
        tier: 'express',
        tierLabel: 'Express Luzon (1–2 Days)',
        code: 'REGION II • EXPRESS',
        title: 'Region II (Cagayan Valley)',
        eta: '1–2 Business Days',
        areas: 'Tuguegarao, Cagayan, Isabela, Nueva Vizcaya & Quirino',
        desc: 'Scheduled Northern Luzon wholesale routes serving regional hospitals, municipal health units, private eye clinics, and institutional offices.',
      },
      '03': {
        tier: 'express',
        tierLabel: 'Express Luzon (1–2 Days)',
        code: 'REGION III • EXPRESS',
        title: 'Region III (Central Luzon)',
        eta: '1–2 Business Days',
        areas: 'Tarlac, Pampanga, Bulacan, Nueva Ecija, Bataan & Zambales',
        desc: 'Direct TPLEX/NLEX corridor dispatch for bulk pharmaceutical orders, sterile eye drops, PhilGEPS contracts, and corporate office supplies.',
      },
      '13': {
        tier: 'express',
        tierLabel: 'Express Luzon (1–2 Days)',
        code: 'NCR • EXPRESS',
        title: 'National Capital Region (Metro Manila)',
        eta: '1–2 Business Days',
        areas: 'Manila, Quezon City, Makati, Pasig, Taguig & Metro Clinics',
        desc: 'Fast institutional fulfillment for Metro Manila eye centers, hospital pharmacies, corporate clinics, and national government agencies.',
      },
      '04': {
        tier: 'express',
        tierLabel: 'Express Luzon (1–2 Days)',
        code: 'REGION IV-A • EXPRESS',
        title: 'Region IV-A (CALABARZON)',
        eta: '1–2 Business Days',
        areas: 'Cavite, Laguna, Batangas, Rizal & Quezon',
        desc: 'Reliable Southern Tagalog delivery for private hospitals, diagnostic centers, retail pharmacies, and industrial estate offices.',
      },
      '05': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION V • NATIONWIDE',
        title: 'Region V (Bicol Region)',
        eta: '2–3 Business Days',
        areas: 'Legazpi, Naga, Albay, Camarines Sur & Sorsogon',
        desc: 'Temperature-monitored and batch-tracked institutional shipments via accredited Luzon cargo partners for hospitals, clinics, and LGUs.',
      },
      '17': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'MIMAROPA • NATIONWIDE',
        title: 'MIMAROPA Region',
        eta: '2–4 Business Days',
        areas: 'Mindoro, Marinduque, Romblon & Palawan (Puerto Princesa)',
        desc: 'Insured air and RoRo institutional fulfillment for island hospitals, municipal health offices, and eye care practices.',
      },
      '06': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION VI • VISAYAS',
        title: 'Region VI (Western Visayas)',
        eta: '2–4 Business Days',
        areas: 'Iloilo City, Capiz, Aklan, Antique & Guimaras',
        desc: 'Nationwide air/sea cold-chain and dry-goods dispatch supporting Visayas medical centers, pharmacies, and procurement bids.',
      },
      '07': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION VII • VISAYAS',
        title: 'Region VII (Central Visayas)',
        eta: '2–4 Business Days',
        areas: 'Cebu City, Mandaue, Lapu-Lapu, Bohol & Siquijor',
        desc: 'Dedicated Visayas institutional shipping for ophthalmic eye clinics, tertiary hospitals, and multi-branch commercial offices.',
      },
      '08': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION VIII • VISAYAS',
        title: 'Region VIII (Eastern Visayas)',
        eta: '3–4 Business Days',
        areas: 'Tacloban, Ormoc, Leyte, Samar & Biliran',
        desc: 'Complete FDA-compliant documentation and lot-tracked shipments for DOH hospitals, LGUs, and private healthcare providers.',
      },
      '18': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'NIR • VISAYAS',
        title: 'Negros Island Region (NIR)',
        eta: '2–4 Business Days',
        areas: 'Bacolod, Dumaguete, Negros Occidental & Negros Oriental',
        desc: 'Consolidated pharmaceutical, ophthalmic, and office supply shipments tailored for Negros hospitals and institutional accounts.',
      },
      '09': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION IX • MINDANAO',
        title: 'Region IX (Zamboanga Peninsula)',
        eta: '3–5 Business Days',
        areas: 'Zamboanga City, Pagadian, Dipolog & Sibugay',
        desc: 'Accredited nationwide logistics with full CPR and batch COA documentation for public and private healthcare buyers.',
      },
      '10': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION X • MINDANAO',
        title: 'Region X (Northern Mindanao)',
        eta: '3–5 Business Days',
        areas: 'Cagayan de Oro, Iligan, Bukidnon & Misamis',
        desc: 'Wholesale institutional delivery serving Northern Mindanao hospitals, eye centers, pharmacies, and LGU procurement offices.',
      },
      '11': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION XI • MINDANAO',
        title: 'Region XI (Davao Region)',
        eta: '3–5 Business Days',
        areas: 'Davao City, Tagum, Digos & Panabo',
        desc: 'Priority air-cargo and institutional freight fulfillment for Davao medical centers, ophthalmic clinics, and corporate offices.',
      },
      '12': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION XII • MINDANAO',
        title: 'Region XII (SOCCSKSARGEN)',
        eta: '3–5 Business Days',
        areas: 'General Santos, Koronadal, Kidapawan & South Cotabato',
        desc: 'Dependable nationwide fulfillment for wholesale medicines, sterile eye drops, and institutional office supplies.',
      },
      '16': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'REGION XIII • MINDANAO',
        title: 'Region XIII (Caraga)',
        eta: '3–5 Business Days',
        areas: 'Butuan, Surigao, Agusan & Dinagat Islands',
        desc: 'Batch-verified institutional supply with complete PhilGEPS eligibility and COA audit-ready paperwork.',
      },
      '19': {
        tier: 'nationwide',
        tierLabel: 'Nationwide Dispatch',
        code: 'BARMM • MINDANAO',
        title: 'Bangsamoro Autonomous Region (BARMM)',
        eta: '4–5 Business Days',
        areas: 'Cotabato City, Marawi, Maguindanao & Lanao del Sur',
        desc: 'Nationwide institutional dispatch for health units, hospitals, clinics, and government administrative offices.',
      },
    };

    const SERVICE_HUBS = [
      { id: 'hq', regionId: '01', name: 'Aringay, La Union (HQ)', lat: 16.3976, lng: 120.3547, isHq: true },
      { id: 'baguio', regionId: '14', name: 'Baguio City', lat: 16.4023, lng: 120.5960 },
      { id: 'vigan', regionId: '01', name: 'Vigan / Ilocos', lat: 17.5747, lng: 120.3869 },
      { id: 'dagupan', regionId: '01', name: 'Dagupan, Pangasinan', lat: 16.0433, lng: 120.3333 },
      { id: 'tuguegarao', regionId: '02', name: 'Tuguegarao', lat: 17.6131, lng: 121.7269 },
      { id: 'angeles', regionId: '03', name: 'Angeles / Pampanga', lat: 15.1451, lng: 120.5451 },
      { id: 'manila', regionId: '13', name: 'Metro Manila', lat: 14.6061, lng: 120.9803 },
      { id: 'cebu', regionId: '07', name: 'Cebu City', lat: 10.3219, lng: 123.8981 },
      { id: 'iloilo', regionId: '06', name: 'Iloilo City', lat: 10.7050, lng: 122.5450 },
      { id: 'davao', regionId: '11', name: 'Davao City', lat: 7.1907, lng: 125.4553 },
    ];

    const project = (lat, lng) => ({
      x: ORIGIN_X + SCALE * lng * RAD,
      y: ORIGIN_Y - SCALE * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)),
    });

    const clampView = (x, y, zoom) => {
      if (zoom <= 1.01) return { x: 0, y: 0, zoom: 1 };
      // Allow slight overscan so coastal/edge regions can sit dead-center when focused
      const padX = (MAP_W / zoom) * 0.35;
      const padY = (MAP_H / zoom) * 0.35;
      return {
        zoom,
        x: Math.max(-padX, Math.min(MAP_W - MAP_W / zoom + padX, x)),
        y: Math.max(-padY, Math.min(MAP_H - MAP_H / zoom + padY, y)),
      };
    };

    const createSvgEl = (tag, attrs = {}) => {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    };

    const mapTitleEl = document.getElementById('coverageMapTitle');
    const tooltipEl = document.getElementById('mapHoverTooltip');
    const zoomInBtn = document.getElementById('mapZoomIn');
    const zoomOutBtn = document.getElementById('mapZoomOut');
    const resetBtn = document.getElementById('mapResetView');
    const showAllBtn = document.getElementById('coverageShowAllBtn');
    const requestQuoteBtn = document.getElementById('coverageRequestQuoteBtn');

    const tierBadgeEl = document.getElementById('coverageTierBadge');
    const regionCodeEl = document.getElementById('coverageRegionCode');
    const detailTitleEl = document.getElementById('coverageDetailTitle');
    const detailDescEl = document.getElementById('coverageDetailDesc');
    const leadTimeEl = document.getElementById('coverageLeadTime');
    const areasEl = document.getElementById('coverageAreas');
    const hubChips = Array.from(document.querySelectorAll('.hub-chip[data-region-id]'));

    let regions = [];
    let selectedRegionId = '01';
    let view = { x: 0, y: 0, zoom: 1 };
    let viewAnimRaf = null;
    let dragState = null;
    let didPan = false;
    let regionsGroupEl = null;
    const regionPaths = new Map();

    const applyViewBox = () => {
      const w = MAP_W / view.zoom;
      const h = MAP_H / view.zoom;
      svg.setAttribute('viewBox', `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
      svg.style.setProperty('--map-zoom', view.zoom.toFixed(3));
      svg.classList.toggle('is-zoomed', view.zoom > 1.01);
      if (zoomInBtn) zoomInBtn.disabled = view.zoom >= 5.5;
      if (zoomOutBtn) zoomOutBtn.disabled = view.zoom <= 1.01;
    };

    const cancelViewAnimation = () => {
      if (viewAnimRaf) {
        window.cancelAnimationFrame(viewAnimRaf);
        viewAnimRaf = null;
      }
    };

    const animateViewTo = (target, duration = 520) => {
      cancelViewAnimation();
      if (prefersReducedMotion || duration <= 0) {
        view = { ...target };
        applyViewBox();
        return;
      }

      const start = { ...view };
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min((now - startTime) / duration, 1);
        // Smooth Expo-Out glide
        const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        view = {
          x: start.x + (target.x - start.x) * ease,
          y: start.y + (target.y - start.y) * ease,
          zoom: start.zoom + (target.zoom - start.zoom) * ease,
        };
        applyViewBox();

        if (t < 1) {
          viewAnimRaf = window.requestAnimationFrame(step);
        } else {
          viewAnimRaf = null;
        }
      };

      viewAnimRaf = window.requestAnimationFrame(step);
    };

    const updateDetailPanel = (regionId) => {
      const info = REGION_INFO[regionId] || REGION_INFO['01'];
      selectedRegionId = regionId;

      if (tierBadgeEl) {
        tierBadgeEl.textContent = info.tierLabel;
        tierBadgeEl.className = `coverage-tier-badge tier-${info.tier}`;
      }
      if (regionCodeEl) regionCodeEl.textContent = info.code;
      if (detailTitleEl) detailTitleEl.textContent = info.title;
      if (detailDescEl) detailDescEl.textContent = info.desc;
      if (leadTimeEl) leadTimeEl.textContent = info.eta;
      if (areasEl) areasEl.textContent = info.areas;
      if (mapTitleEl) mapTitleEl.textContent = regionId ? info.title.split(' — ')[0] : 'Philippines Coverage (18 Regions)';

      regionPaths.forEach((pathEl, id) => {
        const isSelected = id === regionId;
        pathEl.classList.toggle('is-selected', isSelected);
        if (isSelected && regionsGroupEl) {
          // Bring selected region above neighbors so its highlight border is never clipped
          regionsGroupEl.appendChild(pathEl);
        }
      });

      const hubListEl = document.getElementById('coverageHubList');
      hubChips.forEach((chip) => {
        const isActive = chip.getAttribute('data-region-id') === regionId;
        chip.classList.toggle('is-active', isActive);
        if (isActive && hubListEl) {
          // Smoothly scroll the matching Quick Jump chip into center of the hub list
          const targetTop = chip.offsetTop - hubListEl.offsetTop - (hubListEl.clientHeight - chip.clientHeight) / 2;
          hubListEl.scrollTo({
            top: Math.max(0, targetTop),
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      });
    };

    const focusRegion = (regionId, shouldZoom = true) => {
      hideTooltip();
      updateDetailPanel(regionId);
      svg.classList.add('has-selection');
      if (!shouldZoom) return;
      const reg = regions.find((r) => r.id === regionId);
      if (!reg || !reg.bounds) return;

      const [left, top, right, bottom] = reg.bounds;
      const zoom = Math.max(1.65, Math.min(4.2, MAP_W / (right - left + 75), MAP_H / (bottom - top + 75)));
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      const target = clampView(centerX - MAP_W / zoom / 2, centerY - MAP_H / zoom / 2, zoom);
      animateViewTo(target, 560);
    };

    const resetToFullMap = () => {
      hideTooltip();
      svg.classList.remove('has-selection');
      animateViewTo({ x: 0, y: 0, zoom: 1 }, 480);
      if (mapTitleEl) mapTitleEl.textContent = 'Philippines Coverage (18 Regions)';
    };

    const zoomBy = (factor) => {
      const nextZoom = Math.max(1, Math.min(5.5, view.zoom * factor));
      const target = clampView(
        view.x + (MAP_W / view.zoom - MAP_W / nextZoom) / 2,
        view.y + (MAP_H / view.zoom - MAP_H / nextZoom) / 2,
        nextZoom
      );
      animateViewTo(target, 320);
    };

    const showTooltip = (e, text) => {
      if (!tooltipEl) return;
      const wrapRect = svg.parentElement.getBoundingClientRect();
      tooltipEl.textContent = text;
      tooltipEl.hidden = false;
      const halfW = (tooltipEl.offsetWidth || 160) / 2 + 12;
      const left = Math.min(Math.max(e.clientX - wrapRect.left, halfW), Math.max(halfW, wrapRect.width - halfW));
      const top = Math.max(e.clientY - wrapRect.top - 14, 34);
      tooltipEl.style.left = `${left}px`;
      tooltipEl.style.top = `${top}px`;
    };

    const hideTooltip = () => {
      if (tooltipEl) tooltipEl.hidden = true;
    };

    const renderMap = () => {
      svg.replaceChildren();

      const defs = createSvgEl('defs');
      const pattern = createSvgEl('pattern', { id: 'oceanGrid', width: 28, height: 28, patternUnits: 'userSpaceOnUse' });
      pattern.appendChild(createSvgEl('path', { d: 'M 28 0 L 0 0 0 28', fill: 'none', class: 'map-grid-line' }));
      defs.appendChild(pattern);
      svg.appendChild(defs);

      svg.appendChild(createSvgEl('rect', { x: -220, y: -265, width: MAP_W + 440, height: MAP_H + 530, fill: 'url(#oceanGrid)', class: 'map-ocean-bg' }));

      const regionsGroup = createSvgEl('g', { class: 'map-regions-layer' });
      regionsGroupEl = regionsGroup;
      regions.forEach((reg) => {
        const info = REGION_INFO[reg.id] || { tier: 'nationwide', eta: '2–5 Days' };
        const pathEl = createSvgEl('path', {
          d: reg.path,
          class: `map-region tier-${info.tier}${reg.id === selectedRegionId ? ' is-selected' : ''}`,
          'data-region-id': reg.id,
          tabindex: '0',
          role: 'button',
          'aria-label': `${reg.name} — ${info.eta}`,
        });

        pathEl.addEventListener('pointermove', (e) => showTooltip(e, `${reg.name} • ${info.eta}`));
        pathEl.addEventListener('pointerleave', hideTooltip);
        pathEl.addEventListener('click', () => {
          if (didPan) return;
          focusRegion(reg.id, true);
        });
        pathEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            focusRegion(reg.id, true);
          }
        });

        regionPaths.set(reg.id, pathEl);
        regionsGroup.appendChild(pathEl);
      });
      svg.appendChild(regionsGroup);

      const labelsGroup = createSvgEl('g', { class: 'map-labels-layer', 'pointer-events': 'none' });
      regions.forEach((reg) => {
        const pos = NATIONAL_LABELS[reg.id] || reg.label;
        if (!pos) return;
        const textEl = createSvgEl('text', {
          x: pos[0],
          y: pos[1],
          class: 'map-region-label',
          'text-anchor': 'middle',
        });
        textEl.textContent = reg.short || reg.id;
        labelsGroup.appendChild(textEl);
      });
      svg.appendChild(labelsGroup);

      const pinsGroup = createSvgEl('g', { class: 'map-pins-layer' });
      SERVICE_HUBS.forEach((hub) => {
        const pt = project(hub.lat, hub.lng);
        const g = createSvgEl('g', {
          class: `map-hub-pin${hub.isHq ? ' is-hq' : ''}`,
          transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
          role: 'button',
          tabindex: '0',
          'aria-label': hub.name,
        });

        if (hub.isHq) {
          g.appendChild(createSvgEl('circle', { r: 10, class: 'hq-pulse-ring' }));
          g.appendChild(createSvgEl('circle', { r: 5.2, class: 'hq-pin-core' }));
        } else {
          g.appendChild(createSvgEl('circle', { r: 3.4, class: 'hub-pin-dot' }));
        }

        g.addEventListener('pointermove', (e) => showTooltip(e, hub.name));
        g.addEventListener('pointerleave', hideTooltip);
        g.addEventListener('click', (e) => {
          e.stopPropagation();
          if (didPan) return;
          focusRegion(hub.regionId, true);
        });
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            focusRegion(hub.regionId, true);
          }
        });

        pinsGroup.appendChild(g);
      });
      svg.appendChild(pinsGroup);

      applyViewBox();
      updateDetailPanel('01');
      if (mapTitleEl) mapTitleEl.textContent = 'Philippines Coverage (18 Regions)';
    };

    svg.addEventListener('pointerdown', (e) => {
      didPan = false;
      cancelViewAnimation();
      if (view.zoom <= 1.01 || e.button !== 0) return;
      dragState = { x: e.clientX, y: e.clientY, startView: { ...view } };
      svg.setPointerCapture(e.pointerId);
    });

    svg.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      const dx = e.clientX - dragState.x;
      const dy = e.clientY - dragState.y;
      if (!didPan && Math.hypot(dx, dy) < 4) return;
      didPan = true;
      const rect = svg.getBoundingClientRect();
      view = clampView(
        dragState.startView.x - (dx * MAP_W) / rect.width / dragState.startView.zoom,
        dragState.startView.y - (dy * MAP_H) / rect.height / dragState.startView.zoom,
        dragState.startView.zoom
      );
      applyViewBox();
    });

    const endDrag = () => {
      dragState = null;
    };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);

    if (zoomInBtn) zoomInBtn.addEventListener('click', () => zoomBy(1.4));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => zoomBy(1 / 1.4));
    if (resetBtn) resetBtn.addEventListener('click', resetToFullMap);
    if (showAllBtn) showAllBtn.addEventListener('click', resetToFullMap);

    hubChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const regId = chip.getAttribute('data-region-id');
        if (regId) focusRegion(regId, true);
      });
    });

    if (requestQuoteBtn) {
      requestQuoteBtn.addEventListener('click', () => {
        const info = REGION_INFO[selectedRegionId] || REGION_INFO['01'];
        const quoteNotes = document.getElementById('quoteNotes');
        const quoteSection = document.getElementById('quote-section');
        if (quoteNotes && !quoteNotes.value.includes(info.title)) {
          const prefix = `Delivery Area: ${info.title}\n`;
          quoteNotes.value = quoteNotes.value ? `${prefix}${quoteNotes.value}` : `${prefix}Items needed: `;
        }
        if (quoteSection) {
          quoteSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    }

    fetch('assets/ph-regions.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load map'))))
      .then((data) => {
        regions = data;
        renderMap();
      })
      .catch(() => {
        if (mapTitleEl) mapTitleEl.textContent = 'Nationwide Coverage (18 PH Regions)';
      });
  };

  /* --------------------------------------------------------------------------
     11. B2B DUAL-VIEW CATALOG SWITCHER & FLOATING BACK-TO-TOP BUTTON
     -------------------------------------------------------------------------- */
  const initCatalogViewToggle = () => {
    const grid = document.getElementById('catalogGrid');
    const buttons = Array.from(document.querySelectorAll('[data-catalog-view]'));
    if (!grid || !buttons.length) return;

    const applyView = (mode) => {
      const isList = mode === 'list';
      grid.classList.toggle('is-list-view', isList);
      buttons.forEach((btn) => {
        const active = btn.getAttribute('data-catalog-view') === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    };

    try {
      const saved = window.localStorage.getItem('avt-catalog-view');
      if (saved === 'list' || saved === 'grid') applyView(saved);
    } catch {
      // Ignore storage errors
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-catalog-view') || 'grid';
        applyView(mode);
        try {
          window.localStorage.setItem('avt-catalog-view', mode);
        } catch {
          // Ignore
        }
      });
    });
  };

  const initBackToTop = () => {
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;

    const onScroll = () => {
      btn.classList.toggle('is-visible', (window.scrollY || document.documentElement.scrollTop) > 480);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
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
    initCatalogViewToggle();
    initFaqAccordion();
    initCoverageMap();
    initQuoteSystem();
    initBackToTop();
  });
})();
