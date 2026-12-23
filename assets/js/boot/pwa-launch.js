/* Runs in <head>: sets <html data-display="standalone|browser"> before the first paint. */
(function () {
  'use strict';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  document.documentElement.dataset.display = standalone ? 'standalone' : 'browser';
})();
