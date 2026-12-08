/* ==========================================================================
   DRIVEWAVE — booking engine (prototype, mock data only)
   Booking is the centerpiece of the site, so all booking logic lives here:
     • DWBooking core: rates, slot generation, plan pricing, URL hand-off
     • Quick Book bar (homepage hero): live-availability search → booking.html
     • Plan Builder (homepage pricing preview): live price → booking.html
     • (booking.html wizard is added to this module with that page)
   No real reservations or payments are made anywhere.
   ========================================================================== */
(function () {
  const DW = window.DW;
  const D = window.DW_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ------------------------------------------------------------------ */
  /* Core                                                                */
  /* ------------------------------------------------------------------ */
  const RATES = { 60: 89, 90: 129, 120: 165 };
  const TIMES = ['7:00 AM', '8:30 AM', '10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM', '7:00 PM'];
  const ADDONS = [
    { id: 'testday', name: 'Test-day car & escort', price: 149, icon: 'car-front', desc: 'Our car + instructor at your road test' },
    { id: 'theory', name: 'Online theory course', price: 49, icon: 'laptop', desc: '30-hr state-aligned classroom' },
    { id: 'mock', name: 'Extra mock road test', price: 59, icon: 'clipboard-check', desc: 'Scored run on a real test route' }
  ];

  const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayLabel = (d, i) => {
    const base = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return i === 0 ? `Today · ${base}` : i === 1 ? `Tomorrow · ${base}` : base;
  };
  const toMinutes = (t) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; return h * 60 + m; };

  /** Deterministic mock availability for a program/location/date. */
  function slotsFor(programId, locationId, dateIso) {
    const seed = hash(`${programId}|${locationId}|${dateIso}`);
    const isToday = dateIso === iso(new Date());
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes() + 90;
    return TIMES.map((t, i) => {
      const taken = ((seed >> i) & 3) === 0; // ~25% booked
      const past = isToday && toMinutes(t) < nowMin;
      return { time: t, available: !taken && !past, past };
    }).filter((s) => !s.past);
  }

  function instructorsFor(locationId) {
    const list = D.instructors.filter((p) => p.cities.includes(locationId));
    return list.length ? list : D.instructors.slice(0, 2);
  }

  // Which learners each fixed package is sold to, and which add-ons it already includes.
  const PACKAGE_RULES = {
    teen: { who: ['teen'], includes: ['theory'] },
    adult: { who: ['adult', 'intl'], includes: [] },
    roadtest: { who: ['teen', 'adult', 'intl'], includes: ['testday', 'mock'] },
    unlimited: { who: ['teen', 'adult', 'intl'], includes: ['testday'] }
  };

  /**
   * Price a plan. If the lessons/length combination matches a fixed package
   * the learner is eligible for, the (cheaper) package price is used, so the
   * builder never contradicts the Pricing page. Lines are rounded so they
   * always add up to the total.
   */
  function pricePlan({ who, length, count, addons }) {
    const rate = RATES[length];
    const list = Math.round(rate * count);
    const match = D.packages.find((p) => p.lessons === count && p.minutes === length &&
      (!PACKAGE_RULES[p.id] || PACKAGE_RULES[p.id].who.includes(who)));
    const included = (match && PACKAGE_RULES[match.id] ? PACKAGE_RULES[match.id].includes : []).concat(who === 'teen' ? ['theory'] : []);

    let pct = 0, discount = 0, lessonsCost = list;
    if (match && match.price < list) { lessonsCost = match.price; discount = list - match.price; }
    else if (!match) {
      pct = count >= 10 ? 0.18 : count >= 6 ? 0.12 : count >= 3 ? 0.08 : 0;
      discount = Math.round(list * pct);
      lessonsCost = list - discount;
    }
    const addonLines = ADDONS.filter((a) => addons.includes(a.id)).map((a) => ({ ...a, cost: included.includes(a.id) ? 0 : a.price }));
    const addonTotal = addonLines.reduce((s, a) => s + a.cost, 0);
    const promo = Math.round((lessonsCost / count) * 0.2);
    const total = lessonsCost - promo + addonTotal;
    return { rate, pct, base: list, discount, packagePrice: match ? lessonsCost : null, addonLines, included, promo, total, perLesson: Math.round(total / count), match };
  }

  function bookingUrl(params) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, Array.isArray(v) ? v.join(',') : v); });
    return `booking.html?${q.toString()}`;
  }

  window.DWBooking = { RATES, TIMES, ADDONS, slotsFor, instructorsFor, pricePlan, bookingUrl, iso, fromIso, dayLabel };

  document.addEventListener('DOMContentLoaded', () => {
    initQuickBook();
    initPlanBuilder();
    DW.icons();
  });

  /* ------------------------------------------------------------------ */
  /* Quick Book bar                                                      */
  /* ------------------------------------------------------------------ */
  function initQuickBook() {
    const form = $('[data-quickbook-form]');
    if (!form) return;
    const selProgram = $('[data-qb-program]', form);
    const selLocation = $('[data-qb-location]', form);
    const selDate = $('[data-qb-date]', form);
    const submit = $('[data-qb-submit]', form);
    const results = $('[data-qb-results]');

    selProgram.innerHTML = D.programs.map((p) => `<option value="${p.id}">${p.title}</option>`).join('');
    selLocation.innerHTML = D.locations.map((l) => `<option value="${l.id}">${l.city}, ${l.state}</option>`).join('');
    const today = new Date();
    selDate.innerHTML = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      return `<option value="${iso(d)}">${dayLabel(d, i)}</option>`;
    }).join('');
    selLocation.value = 'brooklyn';
    selDate.selectedIndex = 1;

    let chosen = null;

    const render = () => {
      const program = D.programs.find((p) => p.id === selProgram.value);
      const loc = D.locations.find((l) => l.id === selLocation.value);
      const dIso = selDate.value;
      const dLabel = fromIso(dIso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      const slots = slotsFor(program.id, loc.id, dIso);
      const open = slots.filter((s) => s.available);
      const people = instructorsFor(loc.id);
      chosen = null;

      results.innerHTML = `
        <div class="mt-3 rounded-xl bg-cloud p-4 sm:p-6">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <span class="grid place-items-center w-11 h-11 rounded-2xl ${open.length ? 'bg-mint text-mint-800' : 'bg-sunny text-navy'} shrink-0"><i data-lucide="${open.length ? 'calendar-check' : 'calendar-x'}" class="w-5 h-5"></i></span>
              <div>
                <p class="font-display font-bold text-lg leading-tight">${open.length ? `${open.length} open slots` : 'Fully booked'} in ${loc.city} · ${dLabel}</p>
                <p class="text-sm text-navy-500">${program.title} · from ${DW.money(program.from)} · free pickup in ${loc.zones.slice(0, 2).join(', ')} &amp; more</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <div class="flex -space-x-2">${people.slice(0, 3).map((p) => `<img src="${p.photo}" alt="" class="w-9 h-9 rounded-full ring-2 ring-cloud object-cover">`).join('')}</div>
              <p class="text-xs text-navy-500 leading-tight">with ${people.slice(0, 2).map((p) => `<b class="text-navy">${p.name.split(' ')[0]}</b>`).join(' or ')}<br>★ ${Math.max(...people.map((p) => p.rating)).toFixed(2)} top rating</p>
            </div>
          </div>
          ${open.length ? `
          <div class="mt-5 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2" role="radiogroup" aria-label="Available start times">
            ${slots.map((s) => s.available
              ? `<button type="button" role="radio" aria-checked="false" data-slot="${s.time}" class="rounded-2xl bg-white py-3 text-sm font-bold ring-1 ring-navy/5 hover:ring-electric hover:text-electric transition">${s.time}</button>`
              : `<button type="button" disabled class="rounded-2xl bg-white/50 py-3 text-sm font-semibold text-navy-300 line-through cursor-not-allowed" aria-label="${s.time} booked">${s.time}</button>`).join('')}
          </div>` : `
          <div class="mt-5 rounded-2xl bg-white p-4 text-sm">Every slot that day is taken. <button type="button" data-qb-nextday class="font-bold text-electric underline underline-offset-4">Check the next day</button></div>`}
          <div class="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <p class="text-sm text-navy-500 flex items-center gap-2" data-qb-hint><i data-lucide="mouse-pointer-click" class="w-4 h-4"></i>Pick a start time to continue.</p>
            <a href="${bookingUrl({ program: program.id, location: loc.id, date: dIso })}" data-qb-continue aria-disabled="true" class="btn btn-blue">Continue booking <i data-lucide="arrow-right"></i></a>
          </div>
        </div>`;
      results.classList.remove('hidden');
      DW.icons();
      if (DW.motion()) {
        gsap.from(results.firstElementChild, { height: 0, opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'height' });
        gsap.from($$('[data-slot], [disabled]', results), { y: 10, opacity: 0, stagger: 0.03, duration: 0.35, delay: 0.2, ease: 'power2.out' });
      }

      const cont = $('[data-qb-continue]', results);
      const hint = $('[data-qb-hint]', results);
      $$('[data-slot]', results).forEach((b) => b.addEventListener('click', () => {
        $$('[data-slot]', results).forEach((o) => {
          const on = o === b;
          o.setAttribute('aria-checked', String(on));
          o.classList.toggle('bg-tangerine', on); o.classList.toggle('text-white', on); o.classList.toggle('bg-white', !on);
          o.classList.toggle('hover:text-electric', !on);
        });
        chosen = b.dataset.slot;
        const who = people[hash(chosen + loc.id) % people.length];
        cont.href = bookingUrl({ program: program.id, location: loc.id, date: dIso, time: chosen, instructor: who.id });
        cont.setAttribute('aria-disabled', 'false');
        hint.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 text-mint-700"></i><span><b class="text-navy">${dLabel}, ${chosen}</b> with ${who.name}. Held for 10 min (demo).</span>`;
        DW.icons();
        if (DW.motion()) gsap.fromTo(cont, { scale: 0.94 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      }));
      const nextDay = $('[data-qb-nextday]', results);
      nextDay && nextDay.addEventListener('click', () => { if (selDate.selectedIndex < selDate.options.length - 1) { selDate.selectedIndex += 1; search(); } });
    };

    const search = () => {
      DW.buttonLoading(submit, true, 'Checking…');
      results.setAttribute('aria-busy', 'true');
      setTimeout(() => { DW.buttonLoading(submit, false); results.removeAttribute('aria-busy'); render(); }, 750);
    };

    form.addEventListener('submit', (e) => { e.preventDefault(); search(); });
    [selProgram, selLocation, selDate].forEach((s) => s.addEventListener('change', () => { if (!results.classList.contains('hidden')) search(); }));
  }

  /* ------------------------------------------------------------------ */
  /* Plan builder                                                        */
  /* ------------------------------------------------------------------ */
  function initPlanBuilder() {
    const root = $('[data-plan-builder]');
    if (!root) return;

    const WHO = {
      teen: { label: 'Teen', sub: 'Ages 15–18', icon: 'graduation-cap', note: 'Online classroom and weekly parent progress reports are included. Most teens book 6 × 90-min lessons.', defaults: { length: 90, count: 6, addons: ['theory'] } },
      adult: { label: 'Adult', sub: '18 and over', icon: 'user-check', note: 'Private, judgment-free lessons with evening and weekend slots. Most adults book 5 lessons.', defaults: { length: 90, count: 5, addons: [] } },
      intl: { label: 'International', sub: 'Licensed abroad', icon: 'globe', note: 'Multilingual instructors plus a US-rules crash course. Most newcomers book 3 lessons and a mock test.', defaults: { length: 90, count: 3, addons: ['mock'] } }
    };
    const state = { who: 'teen', length: 90, count: 6, addons: ['theory'] };
    let shownTotal = 0;

    const whoBox = $('[data-plan-who]', root);
    const lenBox = $('[data-plan-length]', root);
    const addBox = $('[data-plan-addons]', root);
    const range = $('[data-plan-range]', root);
    const countOut = $('[data-plan-count]', root);

    const optionCls = 'relative rounded-2xl sm:rounded-3xl p-3 sm:p-4 text-left ring-2 transition-all duration-300 cursor-pointer';
    whoBox.innerHTML = Object.entries(WHO).map(([k, w]) => `
      <button type="button" role="radio" data-who="${k}" class="${optionCls}">
        <span class="grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl mb-3 transition-colors" data-ico><i data-lucide="${w.icon}" class="w-5 h-5"></i></span>
        <span class="block font-bold text-sm sm:text-base leading-tight">${w.label}</span>
        <span class="block text-[0.7rem] sm:text-xs opacity-70 mt-0.5">${w.sub}</span>
      </button>`).join('');
    whoBox.setAttribute('role', 'radiogroup');

    lenBox.innerHTML = Object.entries(RATES).map(([m, r]) => `
      <button type="button" role="radio" data-len="${m}" class="${optionCls}">
        <span class="block font-display font-bold text-2xl sm:text-3xl leading-none">${m}<span class="text-sm font-sans font-semibold ml-0.5">min</span></span>
        <span class="block text-xs sm:text-sm mt-2 opacity-75">${DW.money(r)} / lesson</span>
      </button>`).join('');
    lenBox.setAttribute('role', 'radiogroup');

    addBox.innerHTML = ADDONS.map((a) => `
      <button type="button" role="checkbox" data-addon="${a.id}" class="${optionCls} flex sm:flex-col gap-3 sm:gap-0 items-start">
        <span class="grid place-items-center w-9 h-9 rounded-xl sm:mb-3 shrink-0 transition-colors" data-ico><i data-lucide="${a.icon}" class="w-[18px] h-[18px]"></i></span>
        <span class="flex-1">
          <span class="block font-bold text-sm leading-snug">${a.name}</span>
          <span class="block text-xs opacity-70 mt-0.5">${a.desc}</span>
          <span class="block text-sm font-bold mt-2" data-addon-price>+${DW.money(a.price)}</span>
        </span>
        <span class="absolute right-3 top-3 grid place-items-center w-6 h-6 rounded-full ring-2 transition-colors" data-check><i data-lucide="check" class="w-3.5 h-3.5"></i></span>
      </button>`).join('');

    const paintOption = (el, on, accent = 'electric') => {
      el.setAttribute(el.getAttribute('role') === 'checkbox' ? 'aria-checked' : 'aria-checked', String(on));
      const onCls = accent === 'navy' ? ['bg-navy', 'text-white', 'ring-navy'] : ['bg-electric-50', 'ring-electric'];
      onCls.forEach((c) => el.classList.toggle(c, on));
      ['bg-cloud', 'ring-transparent', 'hover:ring-navy/15'].forEach((c) => el.classList.toggle(c, !on));
      const ico = $('[data-ico]', el);
      if (ico) {
        ico.classList.toggle('bg-electric', on); ico.classList.toggle('text-white', on);
        ico.classList.toggle('bg-white', !on);
      }
      const chk = $('[data-check]', el);
      if (chk) {
        chk.classList.toggle('bg-electric', on); chk.classList.toggle('text-white', on); chk.classList.toggle('ring-electric', on);
        chk.classList.toggle('ring-navy/15', !on); chk.classList.toggle('text-transparent', !on);
      }
    };

    const lines = $('[data-plan-lines]', root);
    const totalEl = $('[data-plan-total]', root);

    const update = (animate = true) => {
      const forced = state.who === 'teen';
      if (forced && !state.addons.includes('theory')) state.addons.push('theory');
      const q = pricePlan(state);

      $$('[data-who]', whoBox).forEach((b) => paintOption(b, b.dataset.who === state.who, 'navy'));
      $$('[data-len]', lenBox).forEach((b) => paintOption(b, +b.dataset.len === state.length));
      $$('[data-addon]', addBox).forEach((b) => {
        const on = state.addons.includes(b.dataset.addon);
        paintOption(b, on);
        const included = forced && b.dataset.addon === 'theory';
        const inPackage = !included && q.included.includes(b.dataset.addon);
        $('[data-addon-price]', b).textContent = included ? 'Included for teens' : inPackage ? `Included in ${q.match.name}` : `+${DW.money(ADDONS.find((a) => a.id === b.dataset.addon).price)}`;
        b.setAttribute('aria-disabled', String(included));
        b.classList.toggle('cursor-not-allowed', included);
      });
      $('[data-plan-who-note]', root).innerHTML = `<i data-lucide="${state.who === 'teen' ? 'heart-handshake' : 'info'}" class="w-4 h-4 mt-0.5 text-tangerine shrink-0"></i><span>${WHO[state.who].note}</span>`;

      range.value = state.count;
      range.style.setProperty('--fill', `${((state.count - 1) / 11) * 100}%`);
      countOut.textContent = state.count;

      $('[data-plan-title]', root).textContent = `${state.count} × ${state.length}-min lesson${state.count > 1 ? 's' : ''}`;
      $('[data-plan-match]', root).textContent = q.match ? `Matches ${q.match.name}` : 'Custom plan';
      lines.innerHTML = [
        [`${state.count} × ${DW.money(q.rate)} lessons`, DW.money(q.base), ''],
        q.pct ? [`Volume savings (${Math.round(q.pct * 100)}%)`, `−${DW.money(q.discount)}`, 'text-mint'] : null,
        q.match && q.discount ? [`Package deal · ${q.match.name}`, `−${DW.money(q.discount)}`, 'text-mint'] : null,
        ...q.addonLines.map((a) => [a.name, a.cost ? `+${DW.money(a.cost)}` : 'Included', '']),
        ['Door-to-door pickup', 'Free', 'text-mint'],
        [`First lesson 20% off · <span class="font-mono">ROAD20</span>`, `−${DW.money(q.promo)}`, 'text-sunny']
      ].filter(Boolean).map(([k, v, c]) => `<div class="flex justify-between gap-4"><dt class="text-navy-300">${k}</dt><dd class="font-semibold whitespace-nowrap ${c}">${v}</dd></div>`).join('');

      $('[data-plan-per]', root).textContent = DW.money(q.perLesson);
      const mini = $('[data-plan-mini]', root);
      if (mini) mini.innerHTML = `<span class="text-navy-500">Live estimate</span><b class="font-display text-lg">${DW.money(q.total)}</b><span class="text-navy-400">· ${DW.money(q.perLesson)}/lesson</span>`;
      if (DW.motion() && animate) {
        const o = { v: shownTotal };
        gsap.to(o, { v: q.total, duration: 0.6, ease: 'power3.out', onUpdate: () => (totalEl.textContent = Math.round(o.v).toLocaleString('en-US')) });
      } else totalEl.textContent = q.total.toLocaleString('en-US');
      shownTotal = q.total;

      $('[data-plan-cta]', root).href = bookingUrl({
        plan: q.match ? q.match.id : 'custom', who: state.who, length: state.length, lessons: state.count, addons: state.addons, promo: 'ROAD20'
      });
      DW.icons();
    };

    whoBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-who]'); if (!b || b.dataset.who === state.who) return;
      state.who = b.dataset.who;
      const d = WHO[state.who].defaults;
      Object.assign(state, { length: d.length, count: d.count, addons: [...d.addons] });
      update();
    });
    lenBox.addEventListener('click', (e) => { const b = e.target.closest('[data-len]'); if (b) { state.length = +b.dataset.len; update(); } });
    addBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-addon]'); if (!b) return;
      const id = b.dataset.addon;
      if (state.who === 'teen' && id === 'theory') { DW.toast({ title: 'Already included', message: 'The online classroom comes with every teen plan.', type: 'info' }); return; }
      state.addons = state.addons.includes(id) ? state.addons.filter((x) => x !== id) : [...state.addons, id];
      update();
    });
    range.addEventListener('input', () => { state.count = +range.value; update(); });
    $$('[data-plan-step]', root).forEach((b) => b.addEventListener('click', () => {
      state.count = Math.min(12, Math.max(1, state.count + +b.dataset.planStep)); update();
    }));

    update(false);
  }
})();
