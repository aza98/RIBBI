/* Worker entry. It must live at the site root so its scope covers every page. */
importScripts('assets/js/core/version.js', 'vendor/workbox/7.4.1/workbox-sw.js');

// On localhost Workbox would ask for *.dev.js builds, which are not in vendor/.
workbox.setConfig({ modulePathPrefix: 'vendor/workbox/7.4.1/', debug: false });

// Load them now: importScripts only works during the first evaluation of the worker.
importScripts(
  'service-worker/config.js',
  'service-worker/precache-manifest.js',
  'service-worker/precache.js',
  'service-worker/routes.js',
  'service-worker/messages.js'
);
