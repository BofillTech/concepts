(function () {
  'use strict';

  /* Portfolio data — from crystalblueusvi.com Commercial, Development and Leasing pages (Dec 2026).
     Pin positions are approximate; confirm rooftops with Crystal Blue before launch. */
  var BUILDINGS = [
    { id: 'cornerstore', name: 'Cornerstore Building', short: 'Cornerstore', addr: '1 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34178, -64.93078], dir: 'right',
      units: [{ u: '1C', sf: 3150, type: 'Full build-out', use: 'Office' }, { u: '2A', sf: 2432, type: 'Partial build-out', use: 'Retail', note: 'can be split' }] },
    { id: 'big-house', name: 'Big House', short: 'Big House', addr: '6/7 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34196, -64.93132], dir: 'bottom',
      units: [], blurb: 'Office space available. Ask our leasing team for current suites.' },
    { id: 'topa', name: 'TOPA Building', short: 'TOPA', addr: '18 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34196, -64.93212], dir: 'bottom',
      units: [{ u: '8–12', sf: 2748, type: 'Full build-out', use: 'Office or residential' }] },
    { id: 'royal-dane', name: 'Royal Dane Mall', short: 'Royal Dane Mall', addr: "Queen's Quarter", quarter: "Queen's Quarter", status: 'development', ll: [18.34152, -64.93198], dir: 'bottom', units: [] },
    { id: '21-drons', name: '21 Drons', short: '21 Drons', addr: '21 Dronningens Gade', quarter: "Queen's Quarter", status: 'development', ll: [18.34203, -64.93250], dir: 'top', units: [] },
    { id: 'intl-plaza', photo: 'img/crystal_blue_operations_cm_caron_building_international_plaza.jpg', name: 'International Plaza', short: 'International Plaza', addr: "Queen's Quarter waterfront", quarter: "Queen's Quarter", status: 'development', ll: [18.34118, -64.93252], dir: 'bottom', units: [] },
    { id: 'palm-passage', photo: 'img/crystal_blue_operations_palm_passage_24_dronningens_gade.jpg', name: 'Palm Passage', short: 'Palm Passage', addr: '24 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34164, -64.93282], dir: 'bottom',
      units: [
        { u: 'A2', sf: 1163, type: 'Turnkey', use: 'Retail' }, { u: 'A4/A5', sf: 750, type: 'Turnkey', use: 'Retail' },
        { u: 'A9-a', sf: 504, type: 'Partial build-out', use: 'Retail' }, { u: 'A10/A10a', sf: 1526, type: 'Turnkey', use: 'Retail' },
        { u: 'A11', sf: 883, type: 'Partial build-out', use: 'Retail' }, { u: 'A13', sf: 1231, type: 'Turnkey', use: 'Retail' },
        { u: 'A15', sf: 1178, type: 'Turnkey', use: 'Retail' }] },
    { id: 'creques', name: "Creque's Alley", short: "Creque's Alley", addr: '29/30 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34200, -64.93330], dir: 'right',
      units: [{ u: 'A8', sf: 1986, type: 'Turnkey', use: 'Retail' }, { u: 'B', sf: 2635, type: 'Full build-out', use: 'Retail or restaurant' }] },
    { id: 'curacao', name: 'Curacao Gade', short: 'Curacao Gade', addr: 'Curacao Gade', quarter: 'Crown Prince Quarter', status: 'available', ll: [18.34162, -64.93352], dir: 'left',
      units: [{ u: 'Various', sf: 0, type: 'Full build-out', use: 'Multiple use' }] },
    { id: 'raadets', name: 'Raadets Gade', short: 'Raadets Gade', addr: '32 Dronningens Gade', quarter: "Queen's Quarter", status: 'available', ll: [18.34212, -64.93372], dir: 'top',
      units: [{ u: 'VIII & VIII-A', sf: 2770, type: 'Turnkey', use: 'Retail' }, { u: 'VII-B', sf: 1579, type: 'Full build-out', use: 'Retail or restaurant' }] },
    { id: 'hibiscus', name: 'Hibiscus Alley', short: 'Hibiscus Alley', addr: '34/35 Dronningens Gade', quarter: "Queen's Quarter", status: 'leased', ll: [18.34182, -64.93408], dir: 'top', units: [] },
    { id: 'diamond', name: 'Diamond Center', short: 'Diamond Center', addr: '36 Dronningens Gade', quarter: "Queen's Quarter", status: 'leased', ll: [18.34222, -64.93432], dir: 'left', units: [] },
    { id: 'bakery', name: 'Bakery Square', short: 'Bakery Square', addr: '1, 2, 3 & 4 Wimmelskafts Gade', quarter: "Queen's Quarter", status: 'leased', ll: [18.34270, -64.93318], dir: 'top', units: [] },
    { id: 'bernes', photo: 'img/crystal_blue_operations_bernes_alley_parking.jpg', name: "Berne's Alley", short: "Berne's Alley", addr: '69 Kronprindsens Gade', quarter: 'Crown Prince Quarter', status: 'available', ll: [18.34262, -64.93598], dir: 'top',
      units: [{ u: 'Various', sf: 0, type: 'Full build-out', use: 'Retail, restaurant & office', note: 'opens September', later: true }] },
    { id: 'continental', photo: 'img/crystal_blue_operations_continental_building_48_norre_gade.jpg', name: 'Continental Building', short: 'Continental', addr: '48 Norre Gade', quarter: "Kongen's Quarter", status: 'leased', ll: [18.34252, -64.92985], dir: 'top', units: [] },
    { id: 'bankhaus', name: 'Bankhaus', short: 'Bankhaus', addr: "Kongen's Quarter", quarter: "Kongen's Quarter", status: 'development', ll: [18.34228, -64.93040], dir: 'top', units: [] },
    { id: 'crown-house', name: 'Crown House', short: 'Crown House', addr: "Kongen's Quarter", quarter: "Kongen's Quarter", status: 'development', ll: [18.34282, -64.93062], dir: 'top', units: [] }
  ];

  var STATUS_LABEL = { available: 'Space available now', leased: 'Fully leased', development: 'In development' };
  var INQUIRE = '#inquire';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sf(n) { return n ? n.toLocaleString('en-US') : 'Various'; }

  /* ---------- nav ---------- */
  var toggle = document.querySelector('.js-nav-toggle');
  var nav = document.querySelector('.main-navigation');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- building list + detail panel ---------- */
  var listEl = document.querySelector('.js-building-list');
  var detailEl = document.querySelector('.js-building-detail');
  var markers = {};
  var map = null;
  var currentFilter = 'all';
  var DEFAULT_VIEW = null;

  function unitCount(b) { return b.units.length ? b.units.length + (b.units.length === 1 ? ' space' : ' spaces') : (b.status === 'available' ? 'Ask' : ''); }

  listEl.innerHTML = BUILDINGS.map(function (b) {
    return '<li data-status="' + b.status + '"><button class="building-list__btn" type="button" data-id="' + b.id + '">' +
      '<span class="pin pin--' + b.status + '" aria-hidden="true"></span>' +
      '<span class="building-list__name">' + esc(b.name) + '</span>' +
      '<span class="building-list__meta">' + esc(unitCount(b)) + '</span></button></li>';
  }).join('');

  function renderDetail(b) {
    var units = b.units.length
      ? '<ul class="detail__units">' + b.units.map(function (u) {
          return '<li><b>Unit ' + esc(u.u) + '</b><span class="detail__sf">' + sf(u.sf) + (u.sf ? ' sq ft' : '') + '</span>' +
            '<span>' + esc(u.type) + ' · ' + esc(u.use) + (u.note ? ' · ' + esc(u.note) : '') + '</span></li>';
        }).join('') + '</ul>'
      : '<p>' + esc(b.blurb || (b.status === 'development'
          ? 'This building is being redeveloped. Join the pre-leasing list to hear about spaces first.'
          : 'This building is fully leased today. Ask us to notify you when a space opens.')) + '</p>';
    detailEl.innerHTML =
      '<button class="detail__back js-detail-back" type="button">← All buildings</button>' +
      (b.photo ? '<img class="detail__photo" src="' + esc(b.photo) + '" alt="' + esc(b.name) + '" width="640" height="360">' : '') +
      '<h3 class="detail__title">' + esc(b.name) + '</h3>' +
      '<p class="detail__addr">' + esc(b.addr) + ' · ' + esc(b.quarter) + '</p>' +
      '<p class="detail__status"><span class="pin pin--' + b.status + '" aria-hidden="true"></span>' + STATUS_LABEL[b.status] + '</p>' +
      units +
      '<a class="btn btn--primary" href="' + INQUIRE + '">' + (b.status === 'available' ? 'Inquire about ' : 'Get updates on ') + esc(b.short) + '</a>';
    listEl.hidden = true;
    detailEl.hidden = false;
    var back = detailEl.querySelector('.js-detail-back');
    back.addEventListener('click', showList);
    back.focus();
  }

  function showList() {
    detailEl.hidden = true;
    listEl.hidden = false;
    Object.keys(markers).forEach(function (id) { markers[id].dot.classList.remove('is-selected'); });
    if (map && DEFAULT_VIEW) map.flyToBounds(DEFAULT_VIEW, { padding: [36, 36], duration: .8 });
  }

  function selectBuilding(id) {
    var b = BUILDINGS.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    renderDetail(b);
    Object.keys(markers).forEach(function (k) { markers[k].dot.classList.toggle('is-selected', k === id); });
    if (map) map.flyTo(b.ll, 19, { duration: .8 });
  }

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.building-list__btn');
    if (btn) selectBuilding(btn.getAttribute('data-id'));
  });

  /* ---------- map filters ---------- */
  function applyMapFilter(f) {
    currentFilter = f;
    BUILDINGS.forEach(function (b) {
      var show = f === 'all' || b.status === f;
      var li = listEl.querySelector('[data-id="' + b.id + '"]').parentNode;
      li.classList.toggle('is-hidden', !show);
      var m = markers[b.id];
      if (m) {
        m.dot.classList.toggle('is-hidden', !show);
        var tip = m.marker.getTooltip();
        if (tip && tip.getElement()) tip.getElement().classList.toggle('is-hidden', !show);
      }
    });
  }
  document.querySelectorAll('.js-map-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.js-map-filter').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      applyMapFilter(btn.getAttribute('data-filter'));
    });
  });

  /* ---------- aerial map ---------- */
  if (window.L) {
    var bounds = L.latLngBounds(BUILDINGS.map(function (b) { return b.ll; }));
    DEFAULT_VIEW = bounds;
    map = L.map('property-map', {
      scrollWheelZoom: false,
      zoomSnap: 0.25,
      maxZoom: 19,
      minZoom: 15,
      maxBounds: bounds.pad(2.5),
      attributionControl: true
    }).fitBounds(bounds, { padding: [36, 36] });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics'
    }).addTo(map);

    if (L.heatLayer) {
      var pts = BUILDINGS.map(function (b) {
        var total = b.units.reduce(function (s, u) { return s + (u.sf || 1500); }, 0);
        return [b.ll[0], b.ll[1], Math.max(.45, Math.min(1, total / 9000 + .45))];
      });
      L.heatLayer(pts, {
        radius: 55, blur: 40, maxZoom: 17, minOpacity: .35,
        gradient: { 0.2: '#1fb6d9', 0.45: '#41e0b0', 0.7: '#ffd54a', 1: '#ff4d3d' }
      }).addTo(map);
    }

    BUILDINGS.forEach(function (b) {
      var icon = L.divIcon({ className: 'map-dot map-dot--' + b.status, iconSize: [20, 20], iconAnchor: [10, 10] });
      var marker = L.marker(b.ll, { icon: icon, title: b.name, keyboard: true, riseOnHover: true }).addTo(map);
      var offsets = { top: [0, -12], bottom: [0, 12], left: [-12, 0], right: [12, 0] };
      marker.bindTooltip(esc(b.short), {
        permanent: true, direction: b.dir, offset: offsets[b.dir],
        className: 'bldg-label bldg-label--' + b.status
      });
      marker.on('click', function () { selectBuilding(b.id); });
      markers[b.id] = { marker: marker, dot: marker.getElement() };
    });

    var canvas = document.getElementById('property-map');
    function syncLabels() {
      canvas.classList.toggle('labels-off', map.getSize().x < 640 && map.getZoom() < 18);
    }
    map.on('zoomend resize', syncLabels);
    syncLabels();

    map.on('click', function () { map.scrollWheelZoom.enable(); });
    map.on('mouseout', function () { map.scrollWheelZoom.disable(); });
  }

  /* ---------- spaces grid ---------- */
  function matchesUse(u, want) {
    u = u.toLowerCase();
    return u.indexOf(want.toLowerCase()) !== -1 || u === 'multiple use';
  }
  var grid = document.querySelector('.js-space-grid');
  var spaces = [];
  BUILDINGS.forEach(function (b) { b.units.forEach(function (u) { spaces.push({ b: b, u: u }); }); });
  spaces.sort(function (a, z) { return (z.u.type === 'Turnkey') - (a.u.type === 'Turnkey') || z.u.sf - a.u.sf; });

  grid.innerHTML = spaces.map(function (s) {
    var turnkey = s.u.type === 'Turnkey';
    return '<li class="space-card" data-use="' + esc(s.u.use) + '" data-type="' + esc(s.u.type) + '">' +
      '<span class="space-card__bldg">' + esc(s.b.name) + ' · Unit ' + esc(s.u.u) + '</span>' +
      '<span class="space-card__size">' + sf(s.u.sf) + (s.u.sf ? ' <small>sq ft</small>' : ' <small>sizes</small>') + '</span>' +
      '<span>' + esc(s.b.addr) + '</span>' +
      '<ul class="space-card__tags"><li' + (turnkey ? ' class="is-turnkey"' : '') + '>' + esc(s.u.type) + '</li><li>' + esc(s.u.use) + '</li>' +
      (s.u.note ? '<li>' + esc(s.u.note) + '</li>' : '') + (s.u.later ? '' : '<li>Available now</li>') + '</ul>' +
      '<a class="space-card__link js-space-map" href="#map" data-id="' + s.b.id + '">See it on the map →</a></li>';
  }).join('');

  grid.addEventListener('click', function (e) {
    var link = e.target.closest('.js-space-map');
    if (link) selectBuilding(link.getAttribute('data-id'));
  });

  document.querySelectorAll('.js-space-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var use = btn.getAttribute('data-use');
      document.querySelectorAll('.js-space-filter').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      grid.querySelectorAll('.space-card').forEach(function (card) {
        var show = use === 'all' ||
          (use === 'Turnkey' ? card.getAttribute('data-type') === 'Turnkey' : matchesUse(card.getAttribute('data-use'), use));
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- space-type cards ---------- */
  document.querySelectorAll('.js-type-count').forEach(function (el) {
    var want = el.getAttribute('data-use');
    el.textContent = String(spaces.filter(function (x) { return matchesUse(x.u.use, want); }).length);
  });
  document.querySelectorAll('.js-type-link').forEach(function (link) {
    link.addEventListener('click', function () {
      var btn = document.querySelector('.js-space-filter[data-use="' + link.getAttribute('data-use') + '"]');
      if (btn) btn.click();
    });
  });

  /* ---------- inquiry form (concept: no backend) ---------- */
  var form = document.querySelector('.js-inquiry');
  var status = document.querySelector('.js-inquiry-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { status.textContent = 'Please add your name and a valid email.'; return; }
      status.textContent = 'Thanks! In the live site this goes straight to the Crystal Blue leasing team.';
      form.reset();
    });
  }

  var y = document.querySelector('.js-year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
