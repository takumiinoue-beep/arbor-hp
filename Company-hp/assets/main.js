// Arbor — shared interactivity
(function () {
  'use strict';

  // -------- Nav scroll compact --------
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // -------- Mobile nav toggle --------
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = toggle.classList.toggle('is-open');
      links.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // -------- Scroll-reveal with stagger --------
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  const revealNow = (el) => {
    if (el.classList.contains('is-in')) return;
    const i = Number(el.dataset.delay || 0);
    setTimeout(() => el.classList.add('is-in'), i);
  };

  const inViewport = (el) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return r.top < vh && r.bottom > 0;
  };

  if (reduce) {
    reveals.forEach(el => el.classList.add('is-in'));
  } else if ('IntersectionObserver' in window) {
    // Assign stagger delays first
    reveals.forEach((el) => {
      if (!el.dataset.delay) {
        const siblings = [...el.parentElement.querySelectorAll(':scope > .reveal')];
        const idx = siblings.indexOf(el);
        if (idx > -1) el.dataset.delay = String(idx * 100);
      }
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          revealNow(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    reveals.forEach((el) => io.observe(el));

    // Safety: reveal any element already in viewport on next frame
    // (handles cases where IO is slow to fire on first paint)
    requestAnimationFrame(() => {
      reveals.forEach(el => { if (inViewport(el)) { revealNow(el); io.unobserve(el); } });
    });

    // Final fallback: after 1.2s ensure everything is visible regardless
    setTimeout(() => {
      reveals.forEach(el => el.classList.add('is-in'));
    }, 1200);
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  // -------- Stat counters (TOP page) --------
  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    if (reduce) { el.textContent = target.toFixed(decimals); return; }
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const snapCounter = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    el.textContent = target.toFixed(decimals);
  };

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          animateCounter(e.target);
          io.unobserve(e.target);
        });
      }, { threshold: 0.4 });
      counters.forEach(c => io.observe(c));
      // immediate reveal for already-in-view counters
      requestAnimationFrame(() => {
        counters.forEach(c => { if (inViewport(c)) { animateCounter(c); io.unobserve(c); } });
      });
      // final fallback — ensure all counters show their final value
      setTimeout(() => counters.forEach(snapCounter), 1600);
    } else {
      counters.forEach(snapCounter);
    }
  }
})();
