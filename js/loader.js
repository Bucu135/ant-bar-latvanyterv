/* =========================================================================
   ANT BAR — loader.js
   Első betöltés ~1s, visszatéréskor ~200ms (sessionStorage).
   ========================================================================= */
(function () {
  'use strict';
  var el = document.querySelector('.loader');
  if (!el) return;

  var seen = false;
  try { seen = sessionStorage.getItem('ant-seen') === '1'; } catch (e) {}

  var bar = el.querySelector('.loader__bar i');
  if (bar) requestAnimationFrame(function () { bar.style.width = '100%'; });

  var wait = seen ? 200 : 1000;
  window.addEventListener('load', function () {
    setTimeout(function () {
      el.classList.add('is-done');
      try { sessionStorage.setItem('ant-seen', '1'); } catch (e) {}
    }, wait);
  });

  // biztosíték: ha a load esemény elmarad, akkor is tűnjön el
  setTimeout(function () { el.classList.add('is-done'); }, wait + 3000);
})();
