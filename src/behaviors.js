// All runtime behaviour for the site, in plain JS (about 2 kB). The page itself
// is static HTML, so nothing here is needed for content to be readable.

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle and click tracking. The inline script in app/index.html sets
// data-theme before first paint. Storage key kept from the previous site.
document.addEventListener('click', (e) => {
  const toggle = e.target.closest('[data-theme-toggle]');
  if (toggle) {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('darkMode', String(dark));
    } catch {}
    track('theme_toggle', { theme: root.dataset.theme });
    return;
  }
  const link = e.target.closest('a[href]');
  if (!link) return;
  const name = link.dataset.track;
  if (name) track(name, { link_url: link.href });
  else if (link.host && link.host !== location.host) track('outbound_click', { link_url: link.href });
});

if ('IntersectionObserver' in window) {
  // Reveal cards once as they scroll into view, staggered within a row, and
  // count the headline numbers up. Hidden state only applies under html.js,
  // which the head script sets; tell it we are running.
  window.__revealReady = true;
  const reveal = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        el.style.setProperty('--d', `${Math.min(i++, 5) * 70}ms`);
        el.classList.add('in');
        reveal.unobserve(el);
        el.querySelectorAll('[data-count]').forEach(countUp);
        // Hand the element back to its own hover transitions once it has landed.
        setTimeout(() => {
          el.removeAttribute('data-reveal');
          el.style.removeProperty('--d');
        }, 1400);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -5% 0px' }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

  // Section views, once each, so GA shows how far recruiters actually read.
  const seen = new Set();
  const sections = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting && !seen.has(en.target.id)) {
          seen.add(en.target.id);
          track('view_section', { section: en.target.id });
        }
      }
    },
    { threshold: 0.2 }
  );
  document.querySelectorAll('main section[id]').forEach((s) => sections.observe(s));
}

function countUp(el) {
  if (reduced || !root.classList.contains('js')) return;
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const t0 = performance.now();
  const dur = 1100;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Lazy images show a shimmering placeholder until they arrive, then fade in.
document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
  if (img.complete && img.naturalWidth) return img.classList.add('is-loaded');
  img.addEventListener('load', () => img.classList.add('is-loaded', 'is-fresh'), { once: true });
  img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
});

// Recommendation carousel: a native scroller; the buttons just page it.
document.querySelectorAll('[data-carousel]').forEach((c) => {
  const trackEl = c.querySelector('.carousel-track');
  const prev = c.querySelector('[data-prev]');
  const next = c.querySelector('[data-next]');
  const page = (dir) => {
    const card = trackEl.querySelector('.quote');
    const gap = parseFloat(getComputedStyle(trackEl).columnGap) || 0;
    trackEl.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduced ? 'auto' : 'smooth' });
  };
  const sync = () => {
    prev.disabled = trackEl.scrollLeft < 8;
    next.disabled = trackEl.scrollLeft + trackEl.clientWidth > trackEl.scrollWidth - 8;
  };
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  trackEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') page(1);
    if (e.key === 'ArrowLeft') page(-1);
  });
  trackEl.addEventListener('scroll', sync, { passive: true });
  sync();
});

function track(event, params) {
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
}
