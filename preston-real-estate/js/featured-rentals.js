/**
 * Homepage featured rentals
 *
 * Catalog: PRESTON_RENTALS holds the real vacation-rental listings already
 * used on this concept (same copy, photos, facts, and availability links as
 * the static cards). Do not add invented properties here.
 *
 * Editor override (homepage #featured-rental-grid):
 *   data-featured-mode="auto"     Default. Ignore pins and rotate.
 *   data-featured-mode="pinned"   Honor data-pinned-rentals.
 *   data-pinned-rentals=""        Empty by default.
 *
 * You can also set window.PRESTON_FEATURED_RENTALS before this file loads:
 *   { mode: 'auto', pinnedRentals: [] }
 * Data attributes on the grid win over that object, so a WordPress block or
 * ACF field can print the same two attributes later.
 *
 * Selection (always 6 distinct cards when the pool has at least 6 homes):
 *   - mode "auto", or pinned mode with an empty list:
 *       shuffle the full pool and show 6 homes. Order changes on each load.
 *       When the pool is larger than 6, a different subset appears as well.
 *   - mode "pinned" with IDs:
 *       valid unique IDs appear first, in the listed order.
 *       If fewer than 6 are pinned, remaining slots are filled automatically
 *       from the unpinned homes (shuffled).
 *       If 6 or more are pinned, the first 6 valid unique IDs are shown.
 *       Unknown IDs are skipped. Slugs (28-concord-ave) and unit IDs (411B)
 *       are both accepted.
 *   - JavaScript disabled: the six cards already in index.html stay visible.
 *
 * WordPress: keep this catalog (or replace it with a rentals query) and map
 * the homepage Featured Rentals block fields to mode + pinnedRentals.
 */
