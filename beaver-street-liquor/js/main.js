/* Beaver Street Liquor concept — vanilla ES6 IIFE */
(() => {
  'use strict';

  // Mobile menu
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-navigation');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  // Open-now status + today's hours (Flagstaff runs on America/Phoenix, no DST)
  const HOURS = { 0: [9, 20], 1: [9, 22], 2: [9, 22], 3: [9, 22], 4: [9, 23], 5: [9, 23], 6: [9, 23] };
  const fmt = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Phoenix', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
  }).formatToParts(new Date());
  const get = (t) => (parts.find((p) => p.type === t) || {}).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const now = Number(get('hour')) + Number(get('minute')) / 60;

  const status = document.querySelector('[data-open-status]');
  if (status && day > -1) {
    const [open, close] = HOURS[day];
    if (now >= open && now < close) {
      status.textContent = `Open now until ${fmt(close)}`;
      status.classList.add('is-open');
    } else {
      const next = now < open ? 'today' : 'tomorrow';
      status.textContent = `Closed now. Opens ${next} at 9 AM`;
      status.classList.add('is-closed');
    }
  }
  document.querySelectorAll('.hours-table tr[data-days]').forEach((row) => {
    if (row.dataset.days.split(',').map(Number).includes(day)) row.classList.add('is-today');
  });

  // Category tabs (WAI-ARIA tabs pattern)
  const tabs = Array.from(document.querySelectorAll('.shelf-tab'));
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  // "Order delivery" menu: close on outside click or Escape
  const orderMenus = Array.from(document.querySelectorAll('.order-menu'));
  document.addEventListener('click', (e) => {
    orderMenus.forEach((m) => { if (m.open && !m.contains(e.target)) m.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    orderMenus.forEach((m) => {
      if (m.open) { m.open = false; const s = m.querySelector('summary'); if (s) s.focus(); }
    });
  });

  // Product list: category filter + search
  const catalog = document.querySelector('.catalog');
  if (catalog) {
    const chips = Array.from(catalog.querySelectorAll('.filter-chip'));
    const groups = Array.from(catalog.querySelectorAll('.product-group'));
    const input = catalog.querySelector('[data-catalog-search]');
    const status = catalog.querySelector('[data-catalog-status]');
    const empty = catalog.querySelector('[data-catalog-empty]');
    let current = 'all';

    const apply = () => {
      const q = (input ? input.value : '').trim().toLowerCase();
      let shown = 0;
      groups.forEach((g) => {
        let inGroup = 0;
        const catOk = current === 'all' || g.dataset.cat === current;
        g.querySelectorAll('.product').forEach((p) => {
          const ok = catOk && (!q || p.dataset.name.includes(q));
          p.hidden = !ok;
          if (ok) inGroup += 1;
        });
        g.hidden = inGroup === 0;
        shown += inGroup;
      });
      if (empty) empty.hidden = shown !== 0;
      if (status) {
        const label = current === 'all' ? '' : ` in ${chips.find((c) => c.dataset.filter === current).textContent}`;
        status.textContent = `Showing ${shown} product${shown === 1 ? '' : 's'}${label}${q ? ` matching \u201c${q}\u201d` : ''}`;
      }
    };

    const choose = (cat) => {
      current = chips.some((c) => c.dataset.filter === cat) ? cat : 'all';
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === current)));
      apply();
    };

    chips.forEach((c) => c.addEventListener('click', () => {
      choose(c.dataset.filter);
      history.replaceState(null, '', current === 'all' ? location.pathname : `#cat-${current}`);
    }));
    if (input) input.addEventListener('input', apply);

    const fromHash = () => {
      const m = location.hash.match(/^#cat-([a-z]+)$/);
      if (m) choose(m[1]);
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
