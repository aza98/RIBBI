/*
 * Iglesias: map-first church finder. Cards for churches and missionaries from the
 * church service, a clustered map, card/map selection, a church/missionary filter,
 * horizontal card navigation, "Cerca de mí" distance sorting and #church-<id> deep links.
 */
(function(RIBBI) {
    'use strict';
    const CHURCH_STRINGS = {
        count: function(total, located) {
            return RIBBI.churches.countLabel(total) + ' · ' + located + ' en el mapa'
        },
        mapUnavailable: 'Mapa no disponible. Consulta las fichas y los enlaces de cómo llegar.',
        error: 'No pudimos cargar las iglesias. Revisa tu conexión y vuelve a intentarlo.',
        pastor: 'Pastor',
        residentPastor: 'Pastor de planta',
        schedule: 'Horario',
        directions: 'Cómo llegar',
        showOnMap: 'Ver en el mapa',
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
        count2: function(churches, missionaries) {
            return RIBBI.churches.countLabel(churches) + ' · ' + missionaries + (missionaries === 1 ? ' misionero' : ' misioneros')
        },
        missionaries: function(names) {
            return 'Nuestros ' + names.length + ' misioneros: ' + new Intl.ListFormat('es').format(names) + '.'
        },
        position: function(current, total) {
            return current + ' de ' + total
        },
        locating: 'Buscando tu ubicación…',
        sorted: 'Ordenadas por distancia desde tu ubicación.',
        locationError: 'No pudimos obtener tu ubicación. Busca en el mapa o en la lista.',
        distance: function(km) {
            return km < 1 ? 'a menos de 1 km' : 'a ' + Math.round(km).toLocaleString('es-MX') + ' km'
        }
    };
    let churchMap = null;
    let churchMarkers = {};
    let churchCluster = null;
    let churchKinds = {};

    function getSafeUrl(value) {
        if (!value) {
            return ''
        }
        try {
            const url = new URL(value, location.href);
            return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
        } catch {
            return ''
        }
    }

    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }

    function getDirectionsUrl(church) {
        if (church.mapsUrl) {
            return getSafeUrl(church.mapsUrl)
        }
        return church.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(church.address) : ''
    }

    function renderContactLink(href, icon, label) {
        return href ? `<a class="church-card__contact" href="${RIBBI.escapeHtml(href)}" target="_blank" rel="noopener" aria-label="${label}" title="${label}"><i class="${icon}" aria-hidden="true"></i></a>` : ''
    }

    function renderChurchDetail(icon, label, value) {
        return value ? `<p class="church-card__detail"><i class="${icon}" aria-hidden="true"></i><span><span class="visually-hidden">${label}: </span>${RIBBI.escapeHtml(value)}</span></p>` : ''
    }

    function renderCover(photo, icon) {
        return `<div class="church-card__cover">${photo ? `<img src="${RIBBI.escapeHtml(photo)}" alt="" width="320" height="240" loading="lazy">` : `<i class="fa-solid ${icon}" aria-hidden="true"></i>`}</div>`
    }

    function renderMissionCard(mission) {
        const title = mission.family ? CHURCH_STRINGS.missionaryFamily + ' ' + mission.family : mission.name;
        return `
      <li class="church-card church-card--mission" id="${RIBBI.escapeHtml(mission.id)}" data-church-id="${RIBBI.escapeHtml(mission.id)}" data-kind="mission">
        ${renderCover('', 'fa-earth-americas')}
        <span class="church-card__badge"><i class="fa-solid fa-earth-americas" aria-hidden="true"></i>${CHURCH_STRINGS.missionary}</span>
        <h3>${RIBBI.escapeHtml(title)}</h3>
        <p class="church-card__place"><span>${RIBBI.escapeHtml(mission.country)}</span> · <span>${RIBBI.escapeHtml(mission.continent)}</span></p>
        ${mission.image ? `<p class="church-card__detail church-card__pastor"><img src="${RIBBI.escapeHtml(mission.image)}" alt="" width="40" height="40" loading="lazy"><span>${RIBBI.escapeHtml(mission.family?mission.name:CHURCH_STRINGS.missionary)}</span></p>` : ''}
        ${renderChurchDetail('fa-solid fa-calendar', CHURCH_STRINGS.since, mission.since ? CHURCH_STRINGS.since + ' ' + mission.since : '')}
        <div class="church-card__actions">
          ${RIBBI.churchMap.hasLocation(mission) ? `<button class="church-card__locate" type="button" hidden title="${CHURCH_STRINGS.showOnMap}"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i><span class="visually-hidden">${CHURCH_STRINGS.showOnMap}</span></button>` : ''}
        </div>
      </li>
    `
    }

    // A mission church is both; only records from missionaries.json (`mision-` ids) are not churches.
    const inFilter = (id, kind) => kind === 'all' || (kind === 'mission' ? churchKinds[id] === 'mission' : !id.startsWith('mision-'));

    function applyDirectoryFilter(kind) {
        for (const card of document.querySelectorAll('.church-card')) {
            card.hidden = !inFilter(card.dataset.churchId, kind)
        }
        if (churchCluster) {
            const visible = [];
            for (const id of Object.keys(churchMarkers)) {
                const show = inFilter(id, kind);
                const host = churchKinds[id] === 'mission' ? churchMap : churchCluster;
                if (show && !host.hasLayer(churchMarkers[id])) {
                    host.addLayer(churchMarkers[id])
                } else if (!show && host.hasLayer(churchMarkers[id])) {
                    host.removeLayer(churchMarkers[id])
                }
                if (show) {
                    visible.push(churchMarkers[id].getLatLng())
                }
            }
            if (visible.length) {
                RIBBI.churchMap.frame(churchMap, visible, {
                    maxZoom: 12
                })
            }
        }
        const list = document.getElementById('church-list');
        list.scrollTo({
            left: 0,
            top: 0
        });
        list.dispatchEvent(new Event('scroll'))
    }

    // A native picker goes straight to a church by its place, instead of swiping through every card.
    function initJump(churches) {
        const jump = document.querySelector('.church-jump');
        const select = jump.querySelector('select');
        const place = function(church) {
            const local = (church.name.match(/^Iglesia Bautista (?:de )?(.+)$/) || [null, church.name])[1];
            const city = church.city ? church.city.split(',')[0] : '';
            return city && !city.startsWith(local) ? local + ' · ' + city : local
        };
        churches.map(function(church) {
            return [place(church), church.id]
        }).sort(function(a, b) {
            return a[0].localeCompare(b[0], 'es')
        }).forEach(function([label, id]) {
            select.add(new Option(label, id))
        });
        select.addEventListener('change', function() {
            if (!select.value) return;
            const card = document.querySelector('.church-card[data-church-id="' + select.value + '"]');
            // The Misioneros filter hides churches: show everything again before jumping.
            if (card.hidden) {
                document.querySelector('input[name=church-filter][value=all]').checked = true;
                applyDirectoryFilter('all')
            }
            selectChurch(select.value, 'link')
        });
        jump.hidden = false
    }

    function initDirectoryFilter() {
        const filter = document.querySelector('.church-filter');
        filter.hidden = !1;
        filter.addEventListener('change', function(event) {
            applyDirectoryFilter(event.target.value)
        })
    }

    function renderChurchTitle(church) {
        const parts = church.name.match(/^Iglesia Bautista (?:de )?(.+)$/);
        if (!parts) {
            return `<h3>${RIBBI.escapeHtml(church.name)}</h3>`
        }
        return `<h3 aria-label="${RIBBI.escapeHtml(church.name)}"><span class="church-card__local" aria-hidden="true">${RIBBI.escapeHtml(parts[1])}</span><span class="church-card__type" aria-hidden="true">Iglesia Bautista</span></h3>`
    }

    function renderChurchCard(church) {
        const directions = getDirectionsUrl(church);
        const phone = church.phone ? 'tel:' + church.phone.replace(/[^\d+]/g, '') : '';
        const whatsapp = church.whatsapp ? 'https://wa.me/' + church.whatsapp.replace(/\D/g, '') : '';
        const email = church.email ? 'mailto:' + church.email : '';
        const residentPastor = church.residentPastor ? CHURCH_STRINGS.residentPastor + ': ' + church.residentPastor : '';
        // A family's first contact (WhatsApp, else a call) gets a labeled button; the rest stay as icons.
        const talk = whatsapp ? { href: whatsapp, icon: 'fa-brands fa-whatsapp', label: CHURCH_STRINGS.whatsapp, external: true } : phone ? { href: phone, icon: 'fa-solid fa-phone', label: CHURCH_STRINGS.call } : null;
        const contacts = renderContactLink(getSafeUrl(church.facebook), 'fa-brands fa-facebook', CHURCH_STRINGS.facebook) + renderContactLink(getSafeUrl(church.instagram), 'fa-brands fa-instagram', CHURCH_STRINGS.instagram) + renderContactLink(getSafeUrl(church.youtube), 'fa-brands fa-youtube', CHURCH_STRINGS.youtube) + renderContactLink(getSafeUrl(church.bible), 'fa-solid fa-book-bible', CHURCH_STRINGS.bible) + renderContactLink(getSafeUrl(church.spotify), 'fa-brands fa-spotify', CHURCH_STRINGS.spotify) + renderContactLink(getSafeUrl(church.linktree), 'fa-brands fa-linktree', CHURCH_STRINGS.linktree) + (talk && talk.href === whatsapp ? '' : renderContactLink(whatsapp, 'fa-brands fa-whatsapp', CHURCH_STRINGS.whatsapp)) + (talk && talk.href === phone ? '' : renderContactLink(phone, 'fa-solid fa-phone', CHURCH_STRINGS.call)) + renderContactLink(email, 'fa-solid fa-envelope', CHURCH_STRINGS.email) + renderContactLink(getSafeUrl(church.website), 'fa-solid fa-globe', CHURCH_STRINGS.website);
        const mission = church.kind === 'mission';
        return `
      <li class="church-card${mission ? ' church-card--mission' : ''}"${mission ? ' data-kind="mission"' : ''} id="church-${RIBBI.escapeHtml(church.id)}" data-church-id="${RIBBI.escapeHtml(church.id)}">
        ${renderCover(church.photo, mission ? 'fa-earth-americas' : 'fa-church')}
        ${mission ? `<span class="church-card__badge"><i class="fa-solid fa-earth-americas" aria-hidden="true"></i>${CHURCH_STRINGS.missionary}</span>` : ''}
        ${renderChurchTitle(church)}
        ${church.city ? `<p class="church-card__place">${RIBBI.escapeHtml(church.city)}</p>` : ''}
        ${church.pastorPhoto ? `<p class="church-card__detail church-card__pastor"><img src="${RIBBI.escapeHtml(church.pastorPhoto)}" alt="" width="40" height="40" loading="lazy"><span><span class="visually-hidden">${CHURCH_STRINGS.pastor}:</span>${RIBBI.escapeHtml(church.pastor)}</span></p>` : renderChurchDetail('fa-solid fa-user', CHURCH_STRINGS.pastor, church.pastor)}
        ${residentPastor ? `<p class="church-card__detail church-card__detail--quiet"><i class="fa-solid fa-user-group" aria-hidden="true"></i><span>${RIBBI.escapeHtml(residentPastor)}</span></p>` : ''}
        ${renderChurchDetail('fa-solid fa-clock', CHURCH_STRINGS.schedule, church.schedule)}
        <div class="church-card__actions">
          ${directions ? `<a class="action-link" href="${RIBBI.escapeHtml(directions)}" target="_blank" rel="noopener">${CHURCH_STRINGS.directions}<i class="fa-solid fa-diamond-turn-right" aria-hidden="true"></i></a>` : ''}
          ${RIBBI.churchMap.hasLocation(church) ? `<button class="church-card__locate" type="button" hidden title="${CHURCH_STRINGS.showOnMap}"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i><span class="visually-hidden">${CHURCH_STRINGS.showOnMap}</span></button>` : ''}
          ${talk ? `<a class="action-link action-link--ghost church-card__talk" href="${RIBBI.escapeHtml(talk.href)}"${talk.external ? ' target="_blank" rel="noopener"' : ''}><i class="${talk.icon}" aria-hidden="true"></i>${talk.label}</a>` : ''}
        </div>
        ${contacts ? `<div class="church-card__contacts">${contacts}</div>` : ''}
      </li>
    `
    }

    function selectChurch(id, source) {
        const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
        for (const card of document.querySelectorAll('.church-card')) {
            card.classList.toggle('is-selected', card.dataset.churchId === id)
        }
        for (const markerId of Object.keys(churchMarkers)) {
            churchMarkers[markerId].setIcon(RIBBI.churchMap.icon(markerId === id, churchKinds[markerId]));
            churchMarkers[markerId].setZIndexOffset(markerId === id ? 1000 : 0)
        }
        if (source !== 'list') {
            document.querySelector('[data-church-id="' + id + '"]').scrollIntoView({
                behavior: behavior,
                block: 'nearest',
                inline: 'center'
            })
        }
        if (source !== 'map' && churchMap && churchMarkers[id]) {
            churchMap.setView(churchMarkers[id].getLatLng(), 15, {
                animate: behavior === 'smooth'
            });
            // Only the card's own pin button asks for the map; a picked or linked church must stay on its card.
            if (source === 'list') {
                churchMap.getContainer().scrollIntoView({
                    behavior: behavior,
                    block: 'nearest'
                })
            }
        }
    }

    function initChurchNav(list) {
        const nav = document.querySelector('.church-nav');
        if (!nav || list.querySelectorAll('.church-card').length < 2) {
            return
        }
        let cards = [];
        const buttons = nav.querySelectorAll('.church-nav__button');
        const count = nav.querySelector('.church-nav__count');
        const bar = nav.querySelector('.church-nav__bar span');
        const getStep = function() {
            return list.querySelector('.church-card:not([hidden])').getBoundingClientRect().width + (parseFloat(getComputedStyle(list).columnGap) || 0)
        };
        const update = function() {
            cards = list.querySelectorAll('.church-card:not([hidden])');
            if (!cards.length) {
                return
            }
            const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
            const index = atEnd ? cards.length - 1 : Math.min(cards.length - 1, Math.round(list.scrollLeft / getStep()));
            const position = CHURCH_STRINGS.position(index + 1, cards.length);
            if (position !== shown) {
                shown = position;
                count.textContent = position
            }
            bar.style.width = ((index + 1) / cards.length) * 100 + '%';
            const focused = document.activeElement;
            buttons[0].disabled = index === 0;
            buttons[1].disabled = atEnd;
            if (focused.disabled) {
                buttons[focused === buttons[0] ? 1 : 0].focus()
            }
        };
        let frame = 0;
        let shown = '';
        nav.addEventListener('click', function(event) {
            const button = event.target.closest('.church-nav__button');
            if (button) {
                list.scrollBy({
                    left: Number(button.dataset.dir) * getStep(),
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
                })
            }
        });
        list.addEventListener('scroll', function() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update)
        }, {
            passive: !0
        });
        window.addEventListener('resize', update);
        update();
        nav.hidden = !1
    }

    function distanceKm(a, b) {
        const rad = Math.PI / 180;
        const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
        return 12742 * Math.asin(Math.sqrt(h))
    }

    function initNearMe(list, items) {
        const button = document.querySelector('.church-near');
        const note = document.getElementById('church-near-note');
        if (!('geolocation' in navigator)) {
            return
        }
        const byId = Object.fromEntries(items.map(function(item) {
            return [item.id, item]
        }));
        let here = null;
        button.hidden = !1;
        note.hidden = !1;
        button.addEventListener('click', function() {
            button.disabled = !0;
            note.textContent = CHURCH_STRINGS.locating;
            navigator.geolocation.getCurrentPosition(function(position) {
                const me = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                const cards = Array.from(list.querySelectorAll('.church-card'));
                for (const card of cards) {
                    const item = byId[card.dataset.churchId];
                    card.km = RIBBI.churchMap.hasLocation(item) ? distanceKm(me, item.location) : Infinity;
                    let chip = card.querySelector('.church-card__distance');
                    if (card.km < Infinity) {
                        if (!chip) {
                            chip = document.createElement('span');
                            chip.className = 'church-card__distance';
                            card.querySelector('.church-card__cover').append(chip)
                        }
                        chip.textContent = CHURCH_STRINGS.distance(card.km)
                    }
                }
                cards.sort(function(a, b) {
                    return a.km - b.km
                });
                list.append(...cards);
                list.scrollTo({
                    left: 0,
                    top: 0
                });
                list.dispatchEvent(new Event('scroll'));
                note.textContent = CHURCH_STRINGS.sorted;
                button.disabled = !1;
                const nearest = cards.find(function(card) {
                    return !card.hidden && card.km < Infinity
                });
                if (churchMap && nearest) {
                    if (here) {
                        here.setLatLng(me)
                    } else {
                        here = L.circleMarker(me, {
                            className: 'church-map__here',
                            radius: 9
                        }).addTo(churchMap)
                    }
                    selectChurch(nearest.dataset.churchId, 'map');
                    churchMap.fitBounds(L.latLngBounds([me, churchMarkers[nearest.dataset.churchId].getLatLng()]), {
                        padding: [56, 56],
                        maxZoom: 14
                    })
                }
            }, function() {
                note.textContent = CHURCH_STRINGS.locationError;
                button.disabled = !1
            }, {
                timeout: 10000,
                maximumAge: 300000
            })
        })
    }

    function renderChurches(churches, missions) {
        const list = document.getElementById('church-list');
        list.innerHTML = churches.map(renderChurchCard).join('') + missions.map(renderMissionCard).join('');
        for (const item of churches.concat(missions)) {
            churchKinds[item.id] = item.kind || 'church'
        }
        list.addEventListener('click', function(event) {
            const button = event.target.closest('.church-card__locate');
            if (button) {
                selectChurch(button.closest('.church-card').dataset.churchId, 'list')
            }
        });
        const layout = document.querySelector('.church-finder__layout');
        layout.hidden = !1;
        try {
            const result = RIBBI.churchMap.render(document.getElementById('church-map'), churches.concat(missions), function(id) {
                selectChurch(id, 'map')
            });
            if (result) {
                churchMap = result.map;
                churchMarkers = result.markers;
                churchCluster = result.cluster
            }
        } catch (error) {
            console.error(error);
            document.getElementById('church-map').hidden = !0
        }
        layout.classList.toggle('church-finder__layout--list-only', !churchMap);
        const missionaries = churches.filter((church) => church.kind === 'mission').map((church) => church.pastor || church.name).concat(missions.map((mission) => mission.family || mission.name));
        document.getElementById('church-status').textContent = !churchMap ? RIBBI.churches.countLabel(churches.length) + ' · ' + CHURCH_STRINGS.mapUnavailable : missions.length ? CHURCH_STRINGS.count2(churches.length, missionaries.length) : CHURCH_STRINGS.count(churches.length, Object.keys(churchMarkers).length);
        for (const button of list.querySelectorAll('.church-card__locate')) {
            button.hidden = !churchMap
        }
        initChurchNav(list);
        initNearMe(list, churches.concat(missions));
        if (churches.length > 1) {
            initJump(churches)
        }
        if (missions.length) {
            initDirectoryFilter();
            const note = document.getElementById('church-missionaries');
            note.textContent = CHURCH_STRINGS.missionaries(missionaries);
            note.hidden = !1
        }
        const linkedChurch = churches.find(function(church) {
            return location.hash === '#church-' + encodeURIComponent(church.id)
        });
        if (linkedChurch) {
            selectChurch(linkedChurch.id, 'link')
        }
    }
    async function initChurchesPage() {
        const finder = document.querySelector('.church-finder');
        const status = document.getElementById('church-status');
        let churches = null;
        try {
            churches = await RIBBI.churches.list()
        } catch {
            status.textContent = CHURCH_STRINGS.error
        }
        if (churches && churches.length) {
            const missions = await RIBBI.churches.missionaries().catch(function() {
                return []
            });
            renderChurches(churches, missions)
        } else if (churches) {
            status.hidden = !0;
            document.getElementById('church-empty').hidden = !1
        }
        finder.removeAttribute('aria-busy')
    }
    RIBBI.register('page:churches', {
        init: initChurchesPage
    })
})(self.RIBBI = self.RIBBI || {})