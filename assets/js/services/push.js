/*
 * Push through OneSignal (SDK v16). Nothing loads from it until the visitor turns notifications on
 * or off; while they stay on, it loads on each visit. Its worker has its own scope.
 */
(function (RIBBI) {
  'use strict';
  const CDN = 'https://cdn.onesignal.com/sdks/web/v16/';
  let active = null;
  let ready = null;
  const appId = () => RIBBI.config.onesignal.appId;
  const turnedOn = () => RIBBI.storage.get(RIBBI.storage.KEYS.push) === 'on';
  const remembered = () => turnedOn() && 'Notification' in window && Notification.permission === 'granted';

  function withOneSignal(callback) {
    return new Promise((resolve, reject) => {
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push((OneSignal) => {
        Promise.resolve(callback(OneSignal)).then(resolve, reject);
      });
    });
  }

  function readState(OneSignal) {
    active = Boolean(OneSignal.Notifications.permission) && Boolean(OneSignal.User.PushSubscription.optedIn);
    RIBBI.storage.set(RIBBI.storage.KEYS.push, active ? 'on' : null);
  }

  function init() {
    if (!appId() || ready) return ready;
    ready = withOneSignal(async (OneSignal) => {
      await OneSignal.init({
        appId: appId(),
        safari_web_id: RIBBI.config.onesignal.safariWebId,
        serviceWorkerPath: new URL(RIBBI.url('service-worker/onesignal-worker.js')).pathname.slice(1),
        serviceWorkerParam: { scope: new URL(RIBBI.url('service-worker/onesignal/')).pathname }
      });
      const refresh = () => {
        readState(OneSignal);
        RIBBI.emit('push-change');
      };
      refresh();
      OneSignal.Notifications.addEventListener('permissionChange', refresh);
      OneSignal.User.PushSubscription.addEventListener('change', refresh);
    });
    const script = document.createElement('script');
    // The SDK loads a second file and either can fail; load errors do not bubble, so capture them.
    ready = Promise.race([
      ready,
      new Promise((resolve, reject) => {
        document.addEventListener(
          'error',
          ({ target }) => {
            if (String(target.src).startsWith(CDN)) reject(new Error('OneSignal SDK unavailable'));
          },
          true
        );
      })
    ]);
    ready.catch(() => {
      // The SDK starts once per page: a new try drops the callback of the failed one.
      if (window.OneSignal) return;
      ready = null;
      window.OneSignalDeferred = [];
    });
    script.defer = true;
    script.src = CDN + 'OneSignalSDK.page.js';
    document.head.appendChild(script);
    return ready;
  }
  // Ask first, while the tap still counts: Safari ignores a request that waits for the SDK.
  async function request() {
    if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
    await init();
    await withOneSignal(async (OneSignal) => {
      if (OneSignal.Notifications.permission) await OneSignal.User.PushSubscription.optIn();
      readState(OneSignal);
    });
  }
  async function disable() {
    await init();
    await withOneSignal(async (OneSignal) => {
      await OneSignal.User.PushSubscription.optOut();
      readState(OneSignal);
    });
  }
  RIBBI.push = {
    get configured() {
      return Boolean(appId());
    },
    get active() {
      return active ?? remembered();
    },
    request,
    disable
  };
  RIBBI.register('service:push', {
    init() {
      if (turnedOn()) init();
    }
  });
})((self.RIBBI = self.RIBBI || {}));
