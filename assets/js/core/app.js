/*
 * Application namespace and module registry.
 *
 * Every script registers itself with RIBBI.register(name, { prepare, init }) and the
 * registry starts all modules once the DOM is ready, in script order. A failing
 * module is isolated so the page keeps working (progressive enhancement).
 * prepare() is optional and may be async: every prepare() finishes before the first
 * init(), so content rendered from assets/data/ exists when components start.
 *
 * Page modules use the name `page:<data-page>` and only run on that page.
 * RIBBI.url(path) resolves a path from the site root, RIBBI.root is the relative prefix
 * from this page to the root ('' or '../'), and RIBBI.escapeHtml(value) escapes text
 * for template markup.
 */
(function(RIBBI, document) {
    'use strict';

    const modules = new Map();
    let started = false;

    const applies = (name) => !name.startsWith('page:') || name === `page:${RIBBI.page}`;

    function register(name, module) {
        if (modules.has(name)) throw new Error(`RIBBI: module "${name}" already registered`);
        modules.set(name, module);
        if (started) initModule(name, module);
    }

    function initModule(name, module) {
        if (typeof module.init !== 'function' || !applies(name)) return;
        try {
            module.init(RIBBI);
        } catch (error) {
            console.error(`RIBBI: module "${name}" failed to start`, error);
        }
    }

    async function prepareModule(name, module) {
        if (typeof module.prepare !== 'function' || !applies(name)) return;
        try {
            await module.prepare(RIBBI);
        } catch (error) {
            console.error(`RIBBI: module "${name}" failed to prepare`, error);
        }
    }

    async function start() {
        RIBBI.page = document.body.dataset.page || '';
        await Promise.all([...modules].map(([name, module]) => prepareModule(name, module)));
        started = true;
        modules.forEach((module, name) => initModule(name, module));
        emit('app:ready');
    }

    function emit(type, detail) {
        document.dispatchEvent(new CustomEvent(`ribbi:${type}`, {
            detail
        }));
    }

    function on(type, listener) {
        document.addEventListener(`ribbi:${type}`, listener);
    }

    const manifest = () => document.querySelector('link[rel="manifest"]');

    function url(path) {
        const link = manifest();
        return new URL(path, link ? link.href : document.baseURI).href;
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
    }

    Object.assign(RIBBI, {
        register,
        emit,
        on,
        url,
        escapeHtml
    });
    Object.defineProperty(RIBBI, 'root', {
        get: () => (manifest()?.getAttribute('href') || '').replace(/[^/]*$/, '')
    });

    document.addEventListener('DOMContentLoaded', start, {
        once: true
    });
})(self.RIBBI = self.RIBBI || {}, document);