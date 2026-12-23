/* Map shared by Inicio and Iglesias. Churches and missionaries cluster separately. */
(function (RIBBI) {
  'use strict';
  const STRINGS = {
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    attribution:
      '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  };
  const hasLocation = (church) =>
    Boolean(church.location) && Number.isFinite(church.location.lat) && Number.isFinite(church.location.lng);

  function icon(selected, kind, title = '') {
    const mission = kind === 'mission';
    return L.divIcon({
      className: `church-marker${mission ? ' church-marker--mission' : ''}${selected ? ' is-selected' : ''}`,
      html:
        `<span class="church-marker__icon">${RIBBI.icon(mission ? 'mission' : 'church')}</span>` +
        (selected
          ? `<span class="church-marker__name">${RIBBI.escapeHtml(title.replace(/^Iglesia Bautista (?:de )?/, ''))}</span>`
          : ''),
      iconSize: [44, 44],
      iconAnchor: [22, 44]
    });
  }

  const clusterRadius = 52;
  function group(mission) {
    return L.markerClusterGroup({
      showCoverageOnHover: false,
      animate: false,
      maxClusterRadius: clusterRadius,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: mission ? 'church-cluster church-cluster--mission' : 'church-cluster',
          html: `<span>${cluster.getChildCount()}</span>`,
          iconSize: [48, 48]
        })
    });
  }

  function render(container, churches, onSelect, options) {
    const located = churches.filter(hasLocation);
    if (typeof L === 'undefined' || !L.markerClusterGroup || !located.length) {
      container.hidden = true;
      return null;
    }
    const world = L.latLngBounds([-85.0511, -180], [85.0511, 180]);
    const map = L.map(
      container,
      Object.assign(
        { scrollWheelZoom: false, zoomSnap: 0.25, maxBoundsViscosity: 1, bounceAtZoomLimits: false },
        options,
        { zoomControl: false }
      )
    );
    map.attributionControl.setPrefix(false);
    map.attributionControl.setPosition('bottomleft');
    const layers = L.layerGroup().addTo(map);
    const markers = {};
    if (!options || options.zoomControl !== false) {
      L.control
        .zoom({ position: 'bottomright', zoomInTitle: STRINGS.zoomIn, zoomOutTitle: STRINGS.zoomOut })
        .addTo(map);
    }
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      crossOrigin: true,
      maxZoom: 19,
      noWrap: true,
      bounds: world,
      attribution: STRINGS.attribution
    }).addTo(map);
    for (const church of located) {
      markers[church.id] = L.marker([church.location.lat, church.location.lng], {
        icon: icon(false, church.kind),
        title: church.name
      }).on('click', () => onSelect(church.id));
    }
    // MarkerCluster 1.5.3 skips isolated pins at fractional minimum zooms: cluster only points that can meet.
    let visible = located;
    function drawPins() {
      layers.clearLayers();
      const zoom = Math.floor(map.getMinZoom());
      for (const mission of [false, true]) {
        const records = visible.filter((record) => (record.kind === 'mission') === mission);
        const points = records.map((record) => map.project(record.location, zoom));
        const clustered = group(mission);
        records.forEach((record, index) => {
          const nearby = points.some(
            (point, other) => index !== other && point.distanceTo(points[index]) < clusterRadius
          );
          markers[record.id].addTo(nearby ? clustered : layers);
        });
        layers.addLayer(clustered);
      }
    }
    function filter(matches) {
      visible = located.filter((record) => matches(record.id));
      drawPins();
    }
    // Fit the longer side inside the tile world, from zoom zero so a rotation can lower the previous minimum.
    const lockView = () => {
      const { x, y } = map.getSize();
      if (!x || !y) return;
      const step = map.options.zoomSnap;
      const size = map.getPixelWorldBounds(0).getSize().x;
      // One pixel per edge: Leaflet rounds pixels.
      const zoom = map.getScaleZoom(Math.max(x, y) / (size - 2), 0);
      const minimum = Math.max(0, Math.ceil(zoom / step) * step);
      if (minimum !== map.getMinZoom()) {
        // Finish the resize now, or a pending zoom undoes a filter change.
        const current = map.getZoom();
        if (current != null && current < minimum) map.setZoom(minimum, { animate: false });
        map.setMinZoom(minimum);
        if (current != null) drawPins();
      }
    };
    const edge = map.getPixelWorldBounds(0).max.subtract([1, 1]);
    map.setMaxBounds([map.unproject([1, 1], 0), map.unproject(edge, 0)]);
    lockView();
    map.on('resize', lockView);
    frame(
      map,
      located.map((church) => church.location)
    );
    drawPins();
    return { map, markers, filter };
  }
  // Most churches are in the Americas; the rest stay one zoom-out (or the Misioneros filter) away.
  const inAmericas = (point) => point.lng < -60 && point.lng > -125;

  function frame(map, points, options, worldwide = false) {
    if (!points.length) return;
    const near = worldwide ? points : points.filter(inAmericas);
    map.fitBounds(
      L.latLngBounds((near.length ? near : points).map((point) => [point.lat, point.lng])),
      Object.assign({ paddingTopLeft: [36, 58], paddingBottomRight: [46, 62] }, options)
    );
  }
  RIBBI.churchMap = { hasLocation, icon, render, frame };
})((self.RIBBI = self.RIBBI || {}));
