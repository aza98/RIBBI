/*
 * Push notifications through OneSignal Web SDK v16, only while onesignal.appId is set.
 * Nothing loads from OneSignal until the visitor turns notifications on or off; after turning
 * them on, the SDK also loads on each visit so the subscription stays current (privacy notice).
 * OneSignal runs in its own worker, service-worker/onesignal-worker.js, with a scope no page
 * uses (service-worker/onesignal/), as OneSignal recommends next to an existing worker.
 * RIBBI.push { configured, active, init(), request(), disable() };
 * emits ribbi:push-change when permission or subscription changes.
 */
(function(RIBBI) {
    'use strict';
    const SDK = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    let active = null;
    let ready = null;
    const appId = () => RIBBI.config.onesignal.appId;
    const turnedOn = () => RIBBI.storage.get(RIBBI.storage.KEYS.push) === 'on';
    const remembered = () => turnedOn() && 'Notification' in window && Notification.permission === 'granted';

    function withOneSignal(callback) {
        return new Promise((resolve, reject) => {
            window.OneSignalDeferred = window.OneSignalDeferred || [];
            window.OneSignalDeferred.push((OneSignal) => {
                Promise.resolve(callback(OneSignal)).then(resolve, reject)
            })
        })
    }

    function readState(OneSignal) {
        active = Boolean(OneSignal.Notifications.permission) && Boolean(OneSignal.User.PushSubscription.optedIn);
        RIBBI.storage.set(RIBBI.storage.KEYS.push, active ? 'on' : null)
    }

    function init() {
        if (!appId() || ready) return ready;
        ready = withOneSignal(async (OneSignal) => {
            await OneSignal.init({
                appId: appId(),
                safari_web_id: RIBBI.config.onesignal.safariWebId,
                serviceWorkerPath: new URL(RIBBI.url('service-worker/onesignal-worker.js')).pathname.slice(1),
                serviceWorkerParam: {
                    scope: new URL(RIBBI.url('service-worker/onesignal/')).pathname
                }
            });
            const refresh = () => {
                readState(OneSignal);
                RIBBI.emit('push-change')
            };
            refresh();
            OneSignal.Notifications.addEventListener('permissionChange', refresh);
            OneSignal.User.PushSubscription.addEventListener('change', refresh)
        });
        const script = document.createElement('script');
        ready = Promise.race([ready, new Promise((resolve, reject) => {
            script.onerror = () => reject(new Error('OneSignal SDK unavailable'))
        })]);
        ready.catch(() => {});
        script.defer = !0;
        script.src = SDK;
        document.head.appendChild(script);
        return ready
    }
    // The permission is asked first, while the tap still counts: browsers (Safari above all) ignore
    // a request that waits for the SDK to download and start.
    async function request() {
        if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
        await init();
        await withOneSignal(async (OneSignal) => {
            if (OneSignal.Notifications.permission) await OneSignal.User.PushSubscription.optIn();
            readState(OneSignal)
        })
    }
    async function disable() {
        await init();
        await withOneSignal(async (OneSignal) => {
            await OneSignal.User.PushSubscription.optOut();
            readState(OneSignal)
        })
    }
    RIBBI.push = {
        get configured() {
            return Boolean(appId())
        },
        get active() {
            return active ?? remembered()
        },
        init,
        request,
        disable
    };
    RIBBI.register('service:push', {
        init() {
            if (turnedOn()) init();
        }
    })
})(self.RIBBI = self.RIBBI || {})