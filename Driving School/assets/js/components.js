/* ==========================================================================
   DRIVEWAVE — shared components
   Renders the announcement bar, header, mobile drawer, footer, login modal,
   toast stack, scroll progress, back-to-top and the mobile booking bar into
   every page, and exposes window.DW.toast / window.DW.modal.

   Usage in a page:
     <div data-component="header"></div>  ... content ...  <div data-component="footer"></div>
   ========================================================================== */
(function () {
  const D = window.DW_DATA || { programs: [] };
  const page = document.body.dataset.page || '';
  const DW = (window.DW = window.DW || {});

  /* ---------- Safe storage (private mode / blocked storage) ---------- */
  DW.store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ---------- Logo ---------- */
  DW.logo = (dark = false) => `
    <a href="index.html" class="group flex items-center gap-2.5 shrink-0" aria-label="DRIVEWAVE Driving Academy, home">
      <span class="relative grid place-items-center w-9 h-9 rounded-lg bg-tangerine">
        <svg viewBox="0 0 40 40" class="w-6 h-6" fill="none" aria-hidden="true">
          <path d="M14 6 8 34M26 6l6 28" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M20 9v4M20 19v4M20 29v3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="leading-none">
        <span class="dw-logo-word block font-display font-extrabold text-[1.2rem] tracking-[-0.02em] ${dark ? 'text-white' : 'text-navy'}">DRIVEWAVE</span>
        <span class="dw-logo-sub block text-[0.68rem] font-semibold tracking-[0.12em] uppercase ${dark ? 'text-navy-300' : 'text-navy-500'} mt-1">Driving Academy</span>
      </span>
    </a>`;

  const isActive = (p) => (Array.isArray(p) ? p.includes(page) : page === p);
  const navLinkCls = (p) =>
    `relative px-3.5 py-2 rounded-lg text-[0.95rem] font-semibold transition-colors ${
      isActive(p) ? 'text-tangerine-600' : 'text-navy hover:bg-navy-50'
    }`;

  const tint = {
    electric: 'bg-electric-50 text-electric', tangerine: 'bg-tangerine-50 text-tangerine-600',
    mint: 'bg-mint-100 text-mint-800', navy: 'bg-navy-50 text-navy', sunny: 'bg-sunny-100 text-sunny-700',
    lavender: 'bg-lavender text-lavender-700'
  };
  DW.tint = tint;

  /* ---------- Announcement + header ---------- */
  function headerHTML() {
    const programLinks = D.programs.map((p) => `
      <a href="program-details.html?id=${p.id}" class="group/item flex items-start gap-3 rounded-2xl p-3 hover:bg-cloud transition-colors">
        <span class="grid place-items-center w-10 h-10 rounded-xl ${tint[p.color]} shrink-0 transition-transform group-hover/item:scale-110"><i data-lucide="${p.icon}" class="w-5 h-5"></i></span>
        <span>
          <span class="block text-[0.92rem] font-bold text-navy">${p.title}</span>
          <span class="block text-xs text-navy-400 mt-0.5">${p.duration}</span>
        </span>
      </a>`).join('');

    const overlay = document.body.dataset.header === 'overlay';
    const announcementHidden = overlay || DW.store.get('dw-announce-closed') === '1';

    return `
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn btn-dark btn-sm">Skip to content</a>
    <div id="dw-progress" class="fixed top-0 inset-x-0 h-[3px] z-[90] bg-tangerine" aria-hidden="true"></div>

    ${announcementHidden ? '' : `
    <div id="dw-announce" class="relative bg-navy text-white overflow-hidden">
      <div class="relative max-w-site mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-center gap-3 text-[0.82rem] sm:text-sm">
                <p class="text-center"><span class="font-semibold">20% off your first lesson</span><span class="text-navy-300"> through Nov 30 with code</span> <span class="font-mono font-bold text-sunny">ROAD20</span></p>
        <a href="booking.html?promo=ROAD20" class="hidden md:inline-flex items-center gap-1 font-bold text-sunny hover:text-white transition-colors">Claim offer <i data-lucide="arrow-right" class="w-4 h-4"></i></a>
        <button type="button" data-announce-close class="absolute right-2 sm:right-4 p-1.5 rounded-full text-navy-300 hover:text-white hover:bg-white/10" aria-label="Dismiss announcement"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
    </div>`}

    <header id="dw-header" class="${overlay ? 'is-overlay' : 'sticky'} top-0 z-50 bg-cloud/90 backdrop-blur-xl">
      <nav class="max-w-site mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4" aria-label="Primary">
        ${DW.logo()}

        <ul class="hidden lg:flex items-center gap-1">
          <li class="relative" data-dropdown>
            <button type="button" class="${navLinkCls(['programs', 'program-details'])} inline-flex items-center gap-1" data-dropdown-trigger aria-expanded="false" aria-haspopup="true">
              Programs <i data-lucide="chevron-down" class="w-4 h-4 transition-transform duration-300" data-chevron></i>
            </button>
            <div data-dropdown-panel class="invisible opacity-0 translate-y-2 pointer-events-none absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[min(860px,92vw)] transition-all duration-300">
              <div class="rounded-4xl bg-white shadow-lift ring-1 ring-navy/5 p-3 grid grid-cols-[1fr_1fr_240px] gap-1">
                <div class="col-span-2 grid grid-cols-2 gap-1 p-1">${programLinks}</div>
                <div class="relative overflow-hidden rounded-3xl bg-navy p-5 text-white flex flex-col">
                  <span class="relative font-mono text-eyebrow uppercase opacity-90">Not sure where to start?</span>
                  <p class="relative font-display font-bold text-2xl leading-tight mt-3">Get matched with the right program in 60 seconds.</p>
                  <a href="booking.html" class="relative mt-auto btn btn-light btn-sm self-start">Start booking <i data-lucide="arrow-right"></i></a>
                  <a href="programs.html" class="relative mt-3 text-sm font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white">View all programs</a>
                </div>
              </div>
            </div>
          </li>
          <li><a href="pricing.html" class="${navLinkCls('pricing')}">Pricing</a></li>
          <li><a href="instructors.html" class="${navLinkCls('instructors')}">Instructors</a></li>
          <li><a href="locations.html" class="${navLinkCls('locations')}">Locations</a></li>
          <li class="relative" data-dropdown>
            <button type="button" class="${navLinkCls(['about', 'blog', 'blog-details', 'contact', 'design-system'])} inline-flex items-center gap-1" data-dropdown-trigger aria-expanded="false" aria-haspopup="true">
              Company <i data-lucide="chevron-down" class="w-4 h-4 transition-transform duration-300" data-chevron></i>
            </button>
            <div data-dropdown-panel class="invisible opacity-0 translate-y-2 pointer-events-none absolute right-0 top-full pt-3 w-72 transition-all duration-300">
              <div class="rounded-3xl bg-white shadow-lift ring-1 ring-navy/5 p-2">
                ${[
                  ['about.html', 'info', 'About DRIVEWAVE', 'Our story & safety philosophy', 'lavender'],
                  ['blog.html', 'book-open', 'Blog & Resources', 'Tips, guides, road-test prep', 'mint'],
                  ['contact.html', 'message-circle', 'Contact us', 'Talk to a real human', 'tangerine'],
                  ['design-system.html', 'palette', 'Design system', 'Tokens & components', 'electric']
                ].map(([href, icon, t, s, c]) => `
                  <a href="${href}" class="flex items-center gap-3 rounded-2xl p-3 hover:bg-cloud transition-colors">
                    <span class="grid place-items-center w-9 h-9 rounded-xl ${tint[c]}"><i data-lucide="${icon}" class="w-[18px] h-[18px]"></i></span>
                    <span><span class="block text-sm font-bold text-navy">${t}</span><span class="block text-xs text-navy-400">${s}</span></span>
                  </a>`).join('')}
              </div>
            </div>
          </li>
        </ul>

        <div class="flex items-center gap-2">
          <a href="tel:+18005550199" class="hidden xl:inline-flex items-center gap-2 text-sm font-semibold text-navy px-3 py-2 rounded-full hover:bg-navy-50"><i data-lucide="phone" class="w-4 h-4 text-electric"></i>(800) 555-0199</a>
          <button type="button" data-modal-open="login" class="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-navy px-3.5 py-2 rounded-full hover:bg-navy-50"><i data-lucide="log-in" class="w-4 h-4"></i>Log in</button>
          <a href="booking.html" class="btn btn-primary btn-sm hidden sm:inline-flex ${page === 'booking' ? 'ring-4 ring-tangerine/20' : ''}">Book a Lesson <i data-lucide="arrow-right"></i></a>
          <button type="button" data-drawer-open class="lg:hidden grid place-items-center w-11 h-11 rounded-lg bg-navy text-white" aria-label="Open menu" aria-controls="dw-drawer" aria-expanded="false"><i data-lucide="menu" class="w-5 h-5"></i></button>
        </div>
      </nav>
    </header>

    <!-- Mobile drawer -->
    <div id="dw-drawer" class="fixed inset-0 z-[80] invisible" aria-hidden="true">
      <div data-drawer-backdrop class="absolute inset-0 bg-navy/50 backdrop-blur-sm opacity-0 transition-opacity duration-300"></div>
      <aside data-drawer-panel class="absolute right-0 top-0 h-full w-full max-w-[420px] bg-cloud translate-x-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] flex flex-col" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="flex items-center justify-between px-5 h-[74px] border-b border-navy/5">
          ${DW.logo()}
          <button type="button" data-drawer-close class="grid place-items-center w-11 h-11 rounded-full bg-white shadow-soft" aria-label="Close menu"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <div class="flex-1 overflow-y-auto px-5 py-6">
          <details class="group rounded-3xl bg-white shadow-card mb-3" ${['programs', 'program-details'].includes(page) ? 'open' : ''}>
            <summary class="list-none flex items-center justify-between px-5 py-4 font-display font-bold text-xl cursor-pointer">Programs <i data-lucide="chevron-down" class="w-5 h-5 transition-transform group-open:rotate-180"></i></summary>
            <div class="px-2 pb-3 grid gap-0.5">
              ${D.programs.map((p) => `<a href="program-details.html?id=${p.id}" class="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-cloud"><span class="grid place-items-center w-8 h-8 rounded-lg ${tint[p.color]}"><i data-lucide="${p.icon}" class="w-4 h-4"></i></span><span class="text-sm font-semibold">${p.title}</span></a>`).join('')}
              <a href="programs.html" class="mx-3 mt-2 text-sm font-bold text-electric inline-flex items-center gap-1">All programs <i data-lucide="arrow-right" class="w-4 h-4"></i></a>
            </div>
          </details>
          ${[
            ['pricing.html', 'Pricing & Packages', 'pricing'], ['instructors.html', 'Instructors', 'instructors'],
            ['locations.html', 'Locations', 'locations'], ['about.html', 'About us', 'about'],
            ['blog.html', 'Blog & Resources', 'blog'], ['contact.html', 'Contact', 'contact']
          ].map(([h, t, p]) => `<a href="${h}" class="flex items-center justify-between rounded-3xl px-5 py-4 mb-2 font-display font-bold text-xl ${isActive(p) ? 'bg-electric text-white' : 'bg-white shadow-card text-navy'}">${t}<i data-lucide="arrow-up-right" class="w-5 h-5 opacity-60"></i></a>`).join('')}
          <div class="mt-6 rounded-3xl bg-sunny p-5">
            <p class="font-mono text-eyebrow uppercase text-navy/70">Fall Fast-Track</p>
            <p class="font-display font-bold text-2xl mt-2 leading-tight">20% off your first lesson.</p>
            <p class="text-sm text-navy/70 mt-1">Use code <b class="font-mono">ROAD20</b> at checkout.</p>
          </div>
        </div>
        <div class="p-5 border-t border-navy/5 grid grid-cols-2 gap-3 bg-white">
          <button type="button" data-modal-open="login" class="btn btn-ghost">Log in</button>
          <a href="booking.html" class="btn btn-primary">Book now</a>
        </div>
      </aside>
    </div>`;
  }

  /* ---------- Footer (compact: one link row + one bottom bar) ---------- */
  function footerHTML() {
    const col = (title, links) => `
      <div>
        <h3 class="text-sm font-semibold text-white mb-4">${title}</h3>
        <ul class="space-y-2.5">${links.map(([h, t]) => `<li><a href="${h}" class="text-[0.95rem] text-navy-300 hover:text-white transition-colors">${t}</a></li>`).join('')}</ul>
      </div>`;
    const socials = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn']];
    const year = new Date().getFullYear();
    return `
    <footer class="relative bg-navy-950 text-white" aria-labelledby="footer-heading">
      <h2 id="footer-heading" class="sr-only">Footer</h2>
      <div class="max-w-site mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.6fr] gap-x-8 gap-y-10">
          <div class="col-span-2 md:col-span-3 lg:col-span-1">
            ${DW.logo(true)}
            <p class="text-navy-300 mt-4 max-w-xs leading-relaxed text-[0.95rem]">Certified instructors and dual-control cars in 7 US cities, since 2014.</p>
            <p class="mt-4 text-[0.95rem]"><a href="tel:+18005550199" class="font-semibold hover:text-sunny">(800) 555-0199</a><span class="text-navy-400"> · 7 days, 6am–9pm</span></p>
          </div>
          ${col('Programs', D.programs.slice(0, 5).map((p) => [`program-details.html?id=${p.id}`, p.short]))}
          ${col('Company', [['about.html', 'About us'], ['instructors.html', 'Instructors'], ['locations.html', 'Locations'], ['blog.html', 'Blog'], ['contact.html', 'Contact']])}
          ${col('Get started', [['booking.html', 'Book a lesson'], ['pricing.html', 'Pricing'], ['programs.html', 'All programs'], ['contact.html#faq', 'Help center'], ['design-system.html', 'Design system']])}
          <div class="col-span-2 md:col-span-3 lg:col-span-1">
            <h3 class="text-sm font-semibold text-white mb-4">Weekly road-test tips</h3>
            <form data-newsletter novalidate>
              <label for="nl-email" class="sr-only">Email address</label>
              <div class="flex gap-2 rounded-[10px] bg-white/[0.06] ring-1 ring-white/15 p-1.5 focus-within:ring-sunny transition">
                <input id="nl-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" class="min-w-0 flex-1 bg-transparent px-3 text-white placeholder:text-navy-400 focus:outline-none">
                <button type="submit" class="btn btn-primary btn-sm">Subscribe</button>
              </div>
              <p data-newsletter-msg class="text-sm text-navy-400 mt-2.5" aria-live="polite">One email a week. Unsubscribe anytime.</p>
            </form>
          </div>
        </div>

        <div class="mt-12 pt-6 border-t border-white/10 flex flex-col-reverse md:flex-row md:items-center justify-between gap-4">
          <p class="text-sm text-navy-400">© ${year} DRIVEWAVE Driving Academy, a fictional brand. Prices, reviews and bookings on this prototype are sample data.</p>
          <div class="flex items-center gap-1.5">
            ${socials.map(([i, n]) => `<button type="button" data-toast-msg="Social profiles are placeholders in this prototype." data-toast-title="${n}" class="grid place-items-center w-9 h-9 rounded-lg text-navy-300 hover:bg-white/10 hover:text-white transition-colors" aria-label="DRIVEWAVE on ${n}"><i data-lucide="${i}" class="w-[18px] h-[18px]"></i></button>`).join('')}
          </div>
        </div>
      </div>
    </footer>`;
  }

  /* ---------- Global overlays: login modal, toasts, back-to-top, mobile CTA ---------- */
  function overlaysHTML() {
    return `
    <div id="dw-toasts" class="fixed z-[120] bottom-24 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-[380px] flex flex-col gap-3 pointer-events-none" aria-live="polite" aria-atomic="false"></div>

    <div data-modal="login" class="fixed inset-0 z-[110] hidden items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <div data-modal-backdrop class="absolute inset-0 bg-navy/60 backdrop-blur-sm"></div>
      <div data-modal-card class="relative w-full sm:max-w-md bg-white rounded-t-4xl sm:rounded-4xl shadow-lift overflow-hidden">
        <div class="relative bg-navy text-white px-7 pt-7 pb-16 overflow-hidden">
          <button type="button" data-modal-close class="absolute right-4 top-4 z-10 grid place-items-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/25" aria-label="Close"><i data-lucide="x" class="w-5 h-5"></i></button>
          <p class="relative font-mono text-eyebrow uppercase opacity-80">Student & parent portal</p>
          <h2 id="login-title" class="relative font-display font-bold text-3xl mt-2">Welcome back.</h2>
        </div>
        <form data-login-form class="relative -mt-9 mx-4 mb-4 rounded-3xl bg-white p-5 sm:p-6 shadow-card space-y-4" novalidate>
          <div>
            <label for="login-email" class="text-sm font-bold">Email</label>
            <input id="login-email" type="email" required autocomplete="email" class="field mt-1.5" placeholder="you@example.com">
            <p class="text-xs text-red-600 mt-1.5 hidden" data-error>Enter a valid email address.</p>
          </div>
          <div>
            <div class="flex justify-between"><label for="login-pass" class="text-sm font-bold">Password</label><button type="button" data-toast-title="Password reset" data-toast-msg="Reset links are simulated in this prototype." class="text-xs font-semibold text-electric">Forgot?</button></div>
            <input id="login-pass" type="password" required minlength="6" autocomplete="current-password" class="field mt-1.5" placeholder="At least 6 characters">
            <p class="text-xs text-red-600 mt-1.5 hidden" data-error>Password must be at least 6 characters.</p>
          </div>
          <button type="submit" class="btn btn-blue w-full">Log in <i data-lucide="arrow-right"></i></button>
          <p class="text-xs text-center text-navy-400">Demo only: any valid email and 6+ character password works.</p>
        </form>
        <p class="text-sm text-center pb-6">New here? <a href="booking.html" class="font-bold text-tangerine-600 hover:underline">Book your first lesson</a></p>
      </div>
    </div>

    <button type="button" id="dw-top" class="fixed z-40 right-4 sm:right-6 bottom-24 lg:bottom-6 grid place-items-center w-12 h-12 rounded-full bg-navy text-white shadow-lift opacity-0 translate-y-4 pointer-events-none transition-all duration-300 hover:bg-electric" aria-label="Back to top"><i data-lucide="arrow-up" class="w-5 h-5"></i></button>

    ${page === 'booking' ? '' : `
    <div id="dw-mobile-cta" class="lg:hidden fixed z-40 bottom-0 inset-x-0 p-3 translate-y-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]">
      <div class="flex items-center gap-3 rounded-3xl bg-navy text-white p-2 pl-5 shadow-lift">
        <div class="flex-1 min-w-0">
          <p class="text-[0.7rem] font-mono uppercase tracking-wider text-sunny">First lesson 20% off</p>
          <p class="text-sm font-semibold truncate">Lessons from $89 · 7 days a week</p>
        </div>
        <a href="booking.html" class="btn btn-primary btn-sm">Book now</a>
      </div>
    </div>`}`;
  }

  /* ---------- Mount ---------- */
  function mount(selector, html) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.insertAdjacentHTML('beforebegin', html);
    el.remove();
  }

  // Header mounts immediately (script is placed right after the placeholder) to avoid a flash.
  mount('[data-component="header"]', headerHTML());

  function mountRest() {
    mount('[data-component="footer"]', footerHTML());
    document.body.insertAdjacentHTML('beforeend', overlaysHTML());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountRest);
  else mountRest();

  /* ---------- Toasts ---------- */
  const toastStyles = {
    success: ['bg-mint-100 text-mint-800', 'check-circle-2'],
    info: ['bg-electric-50 text-electric', 'info'],
    warning: ['bg-sunny-100 text-sunny-700', 'triangle-alert'],
    error: ['bg-red-50 text-red-600', 'circle-alert']
  };
  DW.toast = function ({ title = 'Done', message = '', type = 'success', timeout = 4200 } = {}) {
    const stack = document.getElementById('dw-toasts');
    if (!stack) return;
    const [cls, icon] = toastStyles[type] || toastStyles.info;
    const t = document.createElement('div');
    t.className = 'pointer-events-auto flex items-start gap-3 rounded-3xl bg-white p-4 pr-3 shadow-lift ring-1 ring-navy/5';
    t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    t.innerHTML = `
      <span class="grid place-items-center w-10 h-10 rounded-2xl ${cls} shrink-0"><i data-lucide="${icon}" class="w-5 h-5"></i></span>
      <div class="flex-1 pt-0.5"><p class="font-bold text-navy text-[0.95rem]">${title}</p>${message ? `<p class="text-sm text-navy-500 mt-0.5">${message}</p>` : ''}</div>
      <button type="button" class="p-1.5 rounded-full text-navy-400 hover:bg-navy-50" aria-label="Dismiss notification"><i data-lucide="x" class="w-4 h-4"></i></button>`;
    stack.appendChild(t);
    if (window.lucide) lucide.createIcons();
    const close = () => {
      if (!t.isConnected) return;
      if (window.gsap && !DW.reducedMotion) gsap.to(t, { x: 40, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => t.remove() });
      else t.remove();
    };
    t.querySelector('button').addEventListener('click', close);
    if (window.gsap && !DW.reducedMotion) gsap.from(t, { y: 24, opacity: 0, scale: 0.96, duration: 0.5, ease: 'back.out(1.6)' });
    setTimeout(close, timeout);
  };

  /* ---------- Modals ---------- */
  let lastFocus = null;
  DW.modal = {
    open(name) {
      const m = document.querySelector(`[data-modal="${name}"]`);
      if (!m) return;
      lastFocus = document.activeElement;
      DW.closeDrawer && DW.closeDrawer();
      m.classList.remove('hidden'); m.classList.add('flex');
      document.documentElement.classList.add('overflow-hidden');
      const card = m.querySelector('[data-modal-card]');
      if (window.gsap && !DW.reducedMotion) {
        gsap.fromTo(m.querySelector('[data-modal-backdrop]'), { opacity: 0 }, { opacity: 1, duration: 0.3 });
        gsap.fromTo(card, { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
      }
      setTimeout(() => (m.querySelector('input, button:not([data-modal-close])') || card).focus(), 60);
    },
    close(m) {
      if (!m) return;
      const done = () => { m.classList.add('hidden'); m.classList.remove('flex'); document.documentElement.classList.remove('overflow-hidden'); lastFocus && lastFocus.focus(); };
      if (window.gsap && !DW.reducedMotion) gsap.to(m.querySelector('[data-modal-card]'), { y: 30, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: done });
      else done();
    }
  };
})();
