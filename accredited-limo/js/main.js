/* Accredited Limousine Service — site behavior (vanilla ES6, no dependencies) */
(function () {
  'use strict';

  var dataLayer = (window.dataLayer = window.dataLayer || []);
  function track(event, params) {
    var payload = { event: event };
    if (params) { Object.keys(params).forEach(function (k) { payload[k] = params[k]; }); }
    dataLayer.push(payload);
  }

  /* ---- Navigation ---- */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('primary-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.classList.toggle('is-open', !open);
    });
  }
  document.querySelectorAll('.menu-item__toggle').forEach(function (btn) {
    var sub = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (sub) { sub.classList.toggle('is-open', !open); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    document.querySelectorAll('.menu-item__toggle[aria-expanded="true"]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      var sub = document.getElementById(btn.getAttribute('aria-controls'));
      if (sub) { sub.classList.remove('is-open'); }
      btn.focus();
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.menu-item__toggle[aria-expanded="true"]').forEach(function (btn) {
      if (!btn.parentElement.contains(e.target)) {
        btn.setAttribute('aria-expanded', 'false');
        var sub = document.getElementById(btn.getAttribute('aria-controls'));
        if (sub) { sub.classList.remove('is-open'); }
      }
    });
  });

  /* ---- Live New York time (the "a real person answers" clock) ---- */
  var clocks = document.querySelectorAll('.js-ny-time');
  function tick() {
    var t;
    try {
      t = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date());
    } catch (err) { t = ''; }
    clocks.forEach(function (el) { el.textContent = t; });
  }
  if (clocks.length) { tick(); setInterval(tick, 15000); }

  /* ---- Year ---- */
  document.querySelectorAll('.js-year').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---- Tracking hooks (no personal data, no trip details) ---- */
  document.querySelectorAll('.js-call').forEach(function (a) {
    a.addEventListener('click', function () { track('click_call', { phone_number: a.getAttribute('data-number') }); });
  });
  document.querySelectorAll('.js-book').forEach(function (a) {
    a.addEventListener('click', function () { track('click_book'); });
  });
  document.querySelectorAll('.js-outbound-hv').forEach(function (a) {
    a.addEventListener('click', function () { track('outbound_hudson_valley'); });
  });
  var FIELD_MESSAGES = {
    service: 'Choose a service type.',
    pickup: 'Enter a pickup address, airport, or venue.',
    dropoff: 'Enter a drop-off address or airport.',
    date: 'Choose a date.',
    time: 'Choose a pickup time.',
    passengers: 'Enter how many passengers.',
    name: 'Enter your name.',
    phone: 'Enter a phone number so dispatch can reach you.',
    email: 'Enter an email address like name@example.com.',
    event_date: 'Choose a date.',
    guests: 'Enter how many guests.',
    location: 'Enter the ceremony or reception location.'
  };

  function messageFor(el) {
    if (el.validity.valueMissing) {
      return FIELD_MESSAGES[el.name] || (el.tagName === 'SELECT' ? 'Choose an option.' : 'Fill in this field.');
    }
    if (el.validity.typeMismatch && el.type === 'email') {
      return 'Enter an email address like name@example.com.';
    }
    if ((el.name === 'passengers' || el.name === 'guests') && (el.validity.rangeUnderflow || el.validity.badInput)) {
      return 'Enter at least 1.';
    }
    if ((el.name === 'passengers' || el.name === 'guests') && el.validity.rangeOverflow) {
      return 'Enter 500 or fewer.';
    }
    if (el.type === 'date' && el.validity.rangeUnderflow) {
      return 'Choose today or a later date.';
    }
    return 'Check this field.';
  }

  function clearFieldError(el) {
    if (!el || !el.setCustomValidity) { return; }
    el.setCustomValidity('');
    el.removeAttribute('aria-invalid');
    el.classList.remove('is-invalid');
    var err = el.id ? document.getElementById(el.id + '-error') : null;
    if (err) { err.hidden = true; err.textContent = ''; }
    if ('describedBase' in el.dataset) {
      if (el.dataset.describedBase) { el.setAttribute('aria-describedby', el.dataset.describedBase); }
      else { el.removeAttribute('aria-describedby'); }
    }
  }

  function showFieldError(el) {
    if (!el || !el.id || !el.setCustomValidity) { return; }
    var msg = messageFor(el);
    el.setCustomValidity(msg);
    el.setAttribute('aria-invalid', 'true');
    el.classList.add('is-invalid');
    if (!('describedBase' in el.dataset)) {
      el.dataset.describedBase = el.getAttribute('aria-describedby') || '';
    }
    var err = document.getElementById(el.id + '-error');
    if (!err) {
      err = document.createElement('span');
      err.className = 'field__error';
      err.id = el.id + '-error';
      el.insertAdjacentElement('afterend', err);
    }
    err.hidden = false;
    err.textContent = msg;
    var base = el.dataset.describedBase;
    el.setAttribute('aria-describedby', (base ? base + ' ' : '') + err.id);
  }

  function attachValidation(form) {
    form.addEventListener('invalid', function (e) {
      if (e.target && e.target.setCustomValidity) { showFieldError(e.target); }
    }, true);
    function maybeClear(e) {
      var el = e.target;
      if (!el || !el.classList || !el.classList.contains('is-invalid')) { return; }
      el.setCustomValidity('');
      if (el.checkValidity()) { clearFieldError(el); }
    }
    form.addEventListener('input', maybeClear);
    form.addEventListener('change', maybeClear);
  }

  function validateForm(form) {
    var firstInvalid = null;
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'hidden' || el.disabled || !el.willValidate) { return; }
      el.setCustomValidity('');
      if (!el.checkValidity()) {
        if (!el.classList.contains('is-invalid')) { showFieldError(el); }
        if (!firstInvalid) { firstInvalid = el; }
      } else {
        clearFieldError(el);
      }
    });
    if (firstInvalid) {
      var details = firstInvalid.closest('details');
      if (details) { details.open = true; }
      if (typeof firstInvalid.focus === 'function') { firstInvalid.focus(); }
      return false;
    }
    return true;
  }

  var quote = document.getElementById('quick-quote');
  if (quote) {
    var started = false;
    quote.addEventListener('focusin', function () { if (!started) { started = true; track('quote_start'); } });
    /* With script: inline messages. Without script, native required checks still run. */
    quote.setAttribute('novalidate', '');
    attachValidation(quote);
    quote.addEventListener('submit', function (e) {
      if (!validateForm(quote)) { e.preventDefault(); return; }
      track('click_book', { source: 'hero_quote' });
    });
    var date = document.getElementById('q-date');
    if (date) {
      var d = new Date();
      date.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  /* ---- Date fields: no past dates ---- */
  var today = new Date();
  var todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  document.querySelectorAll('input[type="date"]').forEach(function (el) { el.min = todayStr; });

  /* ---- Preview forms: prefill from the query string, then show a notice instead of sending ---- */
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (err) { params = null; }
  document.querySelectorAll('.js-preview-form').forEach(function (form) {
    if (params) {
      form.querySelectorAll('[data-prefill]').forEach(function (el) {
        var v = params.get(el.getAttribute('data-prefill'));
        if (v) { el.value = v; }
      });
    }
    var details = form.querySelector('details.form__details');
    if (details) {
      var hasExtra = false;
      details.querySelectorAll('input, textarea, select').forEach(function (el) {
        if (String(el.value || '').trim()) { hasExtra = true; }
      });
      if (hasExtra) { details.open = true; }
    }
    var begun = false;
    form.addEventListener('focusin', function () { if (!begun) { begun = true; track('form_start', { form: form.id }); } });
    attachValidation(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) { return; }
      track('form_submit_preview', { form: form.id });
      var note = form.querySelector('.js-form-notice');
      if (note) {
        note.textContent = 'Thank you. This page is a preview, so the form has not been sent. To reach dispatch now, call 914-725-9444 (toll free 888-444-3108) or book online at book.mylimobiz.com/v4/als.';
        note.hidden = false;
        note.focus();
      }
    });
  });

  /* Limo Anywhere reservation confirmation (iframe postMessage).
     Message format still to be verified with Limo Anywhere. Never forward PII. */
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://book.mylimobiz.com') { return; }
    // Confirmation payload to be verified before launch; then track('reservation_complete').
  });

  /* ---- Hero video: desktop only, after load, respects reduced motion + save-data ---- */
  var video = document.querySelector('.hero__video');
  var vToggle = document.querySelector('.hero__video-toggle');
  function canPlayVideo() {
    if (!video) { return false; }
    if (window.matchMedia('(max-width: 767px)').matches) { return false; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return false; }
    var c = navigator.connection;
    if (c && c.saveData) { return false; }
    return true;
  }
  function hasSource() {
    return !!(video && (video.getAttribute('data-webm') || video.getAttribute('data-mp4')));
  }
  function loadVideo() {
    if (!hasSource() || !canPlayVideo()) { return; }
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (pair) {
      var src = video.getAttribute('data-' + pair[0]);
      if (!src) { return; }
      var s = document.createElement('source');
      s.src = src; s.type = pair[1];
      video.appendChild(s);
    });
    video.load();
    video.addEventListener('playing', function () { video.classList.add('is-playing'); }, { once: true });
    var p = video.play();
    if (p && p.catch) { p.catch(function () {}); }
    if (vToggle) {
      vToggle.hidden = false;
      vToggle.addEventListener('click', function () {
        if (video.paused) { video.play(); vToggle.textContent = 'Pause video'; vToggle.setAttribute('aria-pressed', 'false'); }
        else { video.pause(); vToggle.textContent = 'Play video'; vToggle.setAttribute('aria-pressed', 'true'); }
      });
    }
  }
  if (video) {
    var start = function () { ('requestIdleCallback' in window) ? window.requestIdleCallback(loadVideo, { timeout: 2500 }) : setTimeout(loadVideo, 1200); };
    if (document.readyState === 'complete') { start(); } else { window.addEventListener('load', start); }
  }
}());
