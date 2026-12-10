/*
 * Leaflet map of churches (clustered) and missionaries (always separate pins, so a
 * pin in Europe is never swallowed by a church bubble), on OpenStreetMap tiles.
 * RIBBI.churchMap { hasLocation(record), icon(selected, kind), render(container, records, onSelect, options), frame(map, points, options) };
 * render returns { map, markers, cluster } or null when the map cannot be shown.
 */
(function(RIBBI) {
    'use strict';
    const STRINGS = {
        zoomIn: 'Acercar',
        zoomOut: 'Alejar',
        attribution: '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    };
    const hasLocation = (church) => Boolean(church.location) && Number.isFinite(church.location.lat) && Number.isFinite(church.location.lng);

    function icon(selected, kind) {
        const mission = kind === 'mission';
        return L.divIcon({
            className: `church-marker${mission ? ' church-marker--mission' : ''}${selected ? ' is-selected' : ''}`,
            html: `<span class="church-marker__icon"><i class="fa-solid ${mission ? 'fa-earth-americas' : 'fa-church'}" aria-hidden="true"></i></span>`,
            iconSize: selected ? [52, 52] : [44, 44]
        })
    }
    const clusterIcon = (cluster) => L.divIcon({
        className: 'church-cluster',
        html: `<span>${cluster.getChildCount()}</span>`,
        iconSize: [48, 48]
    });

    function render(container, churches, onSelect, options) {
        const located = churches.filter(hasLocation);
        if (typeof L === 'undefined' || !L.markerClusterGroup || !located.length) {
            container.hidden = !0;
            return null
        }
        const map = L.map(container, Object.assign({
            scrollWheelZoom: !1,
            zoomSnap: 0.25
        }, options, {
            zoomControl: !1
        }));
        map.attributionControl.setPrefix(!1);
        map.attributionControl.setPosition('bottomleft');
        const cluster = L.markerClusterGroup({
            showCoverageOnHover: !1,
            maxClusterRadius: 48,
            iconCreateFunction: clusterIcon
        });
        const markers = {};
        if (!options || options.zoomControl !== !1) {
            L.control.zoom({
                position: 'bottomright',
                zoomInTitle: STRINGS.zoomIn,
                zoomOutTitle: STRINGS.zoomOut
            }).addTo(map)
        }
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            crossOrigin: !0,
            maxZoom: 19,
            noWrap: !0,
            bounds: [
                [-85.0511, -180],
                [85.0511, 180]
            ],
            attribution: STRINGS.attribution
        }).addTo(map);
        for (const church of located) {
            markers[church.id] = L.marker([church.location.lat, church.location.lng], {
                icon: icon(!1, church.kind),
                title: church.name
            }).on('click', () => onSelect(church.id)).addTo(church.kind === 'mission' ? map : cluster)
        }
        cluster.addTo(map);
        frame(map, located.map((church) => church.location));
        const world = L.latLngBounds([-85.0511, -180], [85.0511, 180]);
        const lockView = () => {
            if (!map.getSize().x) return;
            map.setMinZoom(Math.max(map.getBoundsZoom(world), 0));
            map.setMaxBounds(world.pad(0.12));
            map.options.maxBoundsViscosity = 1
        };
        lockView();
        map.on('resize', lockView);
        return {
            map,
            markers,
            cluster
        }
    }
    // Most churches are in the Americas: open on that band, so they are not specks on a world map.
    // Churches and missionaries elsewhere stay one zoom-out (or the Misioneros filter) away.
    const inAmericas = (point) => point.lng < -60 && point.lng > -125;

    function frame(map, points, options) {
        const near = points.filter(inAmericas);
        map.fitBounds(L.latLngBounds((near.length ? near : points).map((point) => [point.lat, point.lng])), Object.assign({
            padding: [32, 32]
        }, options))
    }
    RIBBI.churchMap = {
        hasLocation,
        icon,
        render,
        frame
    }
})(self.RIBBI = self.RIBBI || {})