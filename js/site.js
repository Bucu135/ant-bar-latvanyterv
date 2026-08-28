/* =========================================================================
   ANT BAR — site.js
   Hordozó-váltás (nappal ↔ éjjel), nyitvatartás-kiemelés, űrlap, menü.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'ant-hordozo';

  /* ---- HORDOZÓ ---------------------------------------------------------
     Alapból a látogató órája dönt: nyitástól 18:00-ig nappal, utána éjjel.
     A fejléc kapcsolója felülírja, és a böngésző megjegyzi.              */
  function clockSaysNight() {
    var h = new Date().getHours();
    return (h >= 18 || h < 7);
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function commit(night, remember) {
    root.classList.toggle('is-night', night);
    var btns = document.querySelectorAll('[data-swap]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(btns[i].dataset.swap === (night ? 'night' : 'day')));
    }
    if (remember) {
      try { localStorage.setItem(KEY, night ? 'night' : 'day'); } catch (e) {}
    }
  }

  /* HORDOZÓ-VÁLTÁS — determinisztikus, nem View Transition.
     Egy teljes képernyős réteg úszik be a CÉL háttérszínével, alatta
     lecserélődik a téma, majd a réteg elúszik. Egyetlen elem opacitása
     mozog, semmi más — nincs pillanatkép, nincs mit elrontani. */
  var BG = { day: '#E8E1CE', night: '#0A0A0A' };
  var running = false;
  var dip = null;

  function getDip() {
    if (!dip) {
      dip = document.createElement('div');
      dip.className = 'themedip';
      dip.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dip);
    }
    return dip;
  }

  function apply(night, remember, animate) {
    if (!animate || reduce) { commit(night, remember); return; }
    if (running) return;
    running = true;

    var el = getDip();
    el.style.background = night ? BG.night : BG.day;

    // beúsztatás
    requestAnimationFrame(function () {
      el.classList.add('is-in');
      setTimeout(function () {
        commit(night, remember);            // téma csere a takarás alatt
        setTimeout(function () {
          el.classList.remove('is-in');     // kiúsztatás
          setTimeout(function () { running = false; }, 260);
        }, 60);
      }, 250);
    });
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  apply(stored ? stored === 'night' : clockSaysNight(), false, false);

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-swap]');
    if (!b) return;
    apply(b.dataset.swap === 'night', true, true);
  });

  /* ---- FEJLÉC-FÁTYOL ---------------------------------------------------
     A hero legtetején a menü szabadon lebeg. Amint elindul a görgetés,
     lágy fátyol úszik be mögé, hogy fotón és szalagon is olvasható legyen. */
  var nav = document.querySelector('.nav');
  if (nav) {
    var stuck = false;
    var check = function () {
      var on = (window.scrollY || 0) > 40;
      if (on !== stuck) { stuck = on; nav.classList.toggle('is-stuck', on); }
    };
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  /* ---- NYITVATARTÁS — a mai nap kiemelése ------------------------------ */
  var today = new Date().getDay();            // 0 = vasárnap
  var rows = document.querySelectorAll('[data-day]');
  for (var r = 0; r < rows.length; r++) {
    var days = rows[r].dataset.day.split(',');
    if (days.indexOf(String(today)) > -1) rows[r].setAttribute('data-now', '1');
  }

  /* ---- MOBIL MENÜ ------------------------------------------------------
     A megjelenést teljes egészében a CSS viszi (panel beúszás + lépcsőzetes
     tételek + hamburger→X), itt csak az állapotot kapcsolgatjuk. */
  var burger = document.querySelector('.nav__burger');
  var menu   = document.querySelector('.nav__menu');
  var scrim  = document.querySelector('.nav-scrim');

  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      if (scrim) scrim.classList.toggle('is-on', open);
    };

    burger.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });

    // fátyolra koppintva, linkre koppintva és Escape-re is záródik
    if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    // ha az ablak desktop-szélességre nő, ne maradjon nyitva az állapot
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    }, { passive: true });
  }

  /* ---- PROGRAM-SZŰRŐ (program.html) ------------------------------------ */
  var filters = document.querySelectorAll('[data-filter]');
  if (filters.length) {
    Array.prototype.forEach.call(filters, function (b) {
      b.addEventListener('click', function () {
        var kind = b.dataset.filter;
        Array.prototype.forEach.call(filters, function (o) {
          o.setAttribute('aria-pressed', String(o === b));
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-kind]'), function (row) {
          var hit = (kind === 'all' || row.dataset.kind === kind);
          row.style.display = hit ? '' : 'none';
        });
      });
    });
  }

  /* ---- ŰRLAP — demó, nem küld sehova ----------------------------------- */
  var form = document.querySelector('form[data-demo]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = form.querySelector('[data-formmsg]');
      if (out) out.textContent = 'Köszönjük — hamarosan válaszolunk.';
      form.reset();
    });
  }
})();
