/* Church finder: cards, clustered map, filter, «Cerca de mí», the jump picker and #church-<id> links. */
(function (RIBBI) {
  'use strict';
  const CHURCH_STRINGS = {
    count: function (total, located) {
      return RIBBI.churches.countLabel(total) + ' · ' + located + ' en el mapa';
    },
    mapUnavailable: 'Mapa no disponible. Consulta las fichas y los enlaces de cómo llegar.',
    error: 'No pudimos cargar las iglesias. Revisa tu conexión y vuelve a intentarlo.',
    pastor: 'Pastor',
    residentPastor: 'Pastor de planta',
    schedule: 'Horario',
    directions: 'Cómo llegar',
    showOnMap: 'Ver mapa',
    moreContacts: 'Más formas de contacto',
    reset: 'Vista inicial',
    schedulePending: 'Horario por confirmar',
    address: 'Dirección',
    addressPending: 'Dirección por confirmar',
    askNetwork: 'Preguntar a la Red',
    call: 'Llamar',
    whatsapp: 'WhatsApp',
    email: 'Correo',
    website: 'Sitio web',
    facebook: 'Facebook',
    instagram: 'Instagram',
    youtube: 'YouTube',
    linktree: 'Linktree',
    bible: 'Bible.com',
    spotify: 'Spotify',
    missionary: 'Misionero',
    missionaryFamily: 'Familia',
    since: 'Desde',
    missionCount: function (total) {
      return total + (total === 1 ? ' misionero' : ' misioneros');
    },
    missionaries: function (names) {
      return 'Nuestros ' + names.length + ' misioneros: ' + new Intl.ListFormat('es').format(names) + '.';
    },
    position: function (current, total) {
      return current + ' de ' + total;
    },
    locating: 'Buscando tu ubicación…',
    sorted: 'Ordenadas por distancia desde tu ubicación.',
    locationError: 'No pudimos obtener tu ubicación. Busca en el mapa o en la lista.',
    distance: function (km) {
      return km < 1 ? 'a menos de 1 km' : 'a ' + Math.round(km).toLocaleString('es-MX') + ' km';
    }
  };
  let churchMap = null;
  let churchMarkers = {};
  let filterPins = null;
  let selectedId = null;
  let churchKinds = {};

  function getSafeUrl(value) {
    if (!value) {
      return '';
    }
    try {
      const url = new URL(value, location.href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch {
      return '';
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getDirectionsUrl(church) {
    if (church.mapsUrl) {
      return getSafeUrl(church.mapsUrl);
    }
    return church.address
      ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(church.address)
      : '';
  }

  function renderContactLink(href, icon, label) {
    // Calls and email open their app: a new tab would stay blank.
    const tab = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
    return href
      ? `<a class="church-card__contact" href="${RIBBI.escapeHtml(href)}"${tab}>${RIBBI.icon(icon)}<span>${label}</span></a>`
      : '';
  }

  // Without a value the card says what is pending.
  function renderChurchDetail(icon, label, value, pending) {
    if (!value) {
      return pending
        ? `<p class="church-card__detail church-card__detail--quiet">${RIBBI.icon(icon)}<span>${pending}</span></p>`
        : '';
    }
    return `<p class="church-card__detail church-card__detail--${icon}">${RIBBI.icon(icon)}<span><span class="visually-hidden">${label}: </span>${RIBBI.escapeHtml(value)}</span></p>`;
  }

  function renderPastor(record) {
    if (!record.pastor) return '';
    const portrait = record.pastorPhoto
      ? `<img src="${RIBBI.escapeHtml(record.pastorPhoto)}" alt="" width="48" height="48" loading="lazy">`
      : RIBBI.icon('user');
    return `<p class="church-card__detail church-card__pastor">${portrait}<span><small>${CHURCH_STRINGS.pastor}</small>${RIBBI.escapeHtml(record.pastor)}</span></p>`;
  }

  function renderCover(record) {
    const mission = record.kind === 'mission';
    const cover =
      record.photo ||
      record.image ||
      record.illustration ||
      RIBBI.url('assets/images/churches/' + (mission ? 'journey' : 'hills') + '.svg');
    return `<div class="church-card__cover${record.image ? ' church-card__cover--full' : ''}">
        <img src="${RIBBI.escapeHtml(cover)}" alt="" loading="lazy" decoding="async">
      </div>`;
  }

  function renderLocate(record) {
    if (!RIBBI.churchMap.hasLocation(record)) return '';
    const sprite = RIBBI.url('assets/icons/ui.svg');
    return `<button class="church-card__locate" type="button" hidden>
        <svg class="section-art" viewBox="0 0 96 80" aria-hidden="true"><use href="${sprite}#visit-art"></use><use href="${sprite}#visit-pin"></use></svg>
        ${CHURCH_STRINGS.showOnMap}
      </button>`;
  }

  function renderMissionCard(mission) {
    const title = mission.family ? CHURCH_STRINGS.missionaryFamily + ' ' + mission.family : mission.name;
    return `
      <li class="church-card church-card--person" id="${RIBBI.escapeHtml(mission.id)}" data-church-id="${RIBBI.escapeHtml(mission.id)}" data-kind="mission">
        ${renderCover(mission)}
        <span class="church-card__badge">${RIBBI.icon('mission')}${CHURCH_STRINGS.missionary}</span>
        <h3>${RIBBI.escapeHtml(title)}</h3>
        <p class="church-card__place">${RIBBI.icon('pin')}<span>${RIBBI.escapeHtml(mission.country)}</span> · <span>${RIBBI.escapeHtml(mission.continent)}</span></p>
        ${renderPastor(mission)}
        ${renderChurchDetail('calendar', CHURCH_STRINGS.since, mission.since ? CHURCH_STRINGS.since + ' ' + mission.since : '')}
        ${renderLocate(mission)}
      </li>
    `;
  }

  // A church with kind "mission" counts as both; only `mision-` records are not churches.
  const inFilter = (id, kind) =>
    kind === 'all' || (kind === 'mission' ? churchKinds[id] === 'mission' : !id.startsWith('mision-'));

  function applyDirectoryFilter(kind) {
    clearSelection();
    document.getElementById('church-missionaries').hidden = kind !== 'mission';
    for (const card of document.querySelectorAll('.church-card')) {
      card.hidden = !inFilter(card.dataset.churchId, kind);
    }
    if (churchMap) {
      filterPins((id) => inFilter(id, kind));
      frameDirectory(kind);
    }
    const list = document.getElementById('church-list');
    list.parentElement.scrollTop = 0;
    list.scrollTo({ left: 0, top: 0 });
    list.dispatchEvent(new Event('scroll'));
  }

  function initJump(churches) {
    const jump = document.querySelector('.church-jump');
    const select = jump.querySelector('select');
    const place = function (church) {
      const local = (church.name.match(/^Iglesia Bautista (?:de )?(.+)$/) || [null, church.name])[1];
      const city = church.city ? church.city.split(',')[0] : '';
      return city && !city.startsWith(local) ? local + ' · ' + city : local;
    };
    churches
      .map(function (church) {
        return [place(church), church.id];
      })
      .sort(function (a, b) {
        return a[0].localeCompare(b[0], 'es');
      })
      .forEach(function ([label, id]) {
        select.add(new Option(label, id));
      });
    select.addEventListener('change', function () {
      if (!select.value) return;
      const card = document.querySelector('.church-card[data-church-id="' + select.value + '"]');
      // The Misioneros filter hides churches: show them again before jumping.
      if (card.hidden) {
        document.querySelector('input[name=church-filter][value=all]').checked = true;
        applyDirectoryFilter('all');
      }
      selectChurch(card.dataset.churchId, 'link');
    });
    jump.hidden = false;
  }

  function initDirectoryFilter() {
    const filter = document.querySelector('.church-filter');
    filter.hidden = false;
    filter.addEventListener('change', function (event) {
      applyDirectoryFilter(event.target.value);
    });
  }

  function renderChurchTitle(church) {
    const parts = church.name.match(/^Iglesia Bautista (?:de )?(.+)$/);
    if (!parts) {
      return `<h3>${RIBBI.escapeHtml(church.name)}</h3>`;
    }
    return `<h3 aria-label="${RIBBI.escapeHtml(church.name)}"><span class="church-card__local" aria-hidden="true">${RIBBI.escapeHtml(parts[1])}</span><span class="church-card__type" aria-hidden="true">Iglesia Bautista</span></h3>`;
  }

  function renderChurchCard(church) {
    const directions = getDirectionsUrl(church);
    const phone = church.phone ? 'tel:' + church.phone.replace(/[^\d+]/g, '') : '';
    const whatsapp = church.whatsapp ? 'https://wa.me/' + church.whatsapp.replace(/\D/g, '') : '';
    const email = church.email ? 'mailto:' + church.email : '';
    // The first contact (WhatsApp, else a call) gets the wide button.
    const talk = whatsapp
      ? { href: whatsapp, icon: 'whatsapp', label: CHURCH_STRINGS.whatsapp, external: true }
      : phone
        ? { href: phone, icon: 'phone', label: CHURCH_STRINGS.call }
        : directions
          ? null
          : { href: RIBBI.url('pages/network.html#colaborar'), icon: 'chat', label: CHURCH_STRINGS.askNetwork };
    const contacts =
      renderContactLink(getSafeUrl(church.facebook), 'facebook', CHURCH_STRINGS.facebook) +
      renderContactLink(getSafeUrl(church.instagram), 'instagram', CHURCH_STRINGS.instagram) +
      renderContactLink(getSafeUrl(church.youtube), 'youtube', CHURCH_STRINGS.youtube) +
      renderContactLink(getSafeUrl(church.bible), 'bible', CHURCH_STRINGS.bible) +
      renderContactLink(getSafeUrl(church.spotify), 'spotify', CHURCH_STRINGS.spotify) +
      renderContactLink(getSafeUrl(church.linktree), 'linktree', CHURCH_STRINGS.linktree) +
      (talk && talk.href === whatsapp ? '' : renderContactLink(whatsapp, 'whatsapp', CHURCH_STRINGS.whatsapp)) +
      (talk && talk.href === phone ? '' : renderContactLink(phone, 'phone', CHURCH_STRINGS.call)) +
      renderContactLink(email, 'mail', CHURCH_STRINGS.email) +
      renderContactLink(getSafeUrl(church.website), 'web', CHURCH_STRINGS.website);
    const tray = `
        <details class="church-card__more" name="church-contact">
          <summary>${CHURCH_STRINGS.moreContacts}${RIBBI.icon('down')}</summary>
          <div class="church-card__contacts">${contacts}</div>
        </details>`;
    const mission = church.kind === 'mission';
    return `
      <li class="church-card"${mission ? ' data-kind="mission"' : ''} id="church-${RIBBI.escapeHtml(church.id)}" data-church-id="${RIBBI.escapeHtml(church.id)}">
        ${renderCover(church)}
        ${mission ? `<span class="church-card__badge">${RIBBI.icon('mission')}${CHURCH_STRINGS.missionary}</span>` : ''}
        <div class="church-card__identity">
          <div>
            ${renderChurchTitle(church)}
            ${church.city ? `<p class="church-card__place">${RIBBI.icon('pin')}${RIBBI.escapeHtml(church.city)}</p>` : ''}
          </div>
          ${renderLocate(church)}
        </div>
        ${renderPastor(church)}
        ${church.residentPastor ? `<p class="church-card__detail church-card__detail--quiet">${RIBBI.icon('users')}<span>${CHURCH_STRINGS.residentPastor}: ${RIBBI.escapeHtml(church.residentPastor)}</span></p>` : ''}
        ${renderChurchDetail('clock', CHURCH_STRINGS.schedule, church.schedule, CHURCH_STRINGS.schedulePending)}
        ${renderChurchDetail('map', CHURCH_STRINGS.address, church.address, CHURCH_STRINGS.addressPending)}
        <div class="church-card__actions">
          ${directions ? `<a class="action-link" href="${RIBBI.escapeHtml(directions)}" target="_blank" rel="noopener">${RIBBI.icon('directions')}${CHURCH_STRINGS.directions}</a>` : ''}
          ${talk ? `<a class="action-link action-link--ghost" href="${RIBBI.escapeHtml(talk.href)}"${talk.external ? ' target="_blank" rel="noopener"' : ''}>${RIBBI.icon(talk.icon)}${talk.label}</a>` : ''}
        </div>
        ${contacts ? tray : ''}
      </li>
    `;
  }

  function clearSelection() {
    const selected = document.querySelector('.church-card.is-selected');
    if (selected) selected.classList.remove('is-selected');
    if (churchMarkers[selectedId]) {
      churchMarkers[selectedId].setIcon(RIBBI.churchMap.icon(false, churchKinds[selectedId])).setZIndexOffset(0);
    }
    selectedId = null;
    document.querySelector('.church-jump select').value = '';
  }

  function frameDirectory(kind) {
    churchMap.invalidateSize({ pan: false });
    const points = Object.keys(churchMarkers)
      .filter((id) => inFilter(id, kind))
      .map((id) => churchMarkers[id].getLatLng());
    RIBBI.churchMap.frame(churchMap, points, { maxZoom: 12, animate: false }, kind === 'mission');
  }

  function addMapReset() {
    const control = L.control({ position: 'topright' });
    control.onAdd = () => {
      const button = L.DomUtil.create('button', 'church-map__reset');
      button.type = 'button';
      button.innerHTML = RIBBI.icon('refresh') + CHURCH_STRINGS.reset;
      L.DomEvent.disableClickPropagation(button);
      button.addEventListener('click', () => {
        clearSelection();
        frameDirectory(document.querySelector('[name=church-filter]:checked').value);
      });
      return button;
    };
    control.addTo(churchMap);
  }

  function selectChurch(id, source) {
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    clearSelection();
    selectedId = id;
    const card = document.querySelector('[data-church-id="' + id + '"]');
    card.classList.add('is-selected');
    document.querySelector('.church-jump select').value = id;
    const marker = churchMarkers[id];
    if (marker) {
      marker.setIcon(RIBBI.churchMap.icon(true, churchKinds[id], marker.options.title)).setZIndexOffset(1000);
    }
    if (window.gsap && !prefersReducedMotion()) {
      gsap.fromTo(
        card.querySelector('.church-card__cover img'),
        { scale: 1.08 },
        { scale: 1, duration: 0.65, ease: 'power2.out', overwrite: true, clearProps: 'transform' }
      );
    }
    if (source !== 'list') {
      card.scrollIntoView({ behavior: behavior, block: 'start', inline: 'start' });
    }
    if (source !== 'map' && churchMap && churchMarkers[id]) {
      churchMap.setView(churchMarkers[id].getLatLng(), 15, { animate: behavior === 'smooth' });
      // Only the card's own pin button asks for the map; a picked or linked church must stay on its card.
      if (source === 'list') {
        churchMap.getContainer().scrollIntoView({ behavior: behavior, block: 'start' });
      }
    }
  }

  function initChurchNav(list) {
    const nav = document.querySelector('.church-nav');
    if (!nav || list.querySelectorAll('.church-card').length < 2) {
      return;
    }
    let cards = [];
    const buttons = nav.querySelectorAll('.church-nav__button');
    const count = nav.querySelector('.church-nav__count');
    const bar = nav.querySelector('.church-nav__bar span');
    const getStep = function () {
      return (
        list.querySelector('.church-card:not([hidden])').getBoundingClientRect().width +
        (parseFloat(getComputedStyle(list).columnGap) || 0)
      );
    };
    const update = function () {
      cards = list.querySelectorAll('.church-card:not([hidden])');
      if (!cards.length) {
        return;
      }
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      const index = atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(list.scrollLeft / getStep()));
      const position = CHURCH_STRINGS.position(index + 1, cards.length);
      if (position !== shown) {
        shown = position;
        count.textContent = position;
      }
      bar.style.width = ((index + 1) / cards.length) * 100 + '%';
      const focused = document.activeElement;
      buttons[0].disabled = index === 0;
      buttons[1].disabled = atEnd;
      if (focused.disabled && nav.contains(focused)) {
        buttons[focused === buttons[0] ? 1 : 0].focus();
      }
    };
    let frame = 0;
    let shown = '';
    nav.addEventListener('click', function (event) {
      const button = event.target.closest('.church-nav__button');
      if (button) {
        list.scrollBy({
          left: Number(button.dataset.dir) * getStep(),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      }
    });
    list.addEventListener(
      'scroll',
      function () {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener('resize', update);
    update();
    nav.hidden = false;
  }

  function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h =
      Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  function initNearMe(list, items) {
    const button = document.querySelector('.church-near');
    const note = document.getElementById('church-near-note');
    const say = (icon, text) => (note.innerHTML = RIBBI.icon(icon) + '<span>' + text + '</span>');
    if (!('geolocation' in navigator)) {
      return;
    }
    const byId = Object.fromEntries(
      items.map(function (item) {
        return [item.id, item];
      })
    );
    let here = null;
    button.hidden = false;
    note.hidden = false;
    button.addEventListener('click', function () {
      button.disabled = true;
      say('locate', CHURCH_STRINGS.locating);
      navigator.geolocation.getCurrentPosition(
        function (position) {
          const me = { lat: position.coords.latitude, lng: position.coords.longitude };
          const cards = Array.from(list.querySelectorAll('.church-card'));
          for (const card of cards) {
            const item = byId[card.dataset.churchId];
            card.km = RIBBI.churchMap.hasLocation(item) ? distanceKm(me, item.location) : Infinity;
            let chip = card.querySelector('.church-card__distance');
            if (card.km < Infinity) {
              if (!chip) {
                chip = document.createElement('span');
                chip.className = 'church-card__distance';
                card.querySelector('.church-card__cover').append(chip);
              }
              chip.innerHTML = RIBBI.icon('locate') + CHURCH_STRINGS.distance(card.km);
            }
          }
          cards.sort(function (a, b) {
            return a.km - b.km;
          });
          list.append(...cards);
          list.parentElement.scrollTop = 0;
          list.scrollTo({ left: 0, top: 0 });
          list.dispatchEvent(new Event('scroll'));
          say('check', CHURCH_STRINGS.sorted);
          button.disabled = false;
          const nearest = cards.find(function (card) {
            return !card.hidden && card.km < Infinity;
          });
          if (churchMap && nearest) {
            if (here) {
              here.setLatLng(me);
            } else {
              here = L.circleMarker(me, { className: 'church-map__here', radius: 9 }).addTo(churchMap);
            }
            selectChurch(nearest.dataset.churchId, 'map');
            churchMap.fitBounds(L.latLngBounds([me, churchMarkers[nearest.dataset.churchId].getLatLng()]), {
              padding: [56, 56],
              maxZoom: 14
            });
          }
        },
        function () {
          say('locate', CHURCH_STRINGS.locationError);
          button.disabled = false;
        },
        { timeout: 10000, maximumAge: 300000 }
      );
    });
  }

  function renderChurches(churches, missions) {
    const list = document.getElementById('church-list');
    list.innerHTML = churches.map(renderChurchCard).join('') + missions.map(renderMissionCard).join('');
    for (const item of churches.concat(missions)) {
      churchKinds[item.id] = item.kind || 'church';
    }
    list.addEventListener('click', function (event) {
      for (const panel of list.querySelectorAll('details[open]')) {
        if (!panel.contains(event.target)) panel.open = false;
      }
      const button = event.target.closest('.church-card__locate');
      if (button) {
        selectChurch(button.closest('.church-card').dataset.churchId, 'list');
      }
    });
    // Close the tray before focus moves back to the links it covers. Safari does not focus a tapped
    // link: focus jumps to an ancestor (<main>), and closing then would swallow the tap.
    list.addEventListener('focusout', (event) => {
      const panel = event.target.closest('details[open]');
      const next = event.relatedTarget;
      if (panel && next && !panel.contains(next) && !next.contains(panel)) panel.open = false;
    });
    list.addEventListener('keydown', (event) => {
      const panel = event.target.closest('details[open]');
      if (panel && event.key === 'Escape') {
        panel.open = false;
        panel.querySelector('summary').focus();
      }
    });
    const layout = document.querySelector('.church-finder__layout');
    layout.hidden = false;
    try {
      const result = RIBBI.churchMap.render(
        document.getElementById('church-map'),
        churches.concat(missions),
        function (id) {
          churchMap.panTo(churchMarkers[id].getLatLng(), { animate: !prefersReducedMotion() });
          selectChurch(id, 'map');
        }
      );
      if (result) {
        churchMap = result.map;
        churchMarkers = result.markers;
        filterPins = result.filter;
        addMapReset();
      }
    } catch (error) {
      console.error(error);
      document.getElementById('church-map').hidden = true;
    }
    layout.classList.toggle('church-finder__layout--list-only', !churchMap);
    const missionaries = churches
      .filter((church) => church.kind === 'mission')
      .map((church) => church.pastor || church.name)
      .concat(missions.map((mission) => mission.family || mission.name));
    const status = document.getElementById('church-status');
    if (churchMap && missionaries.length) {
      status.innerHTML = `<span>${RIBBI.icon('church')}${RIBBI.churches.countLabel(churches.length)}</span>
        <span>${RIBBI.icon('mission')}${CHURCH_STRINGS.missionCount(missionaries.length)}</span>`;
    } else {
      status.textContent = churchMap
        ? CHURCH_STRINGS.count(churches.length, Object.keys(churchMarkers).length)
        : RIBBI.churches.countLabel(churches.length) + ' · ' + CHURCH_STRINGS.mapUnavailable;
    }
    for (const button of list.querySelectorAll('.church-card__locate')) {
      button.hidden = !churchMap;
    }
    initChurchNav(list);
    initNearMe(list, churches.concat(missions));
    if (churches.length > 1) {
      initJump(churches);
    }
    if (missions.length) {
      initDirectoryFilter();
      document.getElementById('church-missionaries').textContent = CHURCH_STRINGS.missionaries(missionaries);
    }
    const linkedChurch = churches.find(function (church) {
      return location.hash === '#church-' + encodeURIComponent(church.id);
    });
    if (linkedChurch) {
      selectChurch(linkedChurch.id, 'link');
    }
  }
  async function initChurchesPage() {
    const finder = document.querySelector('.church-finder');
    const status = document.getElementById('church-status');
    let churches = null;
    try {
      churches = await RIBBI.churches.list();
    } catch {
      status.textContent = CHURCH_STRINGS.error;
    }
    if (churches && churches.length) {
      const missions = await RIBBI.churches.missionaries().catch(function () {
        return [];
      });
      renderChurches(churches, missions);
      RIBBI.emit('churches-rendered');
    } else if (churches) {
      status.hidden = true;
      document.getElementById('church-empty').hidden = false;
    }
    finder.removeAttribute('aria-busy');
  }
  RIBBI.register('page:churches', { init: initChurchesPage });
})((self.RIBBI = self.RIBBI || {}));
