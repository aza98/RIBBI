/*
 * Runs synchronously in <head> before first paint: applies the saved or system theme
 * to <html data-bs-theme> (shared with Bootstrap) and marks that JavaScript runs
 * (.has-js, which turns on the collapsible navigation). Must not depend on other scripts.
 * Exposes RIBBI.theme { mode, resolved, set(mode) } with mode "light" | "dark" | "auto";
 * "auto" follows the device and is the default.
 */
(function(RIBBI) {
    'use strict';
    const KEY = 'ribbi:theme';
    const system = window.matchMedia('(prefers-color-scheme: dark)');

    function read() {
        try {
            const value = JSON.parse(localStorage.getItem(KEY));
            return value === 'light' || value === 'dark' ? value : 'auto'
        } catch {
            return 'auto'
        }
    }
    let mode = read();
    const resolve = () => (mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode);

    function apply() {
        const resolved = resolve();
        document.documentElement.dataset.bsTheme = resolved;
        document.dispatchEvent(new CustomEvent('ribbi:theme-change', {
            detail: {
                mode,
                resolved
            }
        }))
    }
    RIBBI.theme = {
        get mode() {
            return mode
        },
        get resolved() {
            return resolve()
        },
        set(next) {
            mode = next === 'light' || next === 'dark' ? next : 'auto';
            try {
                if (mode === 'auto') localStorage.removeItem(KEY);
                else localStorage.setItem(KEY, JSON.stringify(mode))
            } catch {}
            apply()
        }
    };
    system.addEventListener('change', () => {
        if (mode === 'auto') apply();
    });
    window.addEventListener('storage', (event) => {
        if (event.key === KEY || event.key === null) {
            mode = read();
            apply()
        }
    });
    document.documentElement.dataset.bsTheme = resolve();
    document.documentElement.classList.add('has-js');
    window.addEventListener('load', () => {
        if (document.querySelector('.site-nav:not(.is-enhanced)')) document.documentElement.classList.remove('has-js');
    })
})(self.RIBBI = self.RIBBI || {})