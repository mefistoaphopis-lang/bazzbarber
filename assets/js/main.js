/* BazzBarber — zachowanie strony (bez zewnętrznych bibliotek poza mapą) */
(function () {
  'use strict';

  var cfg = Object.assign(
    { opened: false, bookingUrl: '', phone: '', instagram: '', facebook: '', tiktok: '' },
    window.BAZZ_CONFIG || {}
  );

  // Godziny otwarcia: dzień tygodnia (0 = niedziela) -> [otwarcie, zamknięcie] w minutach od północy
  var HOURS = { 1: [480, 1080], 2: [480, 1080], 3: [480, 1080], 4: [480, 1080], 5: [480, 1080], 6: [480, 1080] };
  var DAY_NAMES = ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nagłówek i pasek akcji ---------- */
  var header = $('.header');
  var dock = $('[data-dock]');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 16);
      if (dock) dock.classList.toggle('is-visible', y > 420);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu na telefonie ---------- */
  var burger = $('.burger');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 940) setMenu(false); });
  }

  /* ---------- Rezerwacja ---------- */
  var bookDialog = $('#book-dialog');
  $$('[data-book]').forEach(function (el) {
    if (cfg.bookingUrl) {
      el.href = cfg.bookingUrl;
      el.target = '_blank';
      el.rel = 'noopener';
      return;
    }
    el.addEventListener('click', function (e) {
      if (!bookDialog || typeof bookDialog.showModal !== 'function') return; // zostaje zwykły link do kontaktu
      e.preventDefault();
      setMenu(false);
      bookDialog.showModal();
    });
  });
  if (bookDialog) {
    bookDialog.addEventListener('click', function (e) { if (e.target === bookDialog) bookDialog.close(); });
    $$('[data-close-dialog]', bookDialog).forEach(function (el) {
      el.addEventListener('click', function () { bookDialog.close(); });
    });
  }

  /* ---------- Dane kontaktowe z ustawień ---------- */
  (function () {
    var box = $('[data-links]');
    var list = $('[data-links-list]');
    if (!box || !list) return;
    var items = [];
    if (cfg.phone) items.push({ href: 'tel:' + cfg.phone.replace(/[^\d+]/g, ''), icon: 'phone', label: cfg.phone });
    if (cfg.instagram) items.push({ href: cfg.instagram, icon: 'instagram', label: 'Instagram', ext: true });
    if (cfg.facebook) items.push({ href: cfg.facebook, icon: 'facebook', label: 'Facebook', ext: true });
    if (cfg.tiktok) items.push({ href: cfg.tiktok, icon: 'tiktok', label: 'TikTok', ext: true });
    if (!items.length) return;
    items.forEach(function (it) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.href;
      if (it.ext) { a.target = '_blank'; a.rel = 'noopener'; }
      a.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-' + it.icon + '"/></svg>';
      a.appendChild(document.createTextNode(it.label));
      li.appendChild(a);
      list.appendChild(li);
    });
    box.hidden = false;
  })();

  /* ---------- Status: otwarte / zamknięte ---------- */
  function warsawNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Warsaw', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
      return { day: day, minutes: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10) };
    } catch (err) {
      var d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function fmt(mins) { return Math.floor(mins / 60) + ':' + ('0' + (mins % 60)).slice(-2); }
  function statusNow() {
    var now = warsawNow();
    var today = HOURS[now.day];
    if (today && now.minutes >= today[0] && now.minutes < today[1]) {
      return { state: 'open', text: 'Otwarte · do ' + fmt(today[1]), day: now.day };
    }
    if (today && now.minutes < today[0]) {
      return { state: 'closed', text: 'Zamknięte · otwieramy o ' + fmt(today[0]), day: now.day };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        var when = i === 1 ? 'jutro' : DAY_NAMES[d];
        return { state: 'closed', text: 'Zamknięte · otwieramy ' + when + ' o ' + fmt(HOURS[d][0]), day: now.day };
      }
    }
    return { state: 'closed', text: 'Zamknięte', day: now.day };
  }
  function renderStatus() {
    var st = statusNow();
    $$('.hours tr').forEach(function (tr) {
      tr.classList.toggle('is-today', String(st.day) === tr.getAttribute('data-day'));
    });
    if (!cfg.opened) return; // przed otwarciem zostaje napis „Wkrótce otwarcie”
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('is-open', st.state === 'open');
      el.classList.toggle('is-closed', st.state === 'closed');
      var label = $('[data-status-text]', el);
      if (label) label.textContent = el.classList.contains('pill') ? (st.state === 'open' ? 'Otwarte teraz' : 'Zamknięte') : st.text;
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Pojawianie się przy przewijaniu ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    // kolejne elementy w tym samym rzędzie wchodzą z lekkim opóźnieniem
    revealEls.forEach(function (el) {
      var siblings = $$(':scope > .reveal', el.parentElement);
      var idx = siblings.indexOf(el);
      if (idx > 0) el.style.setProperty('--d', Math.min(idx, 5) * 80 + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Aktywna pozycja w menu ---------- */
  if ('IntersectionObserver' in window) {
    var navLinks = $$('.nav__list a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Podgląd zdjęć ---------- */
  (function () {
    var viewer = $('#viewer');
    var tiles = $$('.tile__btn');
    if (!viewer || !tiles.length || typeof viewer.showModal !== 'function') return;
    var img = $('[data-viewer-img]', viewer);
    var cap = $('[data-viewer-cap]', viewer);
    var index = 0;

    function show(i) {
      index = (i + tiles.length) % tiles.length;
      var t = tiles[index];
      var thumb = $('img', t);
      img.src = t.getAttribute('data-full');
      img.width = t.getAttribute('data-w');
      img.height = t.getAttribute('data-h');
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = t.getAttribute('data-caption') || '';
    }
    tiles.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); viewer.showModal(); });
    });
    $('[data-viewer-close]', viewer).addEventListener('click', function () { viewer.close(); });
    $('[data-viewer-prev]', viewer).addEventListener('click', function () { show(index - 1); });
    $('[data-viewer-next]', viewer).addEventListener('click', function () { show(index + 1); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    viewer.addEventListener('close', function () { if (tiles[index]) tiles[index].focus(); });

    var startX = null;
    viewer.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  })();

  /* ---------- Mapa (ładowana dopiero, gdy zbliża się do ekranu) ---------- */
  (function () {
    var el = $('#map');
    if (!el) return;
    var loaded = false;

    function init() {
      var L = window.L;
      if (!L) return;
      var lat = parseFloat(el.getAttribute('data-lat'));
      var lng = parseFloat(el.getAttribute('data-lng'));
      var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      var map = L.map(el, {
        center: [lat, lng], zoom: 16, scrollWheelZoom: false, dragging: !touch, attributionControl: true
      });
      map.attributionControl.setPrefix(false);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      var pin = L.divIcon({
        className: 'map-pin',
        iconSize: [46, 58],
        iconAnchor: [23, 56],
        html: '<svg viewBox="0 0 46 58" aria-hidden="true"><defs><linearGradient id="pin-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2b792"/><stop offset=".55" stop-color="#b8825f"/><stop offset="1" stop-color="#8a5a3e"/></linearGradient></defs>' +
          '<path d="M23 56C23 56 43 37 43 22A20 20 0 0 0 3 22C3 37 23 56 23 56Z" fill="url(#pin-g)" stroke="#0e0e0f" stroke-width="2"/>' +
          '<circle cx="23" cy="22" r="11.5" fill="#0e0e0f"/>' +
          '<g fill="none" stroke="#f4efe6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(14.5 13.5) scale(.71)"><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></g></svg>'
      });
      L.marker([lat, lng], { icon: pin, keyboard: false, title: 'BazzBarber, lokal 201' })
        .addTo(map)
        .bindTooltip('BazzBarber <b>· lok. 201</b>', { permanent: true, direction: 'top', offset: [0, -58], className: 'map-label' });
      setTimeout(function () { map.invalidateSize(); }, 200);
    }

    function load() {
      if (loaded) return;
      loaded = true;
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'assets/vendor/leaflet/leaflet.css';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = 'assets/vendor/leaflet/leaflet.js';
      js.onload = init;
      document.head.appendChild(js);
    }

    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { mo.disconnect(); load(); }
      }, { rootMargin: '700px 0px' });
      mo.observe(el);
    } else {
      load();
    }
  })();

  /* ---------- Rok w stopce ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
