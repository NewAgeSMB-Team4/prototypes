/* ==========================================================================
   DRIVEWAVE — motion layer (GSAP + ScrollTrigger + Lenis)
   Pure enhancement: content is fully visible without it, and everything is
   skipped when GSAP is missing or the visitor prefers reduced motion.

   Motion language
   - Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
   - Headings rise word by word out of masks; reveals rewind when you scroll
     back up past them, so sections replay every time they re-enter
   - Slow, confident eases (expo / power4); photos settle from a slight zoom
   - Cursor details on real pointers only: hero depth, magnetic CTAs,
     3D tilt on cards, ripple on press
   ========================================================================== */
(function () {
  const DW = window.DW;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const lag = (s) => (touch ? true : s); // scrub smoothing feels laggy under a finger

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.gsap || DW.reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power3.out' });
    ScrollTrigger.config({ ignoreMobileResize: true });

    smoothScroll();
    hero();
    words();
    reveals();
    counters();
    parallax();
    bars();
    howItWorksPin();
    ticket();
    ripples();
    gsap.matchMedia().add('(hover: hover) and (pointer: fine)', () => { heroDepth(); magnetic(); tilt(); });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  });

  /* ---------- Smooth scroll ---------- */
  function smoothScroll() {
    if (!window.Lenis) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    DW.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    // in-page anchors glide to their section (header height respected via scroll-margin)
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const id = a.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      lenis.scrollTo(target, { offset: -margin, duration: 1.4 });
    });

    // modals and the mobile drawer lock the page: pause Lenis while they're open
    new MutationObserver(() => {
      document.documentElement.classList.contains('overflow-hidden') ? lenis.stop() : lenis.start();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- Hero ---------- */
  function hero() {
    const root = $('[data-hero]');
    if (!root) return;
    const lines = gsap.utils.toArray('[data-hero-line] > span', root);
    const header = document.getElementById('dw-header');

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('[data-hero-media]', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, 0)
      .fromTo('[data-hero-img]', { scale: 1.2 }, { scale: 1, duration: 2.8 }, 0)
      .from(lines, { yPercent: 115, rotate: 3, duration: 1.3, stagger: 0.12, ease: 'power4.out' }, 0.35)
      .from('[data-hero-fade]', { y: 26, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.55)
      .from('[data-hero-rule]', { scaleX: 0, duration: 1.6, ease: 'expo.inOut' }, 0.9)
      .from('[data-hero-stat]', { y: 22, opacity: 0, duration: 1, stagger: 0.08 }, 1.15);
    if (header) tl.from(header, { yPercent: -100, opacity: 0, duration: 1 }, 0.5);

    gsap.to('[data-hero-img]', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('[data-hero-copy]', { y: 0, opacity: 1 }, { y: -90, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: lag(0.6) } });

    // rotating accent word: flips over like a split-flap sign
    const words = $$('.rotator-word', root);
    if (words.length > 1) {
      gsap.set(words.slice(1), { autoAlpha: 0 });
      words.forEach((w) => w.removeAttribute('aria-hidden'));
      words.slice(1).forEach((w) => w.setAttribute('aria-hidden', 'true'));
      let i = 0;
      setInterval(() => {
        if (document.hidden || window.scrollY > window.innerHeight * 0.7) return;
        const cur = words[i % words.length], next = words[++i % words.length];
        gsap.timeline()
          .to(cur, { autoAlpha: 0, yPercent: -50, rotationX: 80, duration: 0.45, ease: 'power2.in' })
          .fromTo(next, { autoAlpha: 0, yPercent: 60, rotationX: -80 }, { autoAlpha: 1, yPercent: 0, rotationX: 0, duration: 0.7, ease: 'back.out(1.7)' }, 0.3);
      }, 2800);
    }
  }

  // the photo drifts against the cursor for a little depth
  function heroDepth() {
    const root = $('[data-hero]');
    const media = root && $('[data-hero-media]', root);
    if (!media) return;
    media.style.scale = '1.05';
    const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      aim.x = (e.clientX - r.left) / r.width - 0.5;
      aim.y = (e.clientY - r.top) / r.height - 0.5;
    });
    root.addEventListener('pointerleave', () => (aim.x = aim.y = 0));
    gsap.ticker.add(() => {
      if (Math.abs(aim.x - now.x) < 0.0005 && Math.abs(aim.y - now.y) < 0.0005) return;
      now.x += (aim.x - now.x) * 0.06;
      now.y += (aim.y - now.y) * 0.06;
      media.style.translate = `${(-now.x * 26).toFixed(2)}px ${(-now.y * 18).toFixed(2)}px`;
    });
  }

  /* ---------- Headings: words rise out of masks ---------- */
  function splitWords(el) {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const mask = document.createElement('span');
        mask.style.cssText = 'display:inline-block;overflow:hidden;padding-bottom:.12em;margin-bottom:-.12em;vertical-align:bottom';
        const w = document.createElement('span');
        w.style.display = 'inline-block';
        w.textContent = part;
        mask.appendChild(w);
        frag.appendChild(mask);
        out.push(w);
      });
      node.replaceWith(frag);
    });
    return out;
  }

  function words() {
    $$('[data-words]').forEach((el) => {
      const w = splitWords(el);
      gsap.fromTo(w, { yPercent: 115 }, {
        yPercent: 0, duration: 1.1, stagger: 0.045, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' }
      });
    });
  }

  /* ---------- Reveals (rewind on the way back up) ---------- */
  function reveals() {
    const back = { toggleActions: 'play none none reverse' };
    $$('[data-reveal]').forEach((el) => {
      const st = { trigger: el, start: 'top 88%', ...back };
      if (el.dataset.reveal === 'clip') {
        gsap.fromTo(el, { clipPath: 'inset(10% 6% 10% 6% round 1.25rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 0.75rem)', duration: 1.4, ease: 'expo.out', scrollTrigger: st });
      } else {
        gsap.fromTo(el, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: st });
      }
    });
    $$('[data-stagger]').forEach((wrap) => {
      gsap.fromTo(wrap.children, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: wrap, start: 'top 85%', ...back } });
    });
    // cards rendered by JS: rise in batches, fold back when scrolling up past them
    ScrollTrigger.batch('[data-program-grid] [data-card], [data-instructor-row] [data-card], [data-price-cards] > *', {
      start: 'top 90%',
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09, ease: 'expo.out', overwrite: true }),
      onLeaveBack: (els) => gsap.to(els, { autoAlpha: 0, y: 50, duration: 0.45, stagger: 0.04, ease: 'power2.in', overwrite: true })
    });
    // photos inside cards settle from a slight zoom
    $$('[data-program-grid] img, [data-instructor-row] img').forEach((img) => {
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: lag(0.6) } });
    });
  }

  /* ---------- Numbers, bars, parallax ---------- */
  function counters() {
    $$('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const o = { v: 0 };
      const fmt = (v) => (el.dataset.format === 'comma' ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec));
      el.textContent = fmt(0);
      gsap.to(o, { v: end, duration: 2.2, delay: el.closest('[data-hero]') ? 1.2 : 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 95%', once: true }, onUpdate: () => (el.textContent = fmt(o.v)) });
    });
  }

  function bars() {
    $$('[data-bar]').forEach((el) => gsap.from(el, { width: 0, duration: 1.4, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
  }

  function parallax() {
    $$('[data-parallax]').forEach((el) => {
      const amt = parseFloat(el.dataset.parallax) || -10;
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- How it works: pin and scrub through the booking steps ---------- */
  function howItWorksPin() {
    const section = $('[data-how]');
    if (!section || !DW.setPhoneStep) return;
    gsap.matchMedia().add('(min-width: 1024px) and (min-height: 700px)', () => {
      const steps = 4;
      DW.howPinned = true;
      const st = ScrollTrigger.create({
        trigger: section, start: 'top top', end: () => `+=${window.innerHeight * 1.6}`, pin: true, anticipatePin: 1,
        onUpdate: (self) => DW.setPhoneStep(Math.min(steps - 1, Math.floor(self.progress * steps)))
      });
      DW.howScrollTo = (i) => DW.scrollTo(st.start + ((i + 0.5) / steps) * (st.end - st.start));
      return () => { DW.howPinned = false; DW.howScrollTo = null; };
    });
  }

  /* ---------- Offer: the coupon ticket swings onto the road ---------- */
  function ticket() {
    const t = $('[data-ticket]');
    if (!t) return;
    gsap.fromTo(t, { y: 160, rotation: 14, autoAlpha: 0 }, {
      y: 0, rotation: -6, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: t.closest('section'), start: 'top 85%', end: 'top 30%', scrub: lag(0.8) }
    });
  }

  /* ---------- (kept for pages that still use them) ---------- */
  function ctaBand() {
    const band = $('[data-cta-band]');
    if (!band) return;
    gsap.fromTo(band, { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: band.closest('section'), start: 'top bottom', end: 'bottom top', scrub: lag(0.8) } });
  }

  function footerMark() {
    const mark = $('[data-footer-mark]');
    if (!mark) return;
    gsap.fromTo(mark, { yPercent: 45, scale: 0.92 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: mark.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: lag(0.8) } });
  }

  /* ---------- Micro-interactions ---------- */
  // buttons lean towards the cursor and spring back (CSS `translate`, so it stacks with other transforms)
  function magnetic() {
    $$('[data-magnetic]').forEach((el) => {
      const p = { x: 0, y: 0 };
      const apply = () => (el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(p, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.5, overwrite: true, onUpdate: apply });
      });
      el.addEventListener('pointerleave', () => gsap.to(p, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true, onUpdate: apply }));
    });
  }

  // cards tilt in 3D towards the cursor (delegated, so cards rendered later work too)
  function tilt() {
    const SEL = '[data-tilt], [data-program-grid] [data-card], [data-instructor-row] [data-card]';
    const state = new WeakMap();
    const drive = (card, x, y, dur) => {
      const t = state.get(card) || { x: 0, y: 0 };
      state.set(card, t);
      gsap.to(t, {
        x, y, duration: dur, ease: 'power2.out', overwrite: true,
        onUpdate: () => {
          const a = Math.hypot(t.x, t.y);
          card.style.rotate = a < 0.002 ? '' : `${(-t.y).toFixed(3)} ${t.x.toFixed(3)} 0 ${(a * 7).toFixed(2)}deg`;
        }
      });
    };
    let last = null;
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest(SEL);
      if (last && last !== card) drive(last, 0, 0, 0.8);
      last = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      drive(card, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, 0.5);
    }, { passive: true });
  }

  // a soft ripple spreads from the press point on solid buttons
  function ripples() {
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.btn-primary, .btn-dark, .btn-blue');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const size = Math.hypot(r.width, r.height) * 2;
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.setAttribute('aria-hidden', 'true');
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      b.classList.add('has-ripple');
      b.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    });
  }
})();
