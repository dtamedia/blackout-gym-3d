/* Probetraining: Prüfen und Zustand „gesendet" einblenden.
   TODO Backend: Es wird nichts verschickt. Sobald ein Backend steht, hier senden und den Zustand erst nach Erfolg zeigen. */
(() => {
  'use strict';
  const form = document.querySelector('[data-probe-submit]');
  const done = document.querySelector('[data-probe-done]');
  const wrap = document.querySelector('[data-probe-form]');
  if (!form || !done || !wrap) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    wrap.hidden = true; done.hidden = false;
    done.focus({ preventScroll: true });
    document.getElementById('probe').scrollIntoView({ block: 'start' });
  });
})();
