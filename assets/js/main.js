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

  /* ---------- Menu na telefonie ---------- */
  var menuBtn = $('.menu-btn');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? 'Zamknij' : 'Menu';
    }
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setMenu(false); });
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

  /* ---------- Telefon i profile z ustawień ---------- */
  (function () {
    var phoneBox = $('[data-phone]');
    var phoneLink = $('[data-phone-link]');
    if (cfg.phone && phoneBox && phoneLink) {
      phoneLink.href = 'tel:' + cfg.phone.replace(/[^\d+]/g, '');
      phoneLink.textContent = cfg.phone.replace(/^\+48\s*/, ''); // numer krajowy pokazujemy bez +48
      phoneBox.hidden = false;
    }

    var box = $('[data-links]');
    var list = $('[data-links-list]');
    if (!box || !list) return;
    var items = [];
    if (cfg.instagram) items.push({ href: cfg.instagram, label: 'Instagram' });
    if (cfg.facebook) items.push({ href: cfg.facebook, label: 'Facebook' });
    if (cfg.tiktok) items.push({ href: cfg.tiktok, label: 'TikTok' });
    if (!items.length) return;
    items.forEach(function (it, i) {
      var a = document.createElement('a');
      a.href = it.href;
      a.textContent = it.label;
      a.target = '_blank';
      a.rel = 'noopener';
      if (i) list.appendChild(document.createElement('br'));
      list.appendChild(a);
    });
    box.hidden = false;
  })();

  /* ---------- Status: otwarte / zamknięte (po ustawieniu opened: true) ---------- */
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
      return { open: true, text: 'Otwarte do ' + fmt(today[1]) };
    }
    if (today && now.minutes < today[0]) {
      return { open: false, text: 'Zamknięte, otwieramy o ' + fmt(today[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        return { open: false, text: 'Zamknięte, otwieramy ' + (i === 1 ? 'jutro' : DAY_NAMES[d]) + ' o ' + fmt(HOURS[d][0]) };
      }
    }
    return { open: false, text: 'Zamknięte' };
  }
  function renderStatus() {
    if (!cfg.opened) return; // przed otwarciem zostaje napis „Wkrótce otwarcie”
    var st = statusNow();
    $$('[data-status]').forEach(function (el) {
      el.textContent = st.text;
      el.classList.toggle('is-closed', !st.open);
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Podgląd zdjęć (działa, gdy w galerii są zdjęcia) ---------- */
  (function () {
    var viewer = $('#viewer');
    var tiles = $$('.gallery button[data-full]');
    if (!viewer || !tiles.length || typeof viewer.showModal !== 'function') return;
    var img = $('[data-viewer-img]', viewer);
    var cap = $('[data-viewer-cap]', viewer);
    var index = 0;

    function show(i) {
      index = (i + tiles.length) % tiles.length;
      var t = tiles[index];
      var thumb = $('img', t);
      img.src = t.getAttribute('data-full');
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
    if (tiles.length < 2) {
      $('[data-viewer-prev]', viewer).hidden = true;
      $('[data-viewer-next]', viewer).hidden = true;
    }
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
      var map = L.map(el, { center: [lat, lng], zoom: 16, scrollWheelZoom: false, dragging: !touch });
      map.attributionControl.setPrefix(false);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      var pin = L.divIcon({
        className: 'map-pin',
        iconSize: [32, 42],
        iconAnchor: [16, 41],
        html: '<svg viewBox="0 0 32 42" aria-hidden="true"><path d="M16 41S30 27 30 16A14 14 0 0 0 2 16C2 27 16 41 16 41Z" fill="#b9825f" stroke="#131313" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="#131313"/></svg>'
      });
      L.marker([lat, lng], { icon: pin, keyboard: false, title: 'BazzBarber, lokal 201' })
        .addTo(map)
        .bindTooltip('BazzBarber', { permanent: true, direction: 'top', offset: [0, -44], className: 'map-label' });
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
