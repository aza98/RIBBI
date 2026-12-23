/*
 * Namespace and module registry: RIBBI.register(name, { prepare, init }).
 * Every prepare() ends before the first init(); a module that fails does not stop the others.
 * A `page:<data-page>` module runs only on that page.
 */
(function (RIBBI, document) {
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
  }

  function emit(type, detail) {
    document.dispatchEvent(new CustomEvent(`ribbi:${type}`, { detail }));
  }

  function on(type, listener) {
    document.addEventListener(`ribbi:${type}`, listener);
  }

  // Resolves a path from the site root, whatever the folder of the page.
  function url(path) {
    const link = document.querySelector('link[rel="manifest"]');
    return new URL(path, link ? link.href : document.baseURI).href;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
  }

  const icon = (name) =>
    `<svg class="icon" aria-hidden="true"><use href="${url('assets/icons/ui.svg')}#${name}"></use></svg>`;

  Object.assign(RIBBI, { register, emit, on, url, escapeHtml, icon });

  document.addEventListener('DOMContentLoaded', start, { once: true });
})((self.RIBBI = self.RIBBI || {}), document);
