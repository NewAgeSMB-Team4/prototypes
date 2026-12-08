/* ==========================================================================
   DRIVEWAVE — main interactions
   Global UI (header, dropdowns, drawer, modals, toasts, newsletter, accordion,
   scroll UI) + homepage modules (programs, testimonials, instructors,
   locations map, booking-flow preview). Each module no-ops when its markup
   isn't on the page, so this file is shared by every page.
   ========================================================================== */
(function () {
  const DW = (window.DW = window.DW || {});
  const D = window.DW_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  DW.$ = $; DW.$$ = $$;
  DW.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  DW.motion = () => !!window.gsap && !DW.reducedMotion;
  DW.icons = () => { if (window.lucide) window.lucide.createIcons(); };
  DW.money = (n, d = 0) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  // Smooth scroll that goes through Lenis when animations.js started it
  DW.scrollTo = (target, offset = 0) => {
    if (DW.lenis) return DW.lenis.scrollTo(target, { offset, duration: 1.4 });
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: DW.reducedMotion ? 'auto' : 'smooth' });
  };
  DW.params = new URLSearchParams(window.location.search);
  DW.isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
  DW.buttonLoading = (btn, on, label = 'Please wait…') => {
    if (!btn) return;
    if (on) { btn.dataset.html = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spinner"></span>${label}`; }
    else if (btn.dataset.html) { btn.disabled = false; btn.innerHTML = btn.dataset.html; DW.icons(); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initMarquee();
    DW.icons();
    initHeader();
    initAnnouncement();
    initDropdowns();
    initDrawer();
    initModals();
    initLogin();
    initDelegatedActions();
    initNewsletter();
    initScrollUI();
    initAccordions();
    // homepage modules
    initPrograms();
    initWhyStory();
    initPricing();
    initTestimonials();
    initCountdown();
    initInstructorRow();
    initLocations();
    initHowItWorks();
    DW.icons();
  });

  /* ------------------------------------------------------------------ */
  /* Global UI                                                           */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('#dw-header');
    if (!header) return;
    const onScroll = () => {
      const scrolled = window.scrollY > 12;
      header.classList.toggle('shadow-[0_1px_0_rgba(17,26,46,0.08)]', scrolled);
      header.classList.toggle('is-solid', window.scrollY > (header.classList.contains('is-overlay') ? 40 : 12));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initAnnouncement() {
    const btn = $('[data-announce-close]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const bar = $('#dw-announce');
      DW.store.set('dw-announce-closed', '1');
      if (DW.motion()) gsap.to(bar, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => { bar.remove(); window.ScrollTrigger && ScrollTrigger.refresh(); } });
      else bar.remove();
    });
  }

  function initDropdowns() {
    const items = $$('[data-dropdown]');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const setOpen = (dd, open) => {
      const btn = $('[data-dropdown-trigger]', dd);
      const panel = $('[data-dropdown-panel]', dd);
      btn.setAttribute('aria-expanded', String(open));
      ['invisible', 'opacity-0', 'translate-y-2', 'pointer-events-none'].forEach((c) => panel.classList.toggle(c, !open));
      const chev = $('[data-chevron]', dd);
      chev && chev.classList.toggle('rotate-180', open);
    };
    const closeAll = (except) => items.forEach((d) => d !== except && setOpen(d, false));

    items.forEach((dd) => {
      const btn = $('[data-dropdown-trigger]', dd);
      let timer;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        closeAll(dd);
        setOpen(dd, open);
      });
      if (finePointer) {
        dd.addEventListener('mouseenter', () => { clearTimeout(timer); closeAll(dd); setOpen(dd, true); });
        dd.addEventListener('mouseleave', () => { timer = setTimeout(() => setOpen(dd, false), 160); });
      }
      dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(dd, false); btn.focus(); } });
      dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) setOpen(dd, false); });
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('[data-dropdown]')) closeAll(); });
  }

  function initDrawer() {
    const drawer = $('#dw-drawer');
    if (!drawer) return;
    const panel = $('[data-drawer-panel]', drawer);
    const backdrop = $('[data-drawer-backdrop]', drawer);
    const openBtn = $('[data-drawer-open]');

    DW.openDrawer = () => {
      drawer.classList.remove('invisible');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn && openBtn.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('overflow-hidden');
      requestAnimationFrame(() => { panel.classList.remove('translate-x-full'); backdrop.classList.remove('opacity-0'); });
      if (DW.motion()) gsap.from($$('.overflow-y-auto > *', panel), { x: 40, opacity: 0, stagger: 0.04, duration: 0.5, delay: 0.15, ease: 'power3.out' });
      setTimeout(() => $('[data-drawer-close]', drawer).focus(), 50);
    };
    DW.closeDrawer = () => {
      if (drawer.classList.contains('invisible')) return;
      panel.classList.add('translate-x-full');
      backdrop.classList.add('opacity-0');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn && openBtn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('overflow-hidden');
      setTimeout(() => drawer.classList.add('invisible'), 450);
    };
    openBtn && openBtn.addEventListener('click', DW.openDrawer);
    $('[data-drawer-close]', drawer).addEventListener('click', DW.closeDrawer);
    backdrop.addEventListener('click', DW.closeDrawer);
    $$('a', panel).forEach((a) => a.addEventListener('click', DW.closeDrawer));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && DW.closeDrawer());
    window.addEventListener('resize', () => window.innerWidth >= 1024 && DW.closeDrawer());
  }

  function initModals() {
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-modal-open]');
      if (opener) { e.preventDefault(); DW.modal.open(opener.dataset.modalOpen); return; }
      if (e.target.closest('[data-modal-close]') || e.target.matches('[data-modal-backdrop]')) {
        DW.modal.close(e.target.closest('[data-modal]'));
      }
    });
    document.addEventListener('keydown', (e) => {
      const open = $('[data-modal].flex');
      if (!open) return;
      if (e.key === 'Escape') DW.modal.close(open);
      if (e.key === 'Tab') { // simple focus trap
        const f = $$('a[href], button:not([disabled]), input, select, textarea', open).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  function setFieldError(input, msg) {
    const err = input.parentElement.querySelector('[data-error]');
    input.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) { err.classList.toggle('hidden', !msg); if (msg) err.textContent = msg; }
  }
  DW.setFieldError = setFieldError;

  function initLogin() {
    const form = $('[data-login-form]');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#login-email', form), pass = $('#login-pass', form);
      const okE = DW.isEmail(email.value), okP = pass.value.length >= 6;
      setFieldError(email, okE ? '' : 'Enter a valid email address.');
      setFieldError(pass, okP ? '' : 'Password must be at least 6 characters.');
      if (!okE) return email.focus();
      if (!okP) return pass.focus();
      const btn = $('button[type="submit"]', form);
      DW.buttonLoading(btn, true, 'Signing in…');
      setTimeout(() => {
        DW.buttonLoading(btn, false);
        form.reset();
        DW.modal.close(form.closest('[data-modal]'));
        DW.toast({ title: 'Signed in (demo)', message: `Welcome back, ${email.value.split('@')[0]}! The student portal is simulated in this prototype.` });
      }, 900);
    });
  }

  function initDelegatedActions() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toast-msg]');
      if (t) DW.toast({ title: t.dataset.toastTitle || 'Heads up', message: t.dataset.toastMsg, type: 'info' });

      const c = e.target.closest('[data-copy]');
      if (c) {
        const text = c.dataset.copy;
        const done = () => DW.toast({ title: `Code ${text} copied`, message: 'Paste it at checkout for 20% off your first lesson.' });
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
        else {
          const ta = Object.assign(document.createElement('textarea'), { value: text });
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (err) { /* ignore */ }
          ta.remove(); done();
        }
      }
    });
  }

  function initNewsletter() {
    $$('[data-newsletter]').forEach((form) => {
      const input = $('input[type="email"]', form);
      const msg = $('[data-newsletter-msg]', form);
      const original = msg ? msg.textContent : '';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!DW.isEmail(input.value)) {
          if (msg) { msg.textContent = 'Please enter a valid email address, like you@example.com.'; msg.className = msg.className.replace(/text-\S+-300/, 'text-tangerine-300'); }
          input.focus();
          return;
        }
        const btn = $('button[type="submit"]', form);
        DW.buttonLoading(btn, true, 'Joining…');
        setTimeout(() => {
          DW.buttonLoading(btn, false);
          DW.toast({ title: 'You’re on the list!', message: `Your first Mirror Check lands in ${input.value} this Friday. (Demo — no email sent.)` });
          if (msg) { msg.textContent = original; msg.className = msg.className.replace(/text-tangerine-300/, 'text-navy-300'); }
          form.reset();
        }, 1000);
      });
    });
  }

  function initScrollUI() {
    const bar = $('#dw-progress');
    const topBtn = $('#dw-top');
    const cta = $('#dw-mobile-cta');
    const footer = $('footer');
    let ticking = false;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
      const show = y > 700;
      if (topBtn) ['opacity-0', 'translate-y-4', 'pointer-events-none'].forEach((c) => topBtn.classList.toggle(c, !show));
      if (cta) {
        const footerVisible = footer && footer.getBoundingClientRect().top < window.innerHeight;
        cta.classList.toggle('translate-y-full', !(show && !footerVisible));
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    topBtn && topBtn.addEventListener('click', () => DW.scrollTo(0));
  }

  function initMarquee() {
    $$('.marquee-track').forEach((track) => {
      const clone = track.innerHTML;
      track.insertAdjacentHTML('beforeend', clone.replace(/<li /g, '<li aria-hidden="true" '));
    });
  }

  /* Accordion (FAQ) — single-open, GSAP height animation */
  function initAccordions() {
    $$('[data-accordion]').forEach((acc) => {
      const items = $$('[data-accordion-item]', acc);
      const setIcon = (item, open) => { const ic = $('[data-accordion-icon]', item); ic.classList.toggle('rotate-45', open); ic.classList.toggle('bg-navy', open); ic.classList.toggle('text-white', open); ic.classList.toggle('border-navy', open); };
      const toggle = (item, open) => {
        const btn = $('[data-accordion-trigger]', item);
        const panel = $('[data-accordion-panel]', item);
        btn.setAttribute('aria-expanded', String(open));
        setIcon(item, open);
        if (!DW.motion()) { panel.hidden = !open; return; }
        gsap.killTweensOf(panel);
        if (open) {
          panel.hidden = false;
          gsap.fromTo(panel, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' });
        } else {
          gsap.to(panel, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height,opacity' }); } });
        }
      };
      items.forEach((item, i) => {
        const btn = $('[data-accordion-trigger]', item);
        const panel = $('[data-accordion-panel]', item);
        const id = `acc-${Math.random().toString(36).slice(2, 8)}-${i}`;
        panel.id = id; btn.setAttribute('aria-controls', id);
        setIcon(item, btn.getAttribute('aria-expanded') === 'true');
        btn.addEventListener('click', () => {
          const willOpen = btn.getAttribute('aria-expanded') !== 'true';
          items.forEach((o) => o !== item && $('[data-accordion-trigger]', o).getAttribute('aria-expanded') === 'true' && toggle(o, false));
          toggle(item, willOpen);
        });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Homepage: programs grid with filters                               */
  /* ------------------------------------------------------------------ */
  const catLabel = { teens: 'For teens', adults: 'For adults', specialty: 'Specialty' };

  DW.programCard = (p) => `
    <article class="group relative flex flex-col rounded-2xl bg-cloud overflow-hidden transition-shadow duration-500 hover:shadow-lift" data-card>
      <a href="program-details.html?id=${p.id}" class="relative block overflow-hidden aspect-[16/11] bg-navy-100" tabindex="-1" aria-hidden="true">
        <img src="${p.image}" alt="" loading="lazy" class="w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]">
      </a>
      <div class="flex flex-col flex-1 p-6 sm:p-7">
        <p class="text-sm text-navy-500"><span class="font-semibold text-tangerine-600">${catLabel[p.category]}</span> · ${p.duration}</p>
        <h3 class="font-display font-bold text-[1.55rem] leading-[1.1] tracking-tight mt-2.5"><a href="program-details.html?id=${p.id}" class="link-u">${p.title}</a></h3>
        <p class="text-navy-500 mt-2 leading-relaxed">${p.tagline} <span class="text-navy-400">Ideal for ${p.audience.charAt(0).toLowerCase() + p.audience.slice(1)}.</span></p>
        <div class="mt-auto pt-6">
          <div class="flex items-center justify-between gap-3 pt-5 border-t border-navy-200/70">
            <p class="leading-tight"><span class="block text-xs text-navy-500">from</span><span class="font-display font-bold text-2xl">${DW.money(p.from)}</span></p>
            <div class="flex items-center gap-2">
              <a href="booking.html?program=${p.id}" class="btn btn-dark btn-sm">Book</a>
              <a href="program-details.html?id=${p.id}" class="grid place-items-center w-10 h-10 rounded-[10px] border border-navy-200 hover:bg-navy hover:text-white hover:border-navy transition-colors" aria-label="View ${p.title} details"><i data-lucide="arrow-up-right" class="w-[18px] h-[18px]"></i></a>
            </div>
          </div>
        </div>
      </div>
    </article>`;

  function featuredProgram(p) {
    return `
    <article class="group relative sm:col-span-2 rounded-2xl bg-navy text-white overflow-hidden grid md:grid-cols-[1.1fr_1fr]" data-card>
      <div class="relative p-7 sm:p-9 flex flex-col order-2 md:order-1">
        <p class="kicker text-sunny">Most booked program</p>
        <h3 class="font-display font-bold text-[2.1rem] sm:text-[2.6rem] leading-[1.04] tracking-tight mt-4"><a href="program-details.html?id=${p.id}">${p.title}</a></h3>
        <p class="text-white/80 mt-3 max-w-md leading-relaxed">${p.desc}</p>
        <ul class="mt-6 grid sm:grid-cols-2 gap-x-5 gap-y-2.5 text-[0.95rem]">
          ${p.features.map((f) => `<li class="flex items-start gap-2.5"><i data-lucide="check" class="w-4 h-4 mt-1 text-sunny shrink-0"></i>${f}</li>`).join('')}
        </ul>
        <div class="mt-auto pt-8 flex flex-wrap items-end justify-between gap-4">
          <p class="leading-none"><span class="text-sm text-white/70">from</span><br><span class="font-display font-extrabold text-5xl tracking-tight">${DW.money(p.from)}</span></p>
          <div class="flex gap-2">
            <a href="program-details.html?id=${p.id}" class="btn btn-ghost-light btn-sm">Details</a>
            <a href="booking.html?program=${p.id}" class="btn btn-light btn-sm">Book now <i data-lucide="arrow-right"></i></a>
          </div>
        </div>
      </div>
      <div class="relative min-h-[240px] order-1 md:order-2 overflow-hidden">
        <img src="${p.image}" alt="A white dual-control sedan on a quiet mountain road" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-105">
      </div>
    </article>`;
  }

  /* Programs index: a numbered list of every program. Hovering a row slides it
     in and previews the program photo. Fills the leftover grid space. */
  function moreProgramsCard(span) {
    if (!span) return '';
    const wide = span >= 2;
    const full = span === 3;
    const cls = full ? 'sm:col-span-2 lg:col-span-3' : wide ? 'sm:col-span-1 lg:col-span-2' : '';
    return `
    <div class="relative rounded-2xl bg-navy-950 text-white p-7 sm:p-9 flex flex-col ${cls}" data-card>
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h3 class="font-display font-bold text-[1.75rem] leading-tight tracking-tight">Every program, one list</h3>
        <p class="text-sm text-navy-300">${D.programs.length} programs · prices per package</p>
      </div>
      <ol class="mt-6 border-t border-white/[0.12] ${full ? 'md:grid md:grid-cols-2 md:gap-x-12' : ''}">
        ${D.programs.map((p, i) => `
        <li>
          <a href="program-details.html?id=${p.id}" class="prog-row">
            <span class="font-display text-sm font-semibold text-navy-400 tabular-nums">${String(i + 1).padStart(2, '0')}</span>
            <span class="font-display font-semibold text-[1.08rem] leading-snug">${p.title}${wide ? `<span class="hidden xl:inline text-sm font-sans font-normal text-navy-300"> &nbsp;${p.duration}</span>` : ''}</span>
            <span class="text-[0.95rem] text-white/85 tabular-nums">${DW.money(p.from)}</span>
            <i data-lucide="arrow-right" class="prog-arrow w-[18px] h-[18px]"></i>
            ${wide ? `<span class="prog-thumb" aria-hidden="true"><img src="${p.image}" alt="" loading="lazy" class="w-full h-full object-cover"></span>` : ''}
          </a>
        </li>`).join('')}
      </ol>
      <div class="mt-auto pt-7 flex flex-wrap items-center justify-between gap-4">
        <a href="programs.html" class="btn btn-light btn-sm">Compare all programs <i data-lucide="arrow-right"></i></a>
        <a href="booking.html" class="text-sm font-semibold text-navy-200 hover:text-white link-u">Not sure? We’ll match you during booking</a>
      </div>
    </div>`;
  }

  function initPrograms() {
    const grid = $('[data-program-grid]');
    if (!grid) return;
    const tabs = $$('[data-program-filters] [data-filter]');
    const popular = ['teen-driver-ed', 'road-test-prep', 'adult-lessons', 'behind-the-wheel', 'defensive-driving'];
    const byId = (id) => D.programs.find((p) => p.id === id);

    const html = (filter) => {
      if (filter === 'popular') {
        const list = popular.map(byId);
        return featuredProgram(list[0]) + list.slice(1).map(DW.programCard).join('') + moreProgramsCard(3);
      }
      const list = D.programs.filter((p) => p.category === filter);
      return list.map(DW.programCard).join('') + moreProgramsCard((3 - (list.length % 3)) % 3);
    };

    const paintTabs = (active) => tabs.forEach((t) => {
      const on = t.dataset.filter === active;
      t.setAttribute('aria-selected', String(on));
      t.classList.toggle('bg-navy', on); t.classList.toggle('text-white', on);
      t.classList.toggle('text-navy-500', !on); t.classList.toggle('hover:text-navy', !on);
    });

    const render = (filter, animate) => {
      paintTabs(filter);
      const swap = () => {
        grid.innerHTML = html(filter);
        DW.icons();
        if (animate && DW.motion()) gsap.from(grid.children, { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
        window.ScrollTrigger && ScrollTrigger.refresh();
      };
      if (animate && DW.motion() && grid.children.length) gsap.to(grid.children, { y: -10, opacity: 0, duration: 0.2, stagger: 0.02, onComplete: swap });
      else swap();
    };

    tabs.forEach((t) => t.addEventListener('click', () => render(t.dataset.filter, true)));
    render('popular', false);
  }

  /* ------------------------------------------------------------------ */
  /* Why: sticky photo stage that follows the reason in the middle of    */
  /* the viewport. The next photo wipes in over the last one (upwards    */
  /* going down, downwards going back), the caption card rises.          */
  /* ------------------------------------------------------------------ */
  function initWhyStory() {
    const list = $('[data-story-list]');
    if (!list) return;
    const items = $$('[data-story-item]', list);
    const slides = $$('[data-story-slide]');
    const counter = $('[data-story-count]');
    const rail = $('[data-story-rail]');
    let current = -1, wipe = null;

    const show = (i, from) => {
      const next = slides[i], prev = slides[from];
      if (wipe) wipe.progress(1);
      slides.forEach((s) => { s.dataset.active = String(s === next); s.dataset.prev = String(s === prev); });
      if (!prev || !DW.motion()) return;
      const dir = i > from ? 1 : -1;
      wipe = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => { prev.dataset.prev = 'false'; wipe = null; } })
        .fromTo(next, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 }, 0)
        .fromTo($('img', next), { scale: 1.3, yPercent: dir * 10 }, { scale: 1, yPercent: 0, duration: 1.6, ease: 'expo.out' }, 0)
        .fromTo($('img', prev), { scale: 1, yPercent: 0 }, { scale: 1.1, yPercent: -dir * 12, duration: 1.1 }, 0)
        .fromTo($('[data-story-card]', next), { y: 60, rotate: dir * 4, autoAlpha: 0 }, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' }, 0.45);
    };

    const setActive = (i) => {
      if (i === current || i < 0) return;
      const from = current;
      current = i;
      items.forEach((el, k) => (el.dataset.active = String(k === i)));
      show(i, from);
      if (counter) {
        counter.textContent = String(i + 1).padStart(2, '0');
        if (DW.motion()) gsap.fromTo(counter, { yPercent: 80, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' });
      }
      if (rail) rail.style.transform = `scaleY(${(i + 1) / items.length})`;
    };

    // the reason crossing the middle of the viewport is the active one
    let ticking = false;
    const check = () => {
      ticking = false;
      // desktop: middle of the screen; phones: just below the pinned photo
      const stage = slides[0] && slides[0].parentElement;
      const mid = window.innerWidth >= 1024 || !stage ? window.innerHeight / 2 : stage.getBoundingClientRect().bottom + 60;
      let idx = 0;
      items.forEach((el, k) => { if (el.getBoundingClientRect().top < mid) idx = k; });
      setActive(idx);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    window.addEventListener('resize', check);
    setActive(0);
    check();
  }

  /* ------------------------------------------------------------------ */
  /* Pricing: audience toggle swaps the three package cards. The sliding */
  /* indicator follows the tab, prices count to their new value.         */
  /* ------------------------------------------------------------------ */
  const PRICE_SETS = {
    teens: { ids: ['starter', 'teen', 'unlimited'], featured: 'teen' },
    adults: { ids: ['single', 'adult', 'unlimited'], featured: 'adult' },
    roadtest: { ids: ['starter', 'roadtest', 'unlimited'], featured: 'roadtest' }
  };

  function initPricing() {
    const root = $('[data-pricing]');
    if (!root) return;
    const tabs = $$('[data-price-tab]', root);
    const indicator = $('[data-price-indicator]', root);
    const grid = $('[data-price-cards]', root);
    const byId = (id) => D.packages.find((p) => p.id === id);
    let active = null;

    const card = (p, featured) => `
      <article class="price-card group relative flex flex-col rounded-2xl p-7 sm:p-8 ${featured ? 'bg-navy text-white lg:-my-4 lg:py-12 shadow-lift' : 'bg-white border border-navy-100'}" data-tilt>
        <div class="flex items-baseline justify-between gap-3">
          <h3 class="font-display font-bold text-xl">${p.name}</h3>
          ${featured ? '<span class="text-sm font-semibold text-sunny">Most booked</span>' : ''}
        </div>
        <p class="mt-1.5 ${featured ? 'text-navy-200' : 'text-navy-500'}">${p.tagline}</p>
        <p class="mt-7 flex items-start gap-1 font-display font-extrabold tracking-tight leading-none"><span class="text-2xl mt-2">$</span><span class="text-[3.75rem]" data-price-value="${p.price}">${p.price}</span></p>
        <p class="mt-2 text-sm ${featured ? 'text-navy-300' : 'text-navy-500'}">${p.lessons} × ${p.minutes}-min lesson${p.lessons > 1 ? 's' : ''} · about ${DW.money(Math.round(p.price / p.lessons))} each</p>
        <ul class="mt-7 pt-7 border-t ${featured ? 'border-white/15' : 'border-navy-100'} space-y-3 text-[0.98rem]">
          ${p.features.map((f) => `<li class="flex items-start gap-3"><i data-lucide="check" class="w-[18px] h-[18px] mt-0.5 shrink-0 ${featured ? 'text-sunny' : 'text-tangerine'}"></i>${f}</li>`).join('')}
        </ul>
        <div class="mt-auto pt-8">
          <a href="booking.html?plan=${p.id}" class="btn ${featured ? 'btn-primary' : 'btn-dark'} w-full">Choose ${p.name} <i data-lucide="arrow-right"></i></a>
        </div>
      </article>`;

    const moveIndicator = (tab, instant) => {
      const x = tab.offsetLeft, w = tab.offsetWidth;
      if (DW.motion() && !instant) gsap.to(indicator, { x, width: w, duration: 0.5, ease: 'expo.out' });
      else { indicator.style.transform = `translateX(${x}px)`; indicator.style.width = `${w}px`; }
    };

    const render = (key, animate) => {
      if (key === active) return;
      const prevPrices = $$('[data-price-value]', grid).map((el) => +el.dataset.priceValue);
      active = key;
      tabs.forEach((t) => {
        const on = t.dataset.priceTab === key;
        t.setAttribute('aria-selected', String(on));
        t.classList.toggle('text-white', on);
        t.classList.toggle('text-navy-600', !on);
        if (on) moveIndicator(t, !animate);
      });
      const set = PRICE_SETS[key];
      const paint = () => {
        grid.innerHTML = set.ids.map((id) => card(byId(id), id === set.featured)).join('');
        DW.icons();
        if (!animate || !DW.motion()) return;
        const cards = $$('.price-card', grid);
        gsap.fromTo(cards, { y: 40, autoAlpha: 0, rotateX: -12, transformPerspective: 900 }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
        $$('[data-price-value]', grid).forEach((el, k) => {
          const o = { v: prevPrices[k] || 0 };
          gsap.to(o, { v: +el.dataset.priceValue, duration: 1, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('en-US')) });
        });
      };
      if (animate && DW.motion() && grid.children.length) gsap.to(grid.children, { y: -16, autoAlpha: 0, duration: 0.22, stagger: 0.04, ease: 'power2.in', onComplete: paint });
      else paint();
    };

    tabs.forEach((t) => t.addEventListener('click', () => render(t.dataset.priceTab, true)));
    window.addEventListener('resize', () => { const t = tabs.find((x) => x.dataset.priceTab === active); t && moveIndicator(t, true); });
    if (document.fonts) document.fonts.ready.then(() => { const t = tabs.find((x) => x.dataset.priceTab === active); t && moveIndicator(t, true); });
    render('teens', false);

    // "Build a custom plan" drawer
    const toggle = $('[data-builder-toggle]', root);
    const panel = $('[data-builder-panel]', root);
    if (toggle && panel) toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      $('[data-builder-icon]', toggle).classList.toggle('rotate-45', open);
      if (open) {
        panel.hidden = false;
        if (DW.motion()) gsap.fromTo(panel, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.8, ease: 'expo.out', onComplete: () => window.ScrollTrigger && ScrollTrigger.refresh() });
        DW.scrollTo && setTimeout(() => DW.scrollTo(panel, -110), 200);
      } else if (DW.motion()) {
        gsap.to(panel, { height: 0, autoAlpha: 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height,opacity,visibility' }); window.ScrollTrigger && ScrollTrigger.refresh(); } });
      } else panel.hidden = true;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Reviews: two-row "wall" of mixed cards drifting in opposite         */
  /* directions. Scrolling the page speeds the rows up and leans them    */
  /* slightly; hovering a row slows it to a stop.                        */
  /* ------------------------------------------------------------------ */
  function initTestimonials() {
    const wall = $('[data-wall]');
    if (!wall) return;
    const T = D.testimonials;
    const S = D.shortReviews || [];
    const stars = (cls = '') => `<span class="flex gap-0.5 ${cls}" aria-label="5 out of 5 stars">${'<i data-lucide="star" class="w-4 h-4 fill-current"></i>'.repeat(5)}</span>`;
    const big = (url) => url.replace(/w=\d+&h=\d+/, 'w=560&h=700');
    const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);
    const tones = ['bg-sunny-100 text-sunny-700', 'bg-mint-100 text-mint-800', 'bg-electric-50 text-electric-700', 'bg-tangerine-50 text-tangerine-700'];

    const quoteCard = (t) => `
      <figure class="wall-card w-[300px] sm:w-[400px] bg-cloud p-6 sm:p-7 flex flex-col">
        <div class="flex items-center justify-between gap-3">${stars('text-tangerine')}<span class="text-xs text-navy-500">${t.program}</span></div>
        <blockquote class="mt-4 text-[1rem] sm:text-[1.04rem] leading-relaxed text-navy-800 flex-1">“${t.quote}”</blockquote>
        <figcaption class="mt-5 flex items-center gap-3"><img src="${t.photo}" alt="" loading="lazy" draggable="false" class="w-10 h-10 rounded-full object-cover"><span><span class="block font-semibold">${t.name}</span><span class="block text-sm text-navy-500">${t.meta}</span></span></figcaption>
      </figure>`;
    const photoCard = (t, line) => `
      <figure class="wall-card relative w-[230px] sm:w-[270px] overflow-hidden bg-navy text-white">
        <img src="${big(t.photo)}" alt="Portrait of ${t.name}" loading="lazy" draggable="false" class="absolute inset-0 w-full h-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/30 to-transparent"></div>
        <figcaption class="absolute inset-x-0 bottom-0 p-6"><p class="font-display font-semibold text-xl leading-snug">“${line}”</p><p class="mt-3 text-sm text-white/75">${t.name} · ${t.meta.split(' · ').pop()}</p></figcaption>
      </figure>`;
    const shortCard = (r, k) => `
      <figure class="wall-card w-[280px] sm:w-[320px] bg-white border border-navy-100 p-6 flex flex-col">
        ${stars('text-tangerine')}
        <blockquote class="mt-4 font-display font-medium text-[1.2rem] sm:text-[1.3rem] leading-snug tracking-[-0.01em] text-navy flex-1">“${r.text}”</blockquote>
        <figcaption class="mt-5 flex items-center gap-3"><span class="grid place-items-center w-10 h-10 rounded-full font-display font-bold text-sm ${tones[k % tones.length]}">${initials(r.name)}</span><span><span class="block font-semibold">${r.name}</span><span class="block text-sm text-navy-500">${r.meta}</span></span></figcaption>
      </figure>`;
    const statCard = (big, label, tone) => `
      <div class="wall-card w-[230px] sm:w-[260px] p-7 flex flex-col justify-between ${tone}">
        <p class="font-display font-extrabold text-[4rem] leading-none tracking-tight">${big}</p>
        <p class="text-[1.02rem] leading-snug opacity-90">${label}</p>
      </div>`;

    const rowA = [quoteCard(T[0]), photoCard(T[3], 'Licensed in six weeks, at 34.'), shortCard(S[0], 0), statCard('4.9', 'Average rating from 3,214 reviews collected after every lesson.', 'bg-navy text-white'), quoteCard(T[1]), shortCard(S[1], 1), photoCard(T[4], 'On test day I recognized every turn.'), quoteCard(T[2])];
    const rowB = [shortCard(S[2], 2), statCard('92%', 'of Road Test students pass on their first attempt.', 'bg-tangerine text-white'), quoteCard(T[5]), shortCard(S[3], 3), photoCard(T[0], 'I was the one telling my mom to relax.'), shortCard(S[4], 0), statCard('15k', 'new drivers licensed since 2014, across 7 cities.', 'bg-sunny text-navy'), shortCard(S[5], 1), shortCard(S[6], 2)];

    const rows = $$('[data-wall-row]', wall);
    [rowA, rowB].forEach((cards, i) => {
      const track = $('[data-wall-track]', rows[i]);
      const html = cards.join('');
      track.innerHTML = html + html.replace(/<(figure|div) class="wall-card/g, '<$1 aria-hidden="true" class="wall-card');
    });
    DW.icons();

    // Drift is a plain CSS animation (works even if GSAP/ScrollTrigger fail to load).
    // JS only tunes its speed: faster while the page scrolls, easing to a stop on hover.
    if (DW.reducedMotion) { rows.forEach((r) => r.classList.add('overflow-x-auto', 'no-scrollbar')); return; }
    const tracks = rows.map((row) => {
      const track = $('[data-wall-track]', row);
      track.classList.add('wall-track');
      return { row, track, rate: 1, target: 1 };
    });
    const setDuration = () => tracks.forEach((t) => (t.track.style.animationDuration = Math.max(30, t.track.scrollWidth / 2 / 45) + 's'));
    setDuration();
    window.addEventListener('load', setDuration);
    window.addEventListener('resize', setDuration);
    tracks.forEach((t) => {
      t.row.addEventListener('mouseenter', () => (t.target = 0));
      t.row.addEventListener('mouseleave', () => (t.target = 1));
    });
    if (!document.getAnimations) return; // very old browsers: constant CSS drift is fine

    let lastY = window.scrollY, boost = 0;
    const tick = () => {
      const r = wall.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        const dy = window.scrollY - lastY;
        boost += (Math.min(Math.abs(dy) / 6, 6) - boost) * 0.1;
        const skew = Math.max(-5, Math.min(5, -dy / 8));
        tracks.forEach((t, k) => {
          t.rate += (t.target - t.rate) * 0.07;
          const anim = t.track.getAnimations()[0];
          if (anim) anim.playbackRate = Math.max(0.0001, t.rate * (1 + boost));
          t.row.style.transform = `skewX(${(k ? -skew : skew).toFixed(2)}deg)`;
        });
      }
      lastY = window.scrollY;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ */
  /* Offer countdown: ticks every second, each changed unit rolls up     */
  /* ------------------------------------------------------------------ */
  function initCountdown() {
    const root = $('[data-countdown]');
    if (!root) return;
    const end = new Date(root.dataset.countdown).getTime();
    const els = { d: $('[data-cd="d"]', root), h: $('[data-cd="h"]', root), m: $('[data-cd="m"]', root), s: $('[data-cd="s"]', root) };
    const pad = (n) => String(n).padStart(2, '0');
    let timer = null;
    const tick = () => {
      let left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const v = { d: Math.floor(left / 86400), h: Math.floor((left % 86400) / 3600), m: Math.floor((left % 3600) / 60), s: left % 60 };
      Object.keys(els).forEach((k) => {
        const el = els[k], txt = pad(v[k]);
        if (el.textContent === txt) return;
        el.textContent = txt;
        if (DW.motion()) gsap.fromTo(el, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
      });
      if (left === 0) {
        clearInterval(timer);
        $('[data-cd-label]', root).textContent = 'This offer has ended';
      }
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ */
  /* Instructor cards                                                    */
  /* ------------------------------------------------------------------ */
  const accentBg = { electric: 'bg-electric-100', tangerine: 'bg-tangerine-100', mint: 'bg-mint-200', lavender: 'bg-lavender-200', sunny: 'bg-sunny-200' };
  DW.instructorCard = (p, extra = '') => `
    <article class="group snap-start shrink-0 rounded-2xl bg-white p-3 shadow-card hover:shadow-lift hover:-translate-y-1 transition-all duration-500 flex flex-col ${extra}" data-card>
      <div class="relative rounded-xl overflow-hidden aspect-[4/4.4] ${accentBg[p.accent]}">
        <img src="${p.photo}" alt="Portrait of ${p.name}" loading="lazy" class="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105">
        <span class="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold"><i data-lucide="star" class="w-3.5 h-3.5 text-sunny-600 fill-current"></i>${p.rating.toFixed(2)} <span class="text-navy-400 font-semibold">(${p.reviews})</span></span>
        <span class="absolute right-3 bottom-3 rounded-full bg-navy/85 backdrop-blur text-white px-3 py-1.5 text-xs font-bold">${p.years} yrs teaching</span>
      </div>
      <div class="px-3 pt-5 pb-2 flex-1 flex flex-col">
        <h3 class="font-display font-bold text-xl">${p.name}</h3>
        <p class="text-sm text-navy-400">${p.role}</p>
        <div class="flex flex-wrap gap-1.5 mt-3">
          ${p.languages.map((l) => `<span class="inline-flex items-center gap-1 rounded-full bg-cloud px-2.5 py-1 text-xs font-semibold"><i data-lucide="languages" class="w-3 h-3"></i>${l}</span>`).join('')}
        </div>
        <p class="text-sm text-navy-500 mt-3 leading-relaxed">${p.bio}</p>
        <div class="mt-auto pt-5">
          <a href="booking.html?instructor=${p.id}" class="btn btn-ghost btn-sm w-full group-hover:bg-navy group-hover:text-white">Book with ${p.name.split(' ')[0]} <i data-lucide="arrow-right"></i></a>
        </div>
      </div>
    </article>`;

  function initInstructorRow() {
    const row = $('[data-instructor-row]');
    if (!row) return;
    row.innerHTML = D.instructors.slice(0, 4).map((p) => DW.instructorCard(p, 'w-[80%] sm:w-[46%] lg:w-auto')).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Locations — stylized US map + city detail                           */
  /* ------------------------------------------------------------------ */
  const US_OUTLINE = [[-124.7,48.4],[-124.1,46.3],[-124,43],[-124.3,40.4],[-122.5,37.8],[-120.6,34.6],[-118.4,34],[-117.1,32.5],[-114.7,32.7],[-111,31.3],[-108.2,31.3],[-106.5,31.8],[-104.5,29.6],[-103,29],[-101.4,29.8],[-99.5,27.5],[-97.4,25.9],[-97.4,27.8],[-94.7,29.4],[-93.8,29.7],[-90.5,29.1],[-89.2,30.3],[-87.5,30.3],[-85.3,29.7],[-84,30],[-82.7,28],[-81.8,26.1],[-80.9,25.2],[-80.1,26.7],[-80.6,28.4],[-81.4,30.7],[-79,33.6],[-75.6,35.2],[-76.3,37],[-75.1,38.8],[-74,40.5],[-71.9,41.3],[-70,41.7],[-70.6,42.6],[-70.2,43.7],[-67,44.8],[-67.8,47.1],[-69.2,47.4],[-71.5,45],[-74.9,45],[-76.5,44.2],[-79,43.3],[-79.8,42.5],[-82.5,41.7],[-83.3,42.3],[-82.4,43],[-82.5,45.3],[-84.7,45.8],[-84.4,46.5],[-87,46.5],[-89.5,47.9],[-95.2,49],[-123.2,49]];
  const project = (lon, lat) => [((lon + 125) / 59) * 940 + 30, ((50 - lat) / 26) * 560 + 30];
  const statusStyle = { 'High demand': 'bg-sunny text-navy', Open: 'bg-mint-100 text-mint-800', 'Waitlist soon': 'bg-tangerine-100 text-tangerine-700' };

  function initLocations() {
    const root = $('[data-locations]');
    if (!root) return;
    const list = $('[data-location-list]', root);
    const svg = $('[data-us-map]', root);
    const detail = $('[data-location-detail]', root);
    const L = D.locations;

    list.innerHTML = L.map((l) => `
      <button type="button" role="tab" data-loc="${l.id}" class="shrink-0 lg:w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors bg-cloud hover:bg-navy-50">
        <span class="grid place-items-center w-9 h-9 rounded-xl bg-lavender text-lavender-700 shrink-0" data-loc-icon><i data-lucide="map-pin" class="w-4 h-4"></i></span>
        <span class="flex-1"><span class="block font-bold whitespace-nowrap">${l.city}, ${l.state}</span><span class="hidden lg:block text-xs opacity-70">${l.instructors} instructors · ${l.zones.length} pickup zones</span></span>
        <i data-lucide="chevron-right" class="w-4 h-4 opacity-50 hidden lg:block"></i>
      </button>`).join('');

    const path = US_OUTLINE.map(([lo, la], i) => `${i ? 'L' : 'M'}${project(lo, la).map((n) => n.toFixed(1)).join(',')}`).join('') + 'Z';
    const pts = L.map((l) => ({ ...l, xy: project(l.lon, l.lat) }));
    const routes = pts.slice(1).map((p, i) => {
      const a = pts[i].xy, b = p.xy, mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 60;
      return `<path d="M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}" fill="none" stroke="#F2B705" stroke-opacity=".4" stroke-width="2" stroke-dasharray="6 8"/>`;
    }).join('');
    const labelPos = { brooklyn: ['start', 14, 30], 'new-york': ['middle', -6, -24], 'san-diego': ['start', 16, 22], 'los-angeles': ['start', 16, -6], miami: ['end', -16, 6] };
    svg.innerHTML = `
      <defs>
        <pattern id="dw-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.2" fill="#2A3550"/></pattern>
      </defs>
      <path d="${path}" fill="#1B2539" stroke="#6B7489" stroke-opacity=".6" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="${path}" fill="url(#dw-dots)" opacity=".9"/>
      ${routes}
      ${pts.map((p) => {
        const [anchor, dx, dy] = labelPos[p.id] || ['start', 16, 6];
        return `
        <g data-pin="${p.id}" class="cursor-pointer" transform="translate(${p.xy[0].toFixed(1)},${p.xy[1].toFixed(1)})" role="button" tabindex="0" aria-label="${p.city}, ${p.state}">
          <circle r="22" fill="#F2B705" opacity="0" data-pin-halo/>
          <circle r="11" fill="#D94A12" stroke="#fff" stroke-width="3.5" data-pin-dot/>
          <text x="${dx}" y="${dy}" text-anchor="${anchor}" fill="#fff" font-family="Public Sans, sans-serif" font-weight="700" font-size="26" paint-order="stroke" stroke="#111A2E" stroke-width="6" data-pin-label>${p.city}</text>
        </g>`;
      }).join('')}`;

    const select = (id, fromUser) => {
      const l = L.find((x) => x.id === id);
      $$('[data-loc]', list).forEach((b) => {
        const on = b.dataset.loc === id;
        b.setAttribute('aria-selected', String(on));
        b.classList.toggle('bg-navy', on); b.classList.toggle('text-white', on);
        b.classList.toggle('bg-cloud', !on); b.classList.toggle('hover:bg-navy-50', !on);
        const ic = $('[data-loc-icon]', b);
        ic.classList.toggle('bg-tangerine', on); ic.classList.toggle('text-white', on);
        ic.classList.toggle('bg-lavender', !on); ic.classList.toggle('text-lavender-700', !on);
        if (on && fromUser) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: DW.reducedMotion ? 'auto' : 'smooth' });
      });
      $$('[data-pin]', svg).forEach((g) => {
        const on = g.dataset.pin === id;
        $('[data-pin-dot]', g).setAttribute('fill', on ? '#F2B705' : '#D94A12');
        $('[data-pin-dot]', g).setAttribute('r', on ? 14 : 11);
        $('[data-pin-label]', g).setAttribute('fill', on ? '#F2B705' : '#fff');
        const halo = $('[data-pin-halo]', g);
        if (DW.motion()) {
          gsap.killTweensOf(halo);
          if (on) gsap.fromTo(halo, { attr: { r: 10 }, opacity: 0.55 }, { attr: { r: 34 }, opacity: 0, duration: 1.6, repeat: -1, ease: 'power1.out' });
          else gsap.set(halo, { opacity: 0 });
        } else halo.setAttribute('opacity', on ? '.35' : '0');
        if (on) g.parentNode.appendChild(g); // bring to front
      });

      detail.innerHTML = `
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-navy-500">Service area</p>
            <h3 class="font-display font-bold text-3xl tracking-tight mt-2">${l.city}, ${l.state}</h3>
          </div>
          <span class="rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap ${statusStyle[l.status]}">${l.status}</span>
        </div>
        <div class="grid grid-cols-2 gap-2 mt-5">
          <div class="rounded-xl bg-white p-3.5"><p class="text-xs font-semibold uppercase tracking-wider text-navy-500">Instructors</p><p class="font-display font-bold text-2xl mt-1">${l.instructors}</p></div>
          <div class="rounded-xl bg-white p-3.5"><p class="text-xs font-semibold uppercase tracking-wider text-navy-500">Next open slot</p><p class="font-bold mt-1.5 leading-tight">${l.next}</p></div>
        </div>
        <p class="text-sm font-bold mt-5">Free pickup zones</p>
        <ul class="flex flex-wrap gap-1.5 mt-2">${l.zones.map((z) => `<li class="rounded-md bg-white px-3 py-1 text-sm font-medium">${z}</li>`).join('')}</ul>
        <ul class="mt-5 space-y-2.5 text-sm">
          <li class="flex items-center gap-2.5"><i data-lucide="phone" class="w-4 h-4 text-electric"></i><a href="tel:${l.phone.replace(/\D/g, '')}" class="font-semibold hover:text-electric">${l.phone}</a></li>
          <li class="flex items-center gap-2.5"><i data-lucide="building-2" class="w-4 h-4 text-electric"></i>${l.hub}</li>
          <li class="flex items-center gap-2.5"><i data-lucide="clock" class="w-4 h-4 text-electric"></i>${l.hours}</li>
        </ul>
        <div class="flex gap-2 mt-6">
          <a href="booking.html?location=${l.id}" class="btn btn-primary btn-sm flex-1">Book in ${l.city}</a>
          <a href="locations.html#${l.id}" class="btn btn-ghost btn-sm">Details</a>
        </div>`;
      DW.icons();
      if (fromUser && DW.motion()) gsap.from(detail.children, { y: 14, opacity: 0, duration: 0.45, stagger: 0.04, ease: 'power2.out' });
    };

    list.addEventListener('click', (e) => { const b = e.target.closest('[data-loc]'); if (b) select(b.dataset.loc, true); });
    svg.addEventListener('click', (e) => { const g = e.target.closest('[data-pin]'); if (g) select(g.dataset.pin, true); });
    svg.addEventListener('keydown', (e) => { const g = e.target.closest('[data-pin]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.dataset.pin, true); } });
    select('austin', false);
  }

  /* ------------------------------------------------------------------ */
  /* How it works — phone booking preview                               */
  /* ------------------------------------------------------------------ */
  function initHowItWorks() {
    const root = $('[data-how]');
    if (!root) return;
    const buttons = $$('[data-how-step]', root);
    const screens = $$('[data-phone-screen]', root);
    const progress = $('[data-phone-progress]', root);
    const count = $('[data-phone-count]', root);
    let current = 0, auto = null;

    DW.setPhoneStep = (i) => {
      if (i === current) return;
      const prev = screens[current], next = screens[i], dir = i > current ? 1 : -1;
      current = i;
      buttons.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      progress.style.width = `${((i + 1) / screens.length) * 100}%`;
      count.textContent = `Step ${i + 1} of ${screens.length}`;
      next.classList.remove('invisible');
      if (DW.motion()) {
        gsap.to(prev, { x: -30 * dir, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => prev.classList.add('invisible') });
        gsap.fromTo(next, { x: 30 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, delay: 0.15, ease: 'power3.out' });
        gsap.from(next.querySelectorAll('.space-y-2\\.5 > *, .grid > *'), { y: 12, opacity: 0, stagger: 0.03, duration: 0.35, delay: 0.25, ease: 'power2.out' });
      } else {
        prev.classList.add('invisible'); prev.style.opacity = 0; next.style.opacity = 1;
      }
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.howStep;
      clearInterval(auto); auto = null;
      if (DW.howScrollTo) DW.howScrollTo(i); else DW.setPhoneStep(i);
    }));

    // When the section is not pinned (mobile / reduced motion), gently auto-advance while visible.
    const startAuto = () => { if (DW.howPinned || DW.reducedMotion || auto) return; auto = setInterval(() => DW.setPhoneStep((current + 1) % screens.length), 3200); };
    const stopAuto = () => { clearInterval(auto); auto = null; };
    new IntersectionObserver(([en]) => (en.isIntersecting ? startAuto() : stopAuto()), { threshold: 0.35 }).observe(root);
    root.addEventListener('pointerdown', stopAuto);
  }
})();
