/* =========================================================================
   ANT BAR — motion.js
   Reveal (KÉT IRÁNYBA), számláló, parallax, szalag-futás,
   egyedi kurzor, mágneses gombok.
   ========================================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- REVEAL — be ÉS ki ------------------------------------------------
     Szándékosan NEM unobserve-olunk: aki visszagörget, újra lássa.      */
  var targets = document.querySelectorAll('[data-reveal],[data-stagger],[data-paste],[data-rise]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('shown', en.isIntersecting);
        if (en.isIntersecting && en.target.hasAttribute('data-count')) count(en.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(targets, function (t) { io.observe(t); });
  } else {
    Array.prototype.forEach.call(targets, function (t) { t.classList.add('shown'); });
  }

  /* ---- SZÁMLÁLÓ -------------------------------------------------------- */
  function count(el) {
    if (el.dataset.counted === '1') return;
    var node = el.querySelector('[data-to]') || el;
    var to = parseFloat(node.dataset.to);
    if (isNaN(to)) return;
    el.dataset.counted = '1';
    var t0 = null, dur = 1300;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      node.textContent = Math.round(to * e).toString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (reduce) return;

  /* ---- SCROLL-VEZÉRELT: parallax + szalag ------------------------------ */
  var shots = document.querySelectorAll('.hero__photo .shot');
  var runs = document.querySelectorAll('.tape__run');
  var hero = document.querySelector('.hero, .phead');
  var ticking = false;
  var heroH = hero ? hero.offsetHeight : 0;
  var heroDone = false;

  window.addEventListener('resize', function () {
    heroH = hero ? hero.offsetHeight : 0;
  }, { passive: true });

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;

      /* a hero-parallaxot csak addig számoljuk, amíg a hero látszik —
         utána fölösleges munka lenne minden képkockán */
      var past = y > heroH;
      if (!past || !heroDone) {
        for (var i = 0; i < shots.length; i++) {
          shots[i].style.transform = 'translate3d(0,' + (y * 0.14).toFixed(1) + 'px,0)';
        }
        heroDone = past;
      }
      if (!past) heroDone = false;

      for (var j = 0; j < runs.length; j++) {
        var dir = runs[j].dataset.dir === 'r' ? 1 : -1;
        runs[j].style.transform = 'translate3d(' + (dir * (y * 0.2) % 900).toFixed(1) + 'px,0,0)';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Egyedi kurzor: KIVÉVE. A rendszerkurzor marad. */

  /* ---- MÁGNESES GOMBOK ------------------------------------------------- */
  var mags = document.querySelectorAll('.btn');
  Array.prototype.forEach.call(mags, function (b) {
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      var mx = e.clientX - (r.left + r.width / 2);
      var my = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(mx, my) < 60) {
        b.style.transform = 'translate(' + (mx * 0.28) + 'px,' + (my * 0.28) + 'px)';
      }
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });
})();
