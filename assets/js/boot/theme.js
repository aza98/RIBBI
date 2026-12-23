/*
 * Runs in <head> before the first paint and depends on no other script: applies the saved or
 * system theme and adds .has-js. `mode` is "light", "dark" or "auto" (follows the device).
 */
(function (RIBBI) {
  'use strict';
  const KEY = 'ribbi:theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const scheme = document.querySelector('meta[name="color-scheme"]');

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      return value === 'light' || value === 'dark' ? value : 'auto';
    } catch {
      return 'auto';
    }
  }
  let mode = read();
  const resolve = () => (mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode);

  function paint() {
    const resolved = resolve();
    // Splash and Inicio use the document scheme before the shared stylesheets arrive.
    if (scheme) scheme.content = resolved;
    document.documentElement.dataset.bsTheme = resolved;
    return resolved;
  }

  function apply() {
    const resolved = paint();
    document.dispatchEvent(new CustomEvent('ribbi:theme-change', { detail: { mode, resolved } }));
  }
  RIBBI.theme = {
    get mode() {
      return mode;
    },
    get resolved() {
      return resolve();
    },
    set(next) {
      mode = next === 'light' || next === 'dark' ? next : 'auto';
      try {
        if (mode === 'auto') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, JSON.stringify(mode));
      } catch {}
      apply();
    }
  };
  system.addEventListener('change', () => {
    if (mode === 'auto') apply();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) {
      mode = read();
      apply();
    }
  });
  paint();
  document.documentElement.classList.add('has-js');
  window.addEventListener('load', () => {
    if (document.querySelector('.site-nav:not(.is-enhanced)')) document.documentElement.classList.remove('has-js');
  });
})((self.RIBBI = self.RIBBI || {}));
