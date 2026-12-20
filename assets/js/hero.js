(() => {
  'use strict';
  gsap.registerPlugin(CustomEase);
  CustomEase.create('reveal', 'M0,0 C0.625,0.05 0,1 1,1');

  /* ------------------------------------------------------------------
     Konfiguration
     ------------------------------------------------------------------ */
  const FONTS = { montserrat: { family: 'Montserrat', weight: 900, ls: -0.02 } };
  const WORD = 'BLACKOUT';
  const IMG = {
    dunkel: '/assets/img/hero-start.webp', hell: '/assets/img/hero-k4.webp',      // Standbilder aus dem Promo-Video (dunkel = erstes Bild)
    k1: '/assets/img/hero-k1.webp', k2: '/assets/img/hero-k2.webp', k3: '/assets/img/hero-k3.webp', logo: '/assets/img/logo.webp',
  };

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const stage = $('[data-stage]'), hero = $('[data-hero]');
  const host = $('[data-loader]'), proto = $('[data-proto]');
  const wmRow = $('[data-wm-row]');
  const shade = $('[data-shade]');
  const reveals = $$('[data-reveal]');                   // Navigation, Navigationsverlauf
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Zustand aus der URL
     ------------------------------------------------------------------ */
  const params = new URLSearchParams(location.search);
  const state = {
    loader: Math.min(3, Math.max(1, parseInt(params.get('loader'), 10) || 1)),
    font: 'montserrat',
  };
  let pendingT = params.get('t');                          // Standbild-Test, nur für den ersten Lauf
  if (params.get('ui') !== '1') proto.hidden = true;        // Prüfleiste nur mit ?ui=1

  function syncUrl() {
    const u = new URL(location.href);
    u.searchParams.set('loader', state.loader);
    u.searchParams.delete('t');
    history.replaceState(null, '', u);
  }
  function syncBar() {
    $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(state[b.dataset.set] === b.dataset.v)));
  }

  /* ------------------------------------------------------------------
     Wortmarke: Buchstaben als Spans, exakt von Rand zu Rand skaliert
     Die Maße kommen aus Canvas-Metriken (Buchstaben stehen einzeln, also ohne Kerning),
     damit die Tinte – nicht die Textbox – am Rand endet.
     ------------------------------------------------------------------ */
  wmRow.innerHTML = [...WORD].map(c => `<span class="wm__l" data-letter>${c}</span>`).join('');
  const letters = () => $$('[data-letter]', wmRow);

  const cx = document.createElement('canvas').getContext('2d');
  /** Maße bei 100 px; lh = Zeilenhöhe (em) */
  function measure(key, text, lh) {
    const f = FONTS[key];
    cx.font = `${f.weight} 100px "${f.family}"`;
    cx.letterSpacing = '0px';
    const ms = [...text].map(c => cx.measureText(c));
    const pos = []; let x = 0;
    ms.forEach(m => { pos.push(x); x += m.width + f.ls * 100; });
    const B = cx.measureText('B');
    const A = B.fontBoundingBoxAscent, D = B.fontBoundingBoxDescent;
    const inkL = -ms[0].actualBoundingBoxLeft;
    const inkR = pos[pos.length - 1] + ms[ms.length - 1].actualBoundingBoxRight;
    return {
      pos, inkL, inkW: inkR - inkL,
      cap: B.actualBoundingBoxAscent,
      lineH: lh * 100,
      baselineTop: (lh * 100 - (A + D)) / 2 + A,           // Grundlinie von Oberkante der Zeile
    };
  }

  function fitWordmark() {
    const f = FONTS[state.font];
    const m = parseFloat(getComputedStyle(root).getPropertyValue('--margin')) || 64;
    const target = stage.clientWidth - 2 * m;
    const k = target / measure(state.font, WORD, .8).inkW;  // Faktor gegenüber 100 px
    const mt = measure(state.font, WORD, .8);
    const fs = 100 * k;
    const s = root.style;
    s.setProperty('--wm-family', `'${f.family}', sans-serif`);
    s.setProperty('--wm-weight', f.weight);
    s.setProperty('--wm-ls', f.ls + 'em');
    s.setProperty('--wm-fs', fs + 'px');
    s.setProperty('--wm-ml', (-mt.inkL * k) + 'px');
    s.setProperty('--wm-cap', (mt.cap * k) + 'px');
    s.setProperty('--wm-d', ((mt.lineH - mt.baselineTop) * k) + 'px');
  }

  /** Stamm des „K": Mitte und Breite in em (Canvas-Scan nach Spalten mit voller Buchstabenhöhe) */
  function stemOf(key, ch) {
    const f = FONTS[key], S = 200;
    const c = document.createElement('canvas'); c.width = S * 2; c.height = S * 2;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = `${f.weight} ${S}px "${f.family}"`; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    const ox = S * .5, oy = S * 1.4;
    g.fillText(ch, ox, oy);
    const m = g.measureText(ch);
    const top = Math.ceil(oy - m.actualBoundingBoxAscent) + 2, bot = Math.floor(oy + m.actualBoundingBoxDescent) - 2;
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const x0 = Math.floor(ox - m.actualBoundingBoxLeft), x1 = Math.ceil(ox + m.actualBoundingBoxRight);
    for (const need of [.97, .85]) {
      let run = null;
      for (let x = x0; x <= x1; x++) {
        let n = 0;
        for (let y = top; y <= bot; y++) if (data[(y * c.width + x) * 4 + 3] > 127) n++;
        const full = n / (bot - top + 1) >= need;
        if (full && !run) run = { a: x, b: x };
        else if (full && run) run.b = x;
        else if (!full && run) break;
      }
      if (run) return { center: ((run.a + run.b + 1) / 2 - ox) / S, width: (run.b - run.a + 1) / S };
    }
    return { center: .15, width: .18 };                     // Notnagel
  }

  /* ------------------------------------------------------------------
     Bereitschaft: window.load + Schriften + Bilder
     Echter Einsatz: zusätzlich auf das Video warten, z. B.
       new Promise(r => video.readyState >= 4 ? r() : video.addEventListener('canplaythrough', r, { once: true }))
     ------------------------------------------------------------------ */
  async function ready() {
    const loaded = document.readyState === 'complete' ? Promise.resolve()
      : new Promise(r => addEventListener('load', r, { once: true }));
    const fonts = Promise.all([
      ...Object.values(FONTS).map(f => document.fonts.load(`${f.weight} 100px "${f.family}"`, WORD)),
      document.fonts.load('500 15px Geist'), document.fonts.load('600 15px Geist'), document.fonts.load('800 56px Montserrat'),
    ]).then(() => document.fonts.ready).catch(() => {});
    const imgs = Promise.all(Object.values(IMG).map(src => {
      const i = new Image(); i.src = src; return i.decode().catch(() => {});
    }));
    // Video: bereit, sobald es durchspielen kann; fehlt es oder lädt es nicht, geht es ohne weiter
    const vid = video ? new Promise(r => {
      if (video.readyState >= 4) return r();
      video.addEventListener('canplaythrough', () => r(), { once: true });
      video.addEventListener('error', () => { videoOk = false; r(); }, { once: true });
      const last = video.querySelector('source:last-of-type');                       // mit <source> meldet nur die Quelle den Fehler
      if (last) last.addEventListener('error', () => { videoOk = false; r(); }, { once: true });
    }) : Promise.resolve();
    await Promise.race([Promise.all([loaded, fonts, imgs, vid]), new Promise(r => setTimeout(r, 8000))]);
  }

  const video = $('[data-hero-video]');
  let videoOk = !!video;
  let early = false;
  /** Video schon im Loader: eine zweite Instanz spielt in der mittleren Kachel, das Hero-Video läuft verdeckt
      im Gleichtakt mit. Wächst die Kachel auf Vollbild, liegt darunter dasselbe Bild – die Übergabe ist unsichtbar. */
  function startVideoEarly(holder, before) {
    early = false;
    if (!videoOk || video.readyState < 2 || reduce) return;
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.src = video.currentSrc;
    holder.insertBefore(v, before);
    const go = () => {
      video.currentTime = 0;
      v.play().catch(() => {});
      video.play().then(() => { early = true; video.classList.add('is-playing'); }).catch(() => {});
    };
    if (v.readyState >= 2) go(); else v.addEventListener('loadeddata', go, { once: true });
  }
  /** Video von vorn starten, sobald der Hero frei ist (auch bei „Bewegung reduzieren" nicht abspielen) */
  function startVideo() {
    if (!videoOk || video.readyState < 2 || reduce) return;
    if (early && !video.paused) { video.classList.add('is-playing'); return; }   // läuft seit dem Loader
    video.currentTime = 0;
    video.play().then(() => video.classList.add('is-playing')).catch(() => {});
  }

  /* ------------------------------------------------------------------
     Gemeinsame Schluss-Sequenz: Wortmarke aus der Maske, danach Navigation + Zeile
     ------------------------------------------------------------------ */
  function heroIn() {
    const tl = gsap.timeline();
    tl.to(letters(), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .04 }, 0)
      .to(reveals, { opacity: 1, duration: .4, ease: 'power1.out' }, '>-0.2');
    return tl;
  }

  /* Ausgangszustand: Hero ohne UI, Wortmarke unter der Maskenkante */
  function resetHero() {
    gsap.set([stage, hero, shade, $('[data-hero-media]'), ...reveals, ...letters()], { clearProps: 'all' });
    gsap.set(letters(), { yPercent: 140 });
    gsap.set(reveals, { opacity: 0 });
  }

  let tl = null, finished = true, frozen = false;

  /** Aufräumen: Loader weg, alle Inline-Werte löschen → identischer Endzustand */
  function finish() {
    if (finished) return;
    finished = true;
    host.replaceChildren(); host.hidden = true;
    gsap.set([stage, hero, shade, $('[data-hero-media]'), ...reveals, ...letters()], { clearProps: 'all' });
    document.body.classList.remove('is-loading');
    startVideo();
  }

  /* ------------------------------------------------------------------
     Loader 1 – Streifen
     ------------------------------------------------------------------ */
  function buildStripes() {
    const srcs = [IMG.k1, IMG.hell, IMG.dunkel, IMG.k2, IMG.k3];
    const group = (cls, main) => `<div class="l1__group ${cls}">${srcs.map((s, i) =>
      `<div class="l1__single" data-l1-single><div class="l1__media${main && i === 2 ? ' is-center' : ''}"${main ? ' data-l1-media' : ''}><img src="${s}" alt="">${main && i === 2 ? '<span class="l1__dim" data-l1-dim></span>' : ''}</div></div>`).join('')}</div>`;
    host.innerHTML = `<div class="l1"><div class="l1__wrap">
        <div class="l1__groups">${group('is-dup', false)}${group('is-main', true)}</div>
        <div class="l1__edge l1__edge--l" data-l1-edge></div><div class="l1__edge l1__edge--r" data-l1-edge></div>
      </div></div>`;
    const singles = $$('[data-l1-single]', host), media = $$('[data-l1-media]', host);
    const center = media[2], outerImgs = media.filter(m => m !== center).map(m => $('img', m));
    const dim = $('[data-l1-dim]', host), edges = $$('[data-l1-edge]', host);
    startVideoEarly(center, dim);

    const t = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: finish });
    // 1) Beide Reihen laufen von rechts durch das Fenster; die zweite bleibt stehen
    t.fromTo(singles, { xPercent: 500 }, { xPercent: -500, duration: 2, stagger: .05 }, 0);
    // 2) Äußere Bilder schrumpfen von den Rändern her, alle Kacheln wachsen auf Vollbild:
    //    die mittlere deckt den Bildschirm, die Nachbarn werden nach außen aus dem Bild geschoben
    t.addLabel('shrink', '-=0.1');
    t.to(outerImgs, { scale: .5, duration: 1.6, stagger: { each: .05, from: 'edges', ease: 'none' } }, 'shrink');
    t.addLabel('grow', 'shrink+=0.25');
    t.to(center, { borderRadius: 0, duration: .5, ease: 'power4.inOut' }, 'grow+=0.6');
    t.to(edges, { opacity: 0, duration: .4, ease: 'none' }, 'grow+=0.3');
    t.to(media, { width: () => stage.offsetWidth, height: () => stage.offsetHeight, duration: 1.6 }, 'grow');  // einzige Layout-Animation
    t.to(dim, { opacity: 1, duration: .5, ease: 'none' }, 'grow+=1.05');                   // gleiche Abdunklung wie im Hero
    t.add(heroIn(), 'grow+=0.85');
    t.call(() => { host.replaceChildren(); }, null, 'grow+=1.6');
    return t;
  }

  /* ------------------------------------------------------------------
     Loader 2 – Karten
     ------------------------------------------------------------------ */
  function buildCards() {
    const srcs = [IMG.dunkel, IMG.k1, IMG.k2, IMG.k3, IMG.hell];            // vorderste zuerst
    host.innerHTML = `<div class="l2">
      <div class="l2__bg" data-l2-bg></div>
      <div class="l2__cards">${srcs.map((s, i) =>
        `<div class="l2__card" data-l2-card style="z-index:${srcs.length - i}"><img src="${s}" alt=""></div>`).join('')}</div>
      <img class="l2__logo" data-l2-logo src="${IMG.logo}" alt=""></div>`;
    const cards = $$('[data-l2-card]', host), bg = $('[data-l2-bg]', host), logo = $('[data-l2-logo]', host);
    const n = cards.length;
    const ROT = [-10, 10, -15, 10, 20], XP = [-5, 7.5, 10, 5, -10];
    const step = .75 / (n - 1);                                              // gesamter Versatz 0,75 s
    const T = 2.3;                                                           // Start des Herabfallens
    const shiftDur = 1;

    gsap.set(cards, { opacity: 0, scale: .5, yPercent: 0 });
    gsap.set(hero, { yPercent: -25, scale: 1.1 });

    const t = gsap.timeline({ onComplete: finish });
    // Auftritt: einblenden, in den Stapel federn (Stapel: je Karte scale −0,1, yPercent −7,5)
    t.to(cards, { opacity: 1, duration: .3, ease: 'none', stagger: -.05 }, .5);
    t.to(cards, { scale: i => 1 - .1 * i, yPercent: i => -7.5 * i, duration: 1.5, ease: 'elastic.out(1,0.7)', stagger: -.05 }, .5);

    // Herabfallen von vorn nach hinten
    cards.forEach((c, i) => t.to(c, {
      y: () => innerHeight, xPercent: XP[i], rotate: ROT[i], duration: .8, ease: 'power4.in',
    }, T + i * step));

    // Der Reststapel rückt nach. Eine Hilfsvariable statt überlappender Tweens (seek-sicher):
    // Kartenposition j = j − Σ sine.inOut(Fortschritt der Karten davor)
    const sine = x => -(Math.cos(Math.PI * x) - 1) / 2;
    const proxy = { t: 0 };
    const place = () => cards.forEach((c, j) => {
      let slot = j;
      for (let k = 0; k < j; k++) slot -= sine(Math.min(1, Math.max(0, (proxy.t - k * step) / shiftDur)));
      gsap.set(c, { scale: 1 - .1 * slot, yPercent: -7.5 * slot });
    });
    const span = (n - 1) * step + shiftDur;
    t.to(proxy, { t: span, duration: span, ease: 'none', onUpdate: place }, T);

    // Reveal: schwarzer Grund fährt nach unten, Hero kommt von oben herein, Logo fällt heraus
    const R = T + (n - 1) * step + .8 - .6;                                  // 0,6 s vor Ende des Fallens
    t.to(bg, { yPercent: 100, duration: 1.5, ease: 'reveal' }, R);
    t.to(hero, { yPercent: 0, scale: 1, duration: 1.5, ease: 'reveal' }, R);
    t.to(logo, { y: () => innerHeight * .3, duration: .8, ease: 'power3.in' }, R);
    t.add(heroIn(), R + .9);
    t.call(() => { host.replaceChildren(); }, null, R + 1.5);
    return t;
  }

  /* ------------------------------------------------------------------
     Loader 3 – Maske
     ------------------------------------------------------------------ */
  function buildMask() {
    const vw = stage.offsetWidth, vh = stage.offsetHeight;
    const m = measure(state.font, WORD, 1);
    const k = (vw * .8) / m.inkW, fs = 100 * k;                              // 80 % Breite
    const stem = stemOf(state.font, 'K');
    const left = (vw - m.inkW * k) / 2 - m.inkL * k;
    const top = vh / 2 - (m.baselineTop - m.cap / 2) * k;                    // Mitte der Versalien auf Bildmitte
    const KI = WORD.indexOf('K');
    // Ursprung: Mitte des senkrechten K-Stamms, auf halber Versalienhöhe (massive Fläche, keine Öffnung)
    const ox = m.pos[KI] * k + stem.center * fs, oy = (m.baselineTop - m.cap / 2) * k;
    const dx = vw / 2 - (left + ox), dy = vh / 2 - (top + oy);
    const s = Math.max(vw / (stem.width * fs), vh / (m.cap * k)) * 1.25;

    host.innerHTML = `<div class="l3" data-l3>
        <div class="l3__word" data-l3-word style="left:${left}px;top:${top}px;font-size:${fs}px">${[...WORD].map(c => `<span data-l3-letter>${c}</span>`).join('')}</div>
      </div>
      <div class="l3__ui"><div class="l3__count" style="top:${top + m.baselineTop * k + 36}px" data-l3-count><span>0</span></div></div>`;
    const layer = $('[data-l3]', host), word = $('[data-l3-word]', host);
    const lets = $$('[data-l3-letter]', host), count = $('[data-l3-count]', host), num = $('span', count);

    gsap.set(lets, { opacity: 0 });
    gsap.set(shade, { opacity: 0 });                                         // Hero scheint ungedimmt durch die Buchstaben, Abdunklung blendet beim Zoom ein
    gsap.set(word, { transformOrigin: `${ox}px ${oy}px` });
    const heroMedia = $('[data-hero-media]');
    gsap.set(heroMedia, { filter: 'brightness(2.4) contrast(1.1)' });         // dunkles Bild in den Buchstaben lesbar machen, beim Zoom zurück auf normal
    const t = gsap.timeline({ onComplete: finish });
    const v = { n: 0 };
    t.to(lets, { opacity: 1, duration: .6, ease: 'power2.out', stagger: .05 }, .2);
    t.to(v, { n: 100, duration: 1.45, ease: 'power1.inOut', onUpdate: () => { num.textContent = Math.round(v.n); } }, 0);
    t.addLabel('zoom', 1.65);
    t.to(count, { opacity: 0, duration: .3, ease: 'power1.in' }, 'zoom');
    t.to(word, { scale: s, x: dx, y: dy, duration: 1.6, ease: 'expo.inOut' }, 'zoom');
    t.to(shade, { opacity: 1, duration: 1, ease: 'power1.inOut' }, 'zoom+=0.6');
    t.to(heroMedia, { filter: 'brightness(1) contrast(1)', duration: 1.1, ease: 'power1.inOut', clearProps: 'filter' }, 'zoom+=0.5');
    t.to(layer, { opacity: 0, duration: .2, ease: 'none' }, 'zoom+=1.4');    // Sicherheit: kein schwarzer Rest
    t.add(heroIn(), 'zoom+=1.35');
    t.call(() => { host.replaceChildren(); }, null, 'zoom+=1.6');
    return t;
  }

  /* ------------------------------------------------------------------
     Ablauf
     ------------------------------------------------------------------ */
  async function play() {
    if (tl) tl.kill();
    tl = null; finished = false; frozen = false;
    host.hidden = false;
    document.body.classList.add('is-loading');
    host.innerHTML = '<div class="l0"></div>';                              // schwarz, bis der Loader steht
    resetHero();
    fitWordmark();

    if (reduce) {                                                           // kein Loader, Hero blendet in 0,3 s ein
      host.replaceChildren();
      gsap.set(stage, { opacity: 0 });
      gsap.set(reveals, { opacity: 1 }); gsap.set(letters(), { yPercent: 0 });
      tl = gsap.timeline({ onComplete: finish }).to(stage, { opacity: 1, duration: .3, ease: 'none' });
      return;
    }

    const t = state.loader === 1 ? buildStripes() : state.loader === 2 ? buildCards() : buildMask();
    tl = t;
    console.log('LOADER', state.loader, 'dauer', t.duration());

    if (pendingT !== null) {                                                // Standbild-Test
      frozen = true;
      t.pause();
      if (pendingT === 'end') t.progress(1, false);
      else t.time(Math.max(0, parseFloat(pendingT) || 0), false);
      pendingT = null;
    }
  }

  /* ------------------------------------------------------------------
     Bedienung: Klick/Taste überspringt, Prüfleiste, Resize
     ------------------------------------------------------------------ */
  function skip(e) {
    if (!tl || finished || frozen) return;
    if (e.target.closest && e.target.closest('[data-proto]')) return;
    tl.progress(1, false);
    finish();
  }
  addEventListener('pointerdown', skip);
  addEventListener('keydown', skip);

  proto.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) {
      state[b.dataset.set] = b.dataset.set === 'loader' ? +b.dataset.v : b.dataset.v;
      syncUrl(); syncBar();
    }
    pendingT = null;
    play();
  });

  let raf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitWordmark); });

  /* Start: erst wenn alles geladen ist; bis dahin steht der schwarze Ladebildschirm */
  syncBar();
  fitWordmark();
  ready().then(() => { fitWordmark(); play(); });
})();