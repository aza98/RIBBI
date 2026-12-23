/*
 * [data-countdown="<ISO date with offset>"] fills its [data-unit] children every second.
 * At zero one cell stays, with «Ya comenzó».
 */
(function (RIBBI) {
  'use strict';
  const STRINGS = { eventStarted: 'Ya comenzó' };

  function renderCountdowns() {
    for (const countdown of document.querySelectorAll('[data-countdown]')) {
      const seconds = Math.ceil((new Date(countdown.dataset.countdown).getTime() - Date.now()) / 1000);
      if (seconds <= 0) {
        const cell = countdown.firstElementChild;
        cell.textContent = STRINGS.eventStarted;
        countdown.replaceChildren(cell);
        delete countdown.dataset.countdown;
        delete countdown.dataset.compact;
        countdown.parentElement.querySelector('.chip--state, .home-event-mini__status')?.setAttribute('hidden', '');
        continue;
      }
      const units = {
        days: Math.floor(seconds / 86400),
        hours: Math.floor(seconds / 3600) % 24,
        minutes: Math.floor(seconds / 60) % 60,
        seconds: seconds % 60
      };
      const compact = units.days ? 'days' : units.hours ? 'hours' : 'minutes';
      if (countdown.dataset.compact !== compact) countdown.dataset.compact = compact;
      for (const unit of Object.keys(units)) {
        const element = countdown.querySelector(`[data-unit="${unit}"]`);
        const value = String(units[unit]).padStart(2, '0');
        if (element.textContent !== value) element.textContent = value;
      }
    }
  }
  RIBBI.register('component:countdown', {
    init() {
      if (!document.querySelector('[data-countdown]')) return;
      renderCountdowns();
      const interval = setInterval(() => {
        renderCountdowns();
        if (!document.querySelector('[data-countdown]')) clearInterval(interval);
      }, 1000);
    }
  });
})((self.RIBBI = self.RIBBI || {}));
