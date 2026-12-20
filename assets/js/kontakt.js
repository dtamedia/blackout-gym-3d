/* Kontakt: Formularprüfung.
   TODO Backend: Das Formular verschickt nichts und zeigt keinen „gesendet"-Zustand (Figma hat keinen). */
(() => {
  'use strict';
  const form = document.querySelector('[data-contact-form]');
  if (form) form.addEventListener('submit', (e) => { e.preventDefault(); form.reportValidity(); });
})();
