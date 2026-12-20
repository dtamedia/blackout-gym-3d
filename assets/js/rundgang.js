/* Rundgang: ziehbarer Panorama-Betrachter.
   Platzhalter, bis echte 360°-Aufnahmen vorliegen: verschiebt nur das Hallenbild waagrecht (Ziehen, Wischen, Pfeiltasten).
   TODO 360°: gegen eine echte 360°-Ansicht (Kugel/Würfelkarte je Geschoss) tauschen, Hotspots dann über Blickrichtung setzen. */
(() => {
  'use strict';
  const view = document.querySelector('[data-pano]');
  if (!view) return;
  const track = view.querySelector('[data-track]');
  const hot = view.querySelector('[data-hot]'), card = view.querySelector('[data-card]');
  const spots = view.querySelector('[data-spots]');
  let x = 0, dragging = false, moved = 0, startX = 0, startPos = 0, justDragged = false;

  const limits = () => { const w = track.offsetWidth, vw = view.clientWidth; return w > vw ? [vw - w, 0] : [(vw - w) / 2, (vw - w) / 2]; };
  function set(v, smooth) {
    const [lo, hi] = limits();
    x = Math.min(hi, Math.max(lo, v));
    track.style.transition = smooth ? 'transform .35s cubic-bezier(.32,.72,0,1)' : 'none';
    track.style.transform = `translate3d(${x}px,0,0)`;
  }
  const center = () => { const [lo, hi] = limits(); set(lo === hi ? lo : (lo + hi) / 2, false); };
  center();
  addEventListener('resize', () => set(x, false));
  if (document.fonts) document.fonts.ready.then(() => set(x, false));

  view.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.rg-card')) return;
    dragging = true; moved = 0; startX = e.clientX; startPos = x;
    view.setPointerCapture(e.pointerId); view.classList.add('is-drag');
  });
  view.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx)); set(startPos + dx, false);
  });
  const end = () => { if (!dragging) return; dragging = false; view.classList.remove('is-drag'); justDragged = moved > 4; setTimeout(() => { justDragged = false; }, 0); };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('keydown', (e) => {
    if (e.target !== view) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); set(x + 120, true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set(x - 120, true); }
  });
  view.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); set(x - e.deltaX, false); } }, { passive: false });

  /* Gerätekarte am Hotspot Beinstrecker ein-/ausklappen (im Entwurf offen) */
  hot.addEventListener('click', () => {
    if (justDragged) return;
    const open = card.hidden; card.hidden = !open; hot.setAttribute('aria-expanded', String(open));
  });

  /* Geschoss: es gibt erst ein Bild (Erdgeschoss), die Hotspots gehören dazu. TODO: Aufnahme Obergeschoss */
  const floors = [...document.querySelectorAll('[data-floor]')];
  floors.forEach((b) => b.addEventListener('click', () => {
    floors.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    spots.hidden = b.dataset.floor !== 'eg';
  }));
})();
