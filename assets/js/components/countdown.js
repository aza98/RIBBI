/*
 * Event countdowns. [data-countdown="<ISO date>"] shows days, hours, minutes and
 * seconds in its [data-unit] children, updated every second and marked data-urgent
 * on the last day; [data-countdown-days="<ISO date>"] shows "Faltan N días".
 * ISO dates carry their offset (UTC-6).
 */
(function(RIBBI) {
    'use strict';
    const STRINGS = {
        daysLeft: (days) => (days === 1 ? 'Falta 1 día' : `Faltan ${days} días`),
        eventStarted: 'Ya comenzó'
    };
    const timeLeft = (isoDate) => Math.max(0, new Date(isoDate).getTime() - Date.now());

    function renderDays() {
        for (const element of document.querySelectorAll('[data-countdown-days]')) {
            const days = Math.ceil(timeLeft(element.dataset.countdownDays) / 86400000);
            element.textContent = days ? STRINGS.daysLeft(days) : STRINGS.eventStarted;
            element.hidden = !1
        }
    }

    function renderCountdowns() {
        for (const countdown of document.querySelectorAll('[data-countdown]')) {
            const seconds = Math.floor(timeLeft(countdown.dataset.countdown) / 1000);
            const units = {
                days: Math.floor(seconds / 86400),
                hours: Math.floor(seconds / 3600) % 24,
                minutes: Math.floor(seconds / 60) % 60,
                seconds: seconds % 60
            };
            countdown.toggleAttribute('data-urgent', units.days === 0);
            for (const unit of Object.keys(units)) {
                const element = countdown.querySelector(`[data-unit="${unit}"]`);
                const value = String(units[unit]).padStart(2, '0');
                if (element.textContent !== value) element.textContent = value
            }
        }
    }
    RIBBI.register('component:countdown', {
        init() {
            renderDays();
            if (!document.querySelector('[data-countdown]')) return;
            renderCountdowns();
            setInterval(renderCountdowns, 1000)
        }
    })
})(self.RIBBI = self.RIBBI || {})