/* Mitglied werden: Kartenumschalter 1× | 10er (wie Startseite), Formularprüfung.
   TODO Backend: Das Anmeldeformular verschickt nichts und zeigt keinen „gesendet"-Zustand (Figma hat keinen). */
(() => {
  'use strict';
  const ticket = document.querySelector('[data-ticket]');
  if (ticket) {
    const btns = [...ticket.querySelectorAll('[data-ticket-set]')];
    const TICKET = { 1: ['Tageskarte', '15 €'], 10: ['10er-Karte', '120 €'] };   // 120 € wie auf der Startseite (Platzhalter)
    btns.forEach((b) => b.addEventListener('click', () => {
      const [t, p] = TICKET[b.dataset.ticketSet];
      ticket.querySelector('[data-ticket-title]').textContent = t;
      ticket.querySelector('[data-ticket-price]').textContent = p;
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }
  const form = document.querySelector('[data-member-form]');
  if (form) form.addEventListener('submit', (e) => { e.preventDefault(); form.reportValidity(); });
})();
