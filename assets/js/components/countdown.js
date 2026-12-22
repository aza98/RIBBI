/*
 * Event countdowns. [data-countdown="<ISO date>"] shows days, hours, minutes and
 * seconds in its [data-unit] children, updated every second and marked data-urgent
 * on the last day. At zero one cell stays, with «Ya comenzó».
 * ISO dates carry their offset (UTC-6).
 */
(function(RIBBI) {
    'use strict';
    const STRINGS = {
        eventStarted: 'Ya comenzó'
    };

    function renderCountdowns() {
        for (const countdown of document.querySelectorAll('[data-countdown]')) {
            const seconds = Math.floor((new Date(countdown.dataset.countdown).getTime() - Date.now()) / 1000);
            if (seconds <= 0) {
                const cell = countdown.firstElementChild;
                cell.textContent = STRINGS.eventStarted;
                countdown.replaceChildren(cell);
                delete countdown.dataset.countdown;
                delete countdown.dataset.urgent;
                continue
            }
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
            if (!document.querySelector('[data-countdown]')) return;
            renderCountdowns();
            setInterval(renderCountdowns, 1000)
        }
    })
})(self.RIBBI = self.RIBBI || {})