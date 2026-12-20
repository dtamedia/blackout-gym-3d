/* ==========================================================================
   Startseite – Sections: Preise-Umschalter, Studio, Muskel-Wähler, Trainingspläne
   (Hero + Lade-Animation steht in hero.js)
   ========================================================================== */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const press = (btns, on) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
  const IMG = (n) => `/assets/img/${n}.webp`;

  /* ---- Preise: Einzelkarten 1× | 10er (der 10er-Preis ist ein Platzhalter) ---- */
  const ticket = $('[data-ticket]');
  if (ticket) {
    const btns = $$('[data-ticket-set]', ticket);
    const TICKET = { 1: ['Tageskarte', '15 €'], 10: ['10er-Karte', '120 €'] };
    btns.forEach((b) => b.addEventListener('click', () => {
      const [t, p] = TICKET[b.dataset.ticketSet];
      $('[data-ticket-title]', ticket).textContent = t;
      $('[data-ticket-price]', ticket).textContent = p;
      press(btns, b);
    }));
  }

  /* ---- Studio: Stockwerk (nur Zustand, es gibt erst ein Bild) + Vollbild ---- */
  const tour = $('[data-tour]');
  if (tour) {
    const floors = $$('[data-floor]', tour);
    floors.forEach((b) => b.addEventListener('click', () => press(floors, b)));
    const fs = $('[data-fullscreen]', tour);
    fs.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (tour.requestFullscreen) tour.requestFullscreen().catch(() => {});
    });
    if (!tour.requestFullscreen) fs.hidden = true;
  }

  /* ---- Muskel-Wähler ---- */
  const root = $('[data-muscles]');
  if (root) {
    const MUSCLES = {
      quadrizeps: 'Quadrizeps', brust: 'Brust', schulter: 'Schulter', bizeps: 'Bizeps', bauch: 'Bauch', waden: 'Waden',
      trizeps: 'Trizeps', latissimus: 'Latissimus', gesaess: 'Gesäß', beinbeuger: 'Beinbeuger',
    };
    /* Punkte in Panel-Pixeln (520 × 680), Mittelpunkte aus Figma 88:23 / 95:24 */
    const POINTS = {
      front: [
        ['quadrizeps', 220.8, 366.6], ['quadrizeps', 299.7, 366], ['schulter', 197.2, 175], ['schulter', 324.6, 174.6],
        ['bauch', 261.6, 248.1], ['bizeps', 195.7, 209.8], ['bizeps', 329.1, 208.5], ['waden', 213, 455], ['waden', 306, 455],
        ['brust', 233, 191.7], ['brust', 288.1, 192.3],
      ],
      back: [
        ['schulter', 189.5, 172.6], ['schulter', 328.7, 173.9], ['trizeps', 193.5, 212], ['trizeps', 324.2, 211.7],
        ['latissimus', 228.5, 241.2], ['latissimus', 287.8, 242.1], ['gesaess', 230.2, 308.4], ['gesaess', 285.7, 305.7],
        ['beinbeuger', 223.2, 382], ['beinbeuger', 294.9, 384.3], ['waden', 206.4, 481.3], ['waden', 308.9, 482],
      ],
    };
    /* Geräte je Muskel: nur der Beinstrecker ist echt, Namen/Bilder der übrigen sind Platzhalter (Geräte-Seite 114:36) */
    const LOGO = { gym80: ['logo-gym80.webp', 'gym80', 53, 24], panatta: ['logo-panatta.webp', 'Panatta', 79, 20], gymleco: ['logo-gymleco.webp', 'Gymleco', 76, 20], eleiko: ['logo-eleiko.svg', 'Eleiko', 71, 13] };
    const DEVICES = {
      quadrizeps: [
        { n: 'Beinstrecker', img: 'karte-beinstrecker', alt: 'Beinstrecker mit Figur', brand: 'gym80', href: '/geraete/beinstrecker/' },
        { n: 'Beinpresse', brand: 'panatta' }, { n: 'Hackenschmidt', brand: 'gymleco' }, { n: 'Kniebeugeständer', brand: 'eleiko' },
      ],
      beinbeuger: [{ n: 'Beinbeuger', img: 'geraet-beinbeuger' }],
      gesaess: [{ n: 'Hip Thrust', img: 'geraet-gesaess' }],
      waden: [{ n: 'Wadenmaschine', img: 'geraet-waden' }],
      brust: [{ n: 'Brustpresse', img: 'geraet-brust' }, { n: 'Butterfly', img: 'geraet-brust-2' }],
      latissimus: [{ n: 'Latzug', img: 'geraet-latissimus' }],
      schulter: [{ n: 'Schulterpresse', img: 'geraet-schulter' }],
      bizeps: [{ n: 'Bizepsmaschine', img: 'geraet-bizeps' }],
      trizeps: [{ n: 'Trizepsmaschine', img: 'geraet-trizeps' }],
      bauch: [{ n: 'Bauchmaschine', img: 'geraet-bauch' }],
    };

    const figs = Object.fromEntries($$('[data-fig]', root).map((i) => [i.dataset.fig, i]));
    const dots = { front: $('[data-dots="front"]', root), back: $('[data-dots="back"]', root) };
    const viewBtns = $$('[data-view]', root);
    const cardsEl = $('[data-cards]', root);
    let view = 'front', muscle = 'quadrizeps';

    for (const v of ['front', 'back']) {
      dots[v].innerHTML = POINTS[v].map(([k, x, y]) =>
        `<button type="button" class="pt" data-m="${k}" aria-pressed="false" aria-label="${esc(MUSCLES[k])}" style="left:${(x / 5.2).toFixed(3)}%;top:${(y / 6.8).toFixed(3)}%"></button>`).join('');
    }

    function renderCards() {
      const list = DEVICES[muscle] || [];
      cardsEl.dataset.count = list.length;
      cardsEl.innerHTML = list.map((d) => {
        const L = d.brand && LOGO[d.brand];
        const logo = L ? `<img class="l-${d.brand}" src="/assets/img/${L[0]}" alt="${L[1]}" width="${L[2]}" height="${L[3]}">` : '';
        const pic = d.img ? `<img src="${IMG(d.img)}" alt="${esc(d.alt || '')}" width="708" height="422" loading="lazy">` : '';
        return `<a class="dcard" href="${d.href || '/geraete/'}"><div class="dcard__img">${pic}</div><div class="dcard__text"><span class="titel">${esc(d.n)}</span>${logo}</div></a>`;
      }).join('');
    }

    function update(rerender = true) {
      const name = MUSCLES[muscle];
      // Rot hervorgehoben sind nur die Aufnahmen für Quadrizeps (vorne) und Beinbeuger (hinten); sonst die graue Figur
      const fig = view === 'front' ? (muscle === 'quadrizeps' ? 'front-quadrizeps' : 'front') : (muscle === 'beinbeuger' ? 'back-beinbeuger' : 'back');
      for (const [k, el] of Object.entries(figs)) el.hidden = k !== fig;
      dots.front.hidden = view !== 'front'; dots.back.hidden = view !== 'back';
      $$('.pt', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === muscle)));
      press(viewBtns, viewBtns.find((b) => b.dataset.view === view));
      $('[data-chip]', root).textContent = name;
      $('[data-sel-title]', root).textContent = `Geräte für ${name}`;
      $('[data-sel-all-text]', root).textContent = `Alle Geräte für ${name}`;
      if (rerender) renderCards();
    }

    root.addEventListener('click', (e) => {
      const pt = e.target.closest('.pt');
      if (pt) { if (pt.dataset.m !== muscle) { muscle = pt.dataset.m; update(); } return; }
      const vb = e.target.closest('[data-view]');
      if (vb && vb.dataset.view !== view) {
        view = vb.dataset.view;
        if (!POINTS[view].some((p) => p[0] === muscle)) muscle = view === 'front' ? 'quadrizeps' : 'beinbeuger';
        update();
      }
    });
    update(false);   // Ausgangszustand steht schon im HTML (Quadrizeps, vorne)
  }

  /* ---- Trainingspläne (Übungen, Sätze und Bilder sind Platzhalter, Trainer fragen) ---- */
  const plans = $('[data-plans]');
  if (plans) {
    const R = (n, m, s, img) => ({ n, m, s, img });
    const BRUST = R('Brustpresse', 'Brust', '4 × 10', 'geraet-brust'), SCHULTER = R('Schulterpresse', 'Schulter', '3 × 12', 'geraet-schulter');
    const BFLY = R('Butterfly', 'Brust', '3 × 12', 'geraet-brust-2'), TRIZ = R('Trizepsmaschine', 'Trizeps', '3 × 12', 'geraet-trizeps');
    const LAT = R('Latzug', 'Latissimus', '4 × 10', 'geraet-latissimus'), BIZ = R('Bizepsmaschine', 'Bizeps', '3 × 12', 'geraet-bizeps');
    const LEGS = [
      R('Beinstrecker', 'Quadrizeps', '3 × 12', 'plan-beinstrecker'), R('Beinpresse', 'Quadrizeps, Gesäß', '4 × 10', 'plan-beinpresse'),
      R('Hackenschmidt', 'Quadrizeps, Gesäß', '3 × 10', 'plan-hackenschmidt'), R('Beinbeuger', 'Beinbeuger', '3 × 12', 'plan-beinbeuger'),
      R('Wadenheben', 'Waden', '4 × 15', 'plan-wadenheben'),
    ];
    const SPLITS = {
      ppl: { days: [['push', 'Push'], ['pull', 'Pull'], ['legs', 'Legs']], def: 'legs', rows: { push: [BRUST, SCHULTER, BFLY, TRIZ], pull: [LAT, BIZ], legs: LEGS } },
      ul: { days: [['upper', 'Upper'], ['lower', 'Lower']], def: 'lower', rows: { upper: [BRUST, LAT, SCHULTER, BIZ, TRIZ], lower: LEGS } },
      fb: { days: null, rows: { all: [LEGS[1], BRUST, LAT, SCHULTER, R('Bauchmaschine', 'Bauch', '3 × 15', 'geraet-bauch')] } },
    };
    const splitBtns = $$('[data-split-set]', plans), dayEl = $('[data-day]', plans), rowsEl = $('[data-rows]');
    let split = 'ppl', day = 'legs';

    function draw() {
      const S = SPLITS[split];
      dayEl.hidden = !S.days;
      dayEl.innerHTML = S.days ? S.days.map(([k, t]) => `<button type="button" data-day-set="${k}" aria-pressed="${k === day}">${t}</button>`).join('') : '';
      const list = S.rows[S.days ? day : 'all'];
      rowsEl.innerHTML = list.map((r, i) => `<div class="row"><span class="row__nr kleintext">${String(i + 1).padStart(2, '0')}</span>` +
        `<span class="row__img"><img src="${IMG(r.img)}" alt="" width="168" height="112" loading="lazy"></span>` +
        `<span class="row__txt"><span class="titel">${esc(r.n)}</span><span class="small">${esc(r.m)}</span></span><span class="row__sets kleintext">${esc(r.s)}</span></div>`).join('');
      press(splitBtns, splitBtns.find((b) => b.dataset.splitSet === split));
    }
    plans.addEventListener('click', (e) => {
      const s = e.target.closest('[data-split-set]'), d = e.target.closest('[data-day-set]');
      if (s) { split = s.dataset.splitSet; day = SPLITS[split].def; draw(); }
      else if (d) { day = d.dataset.daySet; draw(); }
    });
    draw();
  }
})();