(function () {
  var FEATURED_COUNT = 6;
  var CTA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var DELAYS = ['d0', 'd1', 'd2'];

  /* Real listings from this concept only. IDs are stable slugs for pinning. */
  var PRESTON_RENTALS = [
    {
      id: '28-concord-ave',
      unit: '411B',
      name: '28 Concord Avenue',
      area: 'Hampton Island Section',
      tag: 'Oceanfront',
      desc: 'Oceanfront contemporary with a large private deck on the sand, central air and a king primary suite.',
      facts: ['3 BR', 'Sleeps 7', 'Unit 411B'],
      img600: 'img/rental-28-concord-ave-600.webp',
      img900: 'img/rental-28-concord-ave-900.webp',
      alt: 'Exterior of 28 Concord Avenue, a Preston vacation rental in Hampton Island Section'
    },
    {
      id: '30-concord-ave',
      unit: '413B',
      name: '30 Concord Avenue',
      area: 'Hampton Island Section',
      tag: 'Beachfront',
      desc: 'Single-family beachfront cottage with a porch right on the sand, washer/dryer and Wi-Fi.',
      facts: ['2 BR', 'Sleeps 5', 'Unit 413B'],
      img600: 'img/rental-30-concord-ave-600.webp',
      img900: 'img/rental-30-concord-ave-900.webp',
      alt: 'Exterior of 30 Concord Avenue, a Preston vacation rental in Hampton Island Section'
    },
    {
      id: 'brigadoon-22-epping-ave',
      unit: '059B',
      name: 'The Brigadoon · 22 Epping Ave',
      area: 'Hampton Island Section',
      tag: 'River view',
      desc: 'Single-family cottage looking out on the Hampton River and bridge, with two decks and an outside shower.',
      facts: ['2 BR', 'Sleeps 4', 'Unit 059B'],
      img600: 'img/rental-brigadoon-22-epping-ave-600.webp',
      img900: 'img/rental-brigadoon-22-epping-ave-900.webp',
      alt: 'Exterior of The Brigadoon · 22 Epping Ave, a Preston vacation rental in Hampton Island Section'
    },
    {
      id: '99-ocean-drive',
      unit: '396',
      name: '99 Ocean Drive',
      area: 'Seabrook Beach',
      tag: 'Waterfront',
      desc: 'Waterfront house with ocean views, two full baths and a washer and dryer.',
      facts: ['4 BR', 'Sleeps 8', 'Unit 396'],
      img600: 'img/rental-99-ocean-drive-600.webp',
      img900: 'img/rental-99-ocean-drive-900.webp',
      alt: 'Exterior of 99 Ocean Drive, a Preston vacation rental in Seabrook Beach'
    },
    {
      id: '5-perkins-rd-rye',
      unit: '071B',
      name: '5 Perkins Road',
      area: 'Rye',
      tag: 'Ocean views',
      desc: 'Single-family cottage with ocean views, a large front porch, a nice yard and parking for four cars.',
      facts: ['4 BR', 'Sleeps 9', 'Unit 071B'],
      img600: 'img/rental-5-perkins-rd-rye-600.webp',
      img900: 'img/rental-5-perkins-rd-rye-900.webp',
      alt: 'Exterior of 5 Perkins Road, a Preston vacation rental in Rye'
    },
    {
      id: '30-island-path',
      unit: '543B',
      name: '30 Island Path',
      area: 'Hampton Main Beach',
      tag: 'Big groups',
      desc: 'Six-bedroom cottage in the heart of Hampton Beach, a walk to the sand near the Marine Memorial.',
      facts: ['6 BR', 'Sleeps 12', 'Unit 543B'],
      img600: 'img/rental-30-island-path-600.webp',
      img900: 'img/rental-30-island-path-900.webp',
      alt: 'Exterior of 30 Island Path, a Preston vacation rental in Hampton Main Beach'
    }
  ];

  window.PRESTON_RENTALS = PRESTON_RENTALS;
  if (!window.PRESTON_FEATURED_RENTALS) {
    window.PRESTON_FEATURED_RENTALS = { mode: 'auto', pinnedRentals: [] };
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function normalizeId(value) {
    return String(value || '').trim().toLowerCase();
  }

  function findRental(token) {
    var key = normalizeId(token);
    if (!key) return null;
    for (var i = 0; i < PRESTON_RENTALS.length; i++) {
      var rental = PRESTON_RENTALS[i];
      if (normalizeId(rental.id) === key || normalizeId(rental.unit) === key) {
        return rental;
      }
    }
    return null;
  }

  function parsePinned(raw) {
    if (Array.isArray(raw)) return raw;
    if (raw == null || raw === '') return [];
    return String(raw).split(/[\s,]+/).filter(Boolean);
  }

  function readConfig(grid) {
    var defaults = window.PRESTON_FEATURED_RENTALS || {};
    var mode = (grid.getAttribute('data-featured-mode') || defaults.mode || 'auto').toLowerCase();
    var pinned = grid.hasAttribute('data-pinned-rentals')
      ? parsePinned(grid.getAttribute('data-pinned-rentals'))
      : parsePinned(defaults.pinnedRentals);
    if (mode !== 'pinned') mode = 'auto';
    return { mode: mode, pinnedRentals: pinned };
  }

  function uniqueRentals(tokens) {
    var seen = {};
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var rental = typeof tokens[i] === 'object' ? tokens[i] : findRental(tokens[i]);
      if (!rental || seen[rental.id]) continue;
      seen[rental.id] = true;
      out.push(rental);
    }
    return out;
  }

  function selectFeatured(config) {
    var count = Math.min(FEATURED_COUNT, PRESTON_RENTALS.length);
    var pinned = config.mode === 'pinned' ? uniqueRentals(config.pinnedRentals) : [];
    if (pinned.length >= count) return pinned.slice(0, count);

    var pinnedIds = {};
    pinned.forEach(function (rental) { pinnedIds[rental.id] = true; });
    var rest = shuffle(PRESTON_RENTALS.filter(function (rental) {
      return !pinnedIds[rental.id];
    }));
    return pinned.concat(rest).slice(0, count);
  }

  function cardHtml(rental, index) {
    var facts = rental.facts.map(function (fact) {
      return '<li>' + escapeHtml(fact) + '</li>';
    }).join('');
    return (
      '<article class="rental reveal ' + DELAYS[index % DELAYS.length] + '" data-rental-id="' + escapeHtml(rental.id) + '">' +
        '<a class="rental-link" href="vacation-rentals.html#availability" aria-label="Check availability for ' + escapeHtml(rental.name) + ', ' + escapeHtml(rental.area) + '">' +
          '<figure class="rental-media">' +
            '<img src="' + escapeHtml(rental.img600) + '" srcset="' + escapeHtml(rental.img600) + ' 600w, ' + escapeHtml(rental.img900) + ' 900w" sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 92vw" width="600" height="450" loading="lazy" decoding="async" alt="' + escapeHtml(rental.alt) + '">' +
            '<span class="rental-tag">' + escapeHtml(rental.tag) + '</span>' +
          '</figure>' +
          '<div class="rental-body">' +
            '<p class="rental-area">' + escapeHtml(rental.area) + '</p>' +
            '<h3>' + escapeHtml(rental.name) + '</h3>' +
            '<p class="rental-desc">' + escapeHtml(rental.desc) + '</p>' +
            '<ul class="rental-facts">' + facts + '</ul>' +
            '<span class="rental-cta">Check availability ' + CTA_SVG + '</span>' +
          '</div>' +
        '</a>' +
      '</article>'
    );
  }

  function render() {
    var grid = document.getElementById('featured-rental-grid');
    if (!grid) return;
    var selected = selectFeatured(readConfig(grid));
    if (!selected.length) return;
    grid.innerHTML = selected.map(cardHtml).join('');
    grid.setAttribute('data-featured-ids', selected.map(function (rental) {
      return rental.id;
    }).join(','));
  }

  window.PrestonFeaturedRentals = {
    select: selectFeatured,
    render: render,
    catalog: PRESTON_RENTALS
  };

  render();
})();
