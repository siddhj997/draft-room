/* Appearance is local to this browser; never send it to the room or rerender the game. */
(() => {
  'use strict';
  const storageKey = 'draft-room-theme';
  let preference = 'light';
  try {
    if (localStorage.getItem(storageKey) === 'dark') preference = 'dark';
  } catch (_) { /* Storage may be blocked; switching still works for this visit. */ }

  const root = document.documentElement;
  function apply(theme, save = false) {
    preference = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = preference;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', preference === 'dark' ? '#1b201d' : '#f3efe5'
    );
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === preference));
    });
    if (save) {
      try { localStorage.setItem(storageKey, preference); }
      catch (_) { /* Keep the in-memory selection. */ }
    }
  }

  // Apply the persisted theme before the stylesheets paint.
  apply(preference);
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('theme-control');
    if (!control) return;
    apply(preference);
    control.querySelectorAll('[data-theme-choice]').forEach(button =>
      button.addEventListener('click', () => apply(button.dataset.themeChoice, true))
    );
    control.hidden = false;
  });
})();
