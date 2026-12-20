/* Geräte-Übersicht: Kategorie- und Marken-Filter, Filterleiste blendet am Footer aus */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bar = $('[data-fbar]');
  if (!bar) return;
  const cards = $$('.gcard');
  const catBtns = $$('[data-cat-set]', bar);
  const brandBtn = $('.fbrand__btn', bar), list = $('.fbrand__list', bar), opts = $$('[role="option"]', list);
  const label = $('[data-brand-label]', bar);
  let cat = 'alle', brand = '';

  function apply() {
    let n = 0;
    cards.forEach((c) => {
      const show = (cat === 'alle' || c.dataset.cat === cat) && (!brand || c.dataset.brand === brand);
      c.hidden = !show; if (show) n++;
    });
    catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catSet === cat)));
    opts.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.brandSet === brand)));
    const sel = opts.find((o) => o.dataset.brandSet === brand);
    label.textContent = brand ? sel.textContent : 'Marke';
    brandBtn.dataset.set = brand ? 'true' : 'false';
    $('[data-empty]').hidden = n > 0;
    $('[data-status]').textContent = n === 1 ? '1 Gerät' : `${n} Geräte`;
  }

  bar.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat-set]');
    if (c) { cat = c.dataset.catSet; apply(); }
  });

  /* Marken-Auswahl (Listbox, öffnet nach oben) */
  const isOpen = () => !list.hidden;
  function openList() {
    list.hidden = false; brandBtn.setAttribute('aria-expanded', 'true');
    (opts.find((o) => o.getAttribute('aria-selected') === 'true') || opts[0]).focus();
  }
  function closeList(focusBtn) {
    list.hidden = true; brandBtn.setAttribute('aria-expanded', 'false');
    if (focusBtn) brandBtn.focus();
  }
  brandBtn.addEventListener('click', () => (isOpen() ? closeList() : openList()));
  brandBtn.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen()) openList(); } });
  list.addEventListener('click', (e) => {
    const o = e.target.closest('[role="option"]');
    if (o) { brand = o.dataset.brandSet; apply(); closeList(true); }
  });
  list.addEventListener('keydown', (e) => {
    const i = opts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(i + 1, opts.length - 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(i - 1, 0)].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.activeElement.click(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeList(true); }
    else if (e.key === 'Tab') closeList();
  });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !e.target.closest('.fbrand')) closeList(); });

  /* Leiste ausblenden, sobald der Footer in ihren Bereich kommt */
  const footer = $('.footer');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      bar.classList.toggle('is-off', en.isIntersecting);
      if (en.isIntersecting && isOpen()) closeList();
    }, { rootMargin: '0px 0px -96px 0px' }).observe(footer);
  }
})();
