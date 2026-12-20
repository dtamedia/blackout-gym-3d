/* Blackout Gym – gemeinsames JS: Menü-Overlay (Handy/Tablet) */
(() => {
  'use strict';
  const menu = document.getElementById('menu');
  if (!menu) return;
  const opener = document.querySelector('[data-menu-open]');
  const closer = menu.querySelector('[data-menu-close]');
  const body = document.body;
  const focusables = () => [...menu.querySelectorAll('a[href], button')];

  function open() {
    menu.hidden = false;
    body.classList.add('menu-open');
    opener.setAttribute('aria-expanded', 'true');
    closer.focus();
  }
  function close() {
    menu.hidden = true;
    body.classList.remove('menu-open');
    opener.setAttribute('aria-expanded', 'false');
    opener.focus();
  }
  opener.addEventListener('click', open);
  closer.addEventListener('click', close);
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { menu.hidden = true; body.classList.remove('menu-open'); } });
  addEventListener('keydown', (e) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {                                   // Fokus im Overlay halten
      const f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // Wird das Fenster breit, Overlay schließen
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches && !menu.hidden) { menu.hidden = true; body.classList.remove('menu-open'); } });
})();
