/*
 * OneSignal's own worker (push and notification clicks). Its page SDK (assets/js/services/push.js)
 * registers it with the scope service-worker/onesignal/, where no page lives, only after the
 * visitor turns notifications on: it never competes with the app worker (sw.js), which does not
 * load OneSignal. OneSignal recommends separate files and scopes next to an existing worker.
 */
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
