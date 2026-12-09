/* Süti-hozzájárulás és Meta Pixel (a Pixel csak az „Elfogadom" után töltődik be). A választás a /kviz/ oldallal közös. */
(function () {
  'use strict';
  var KEY = 'fidera_consent', PIXEL_ID = '987476307736070';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var on = false;
  function loadPixel() {
    if (on) return; on = true;
    if (!window.fbq) {
      var n = window.fbq = function () { if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments); };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      var t = document.createElement('script'); t.async = true; t.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(t);
    }
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  if (get() === 'yes') loadPixel();
  if (get()) return;

  var bar = document.createElement('div');
  bar.id = 'fcb'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Sütibeállítások');
  bar.innerHTML = '<div class="fcb-in"><p>Mérő sütiket (Meta Pixel) csak az Ön hozzájárulásával használunk, hogy lássuk, melyik hirdetésünk hozza az érdeklődőket. <a href="/adatkezeles/">Adatkezelési tájékoztató</a></p>' +
    '<div class="fcb-btns"><button type="button" data-c="no">Elutasítom</button><button type="button" data-c="yes">Elfogadom</button></div></div>';
  bar.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-c]') : null;
    if (!b) return;
    set(b.getAttribute('data-c'));
    if (b.getAttribute('data-c') === 'yes') loadPixel();
    bar.parentNode && bar.parentNode.removeChild(bar);
  });
  document.body.appendChild(bar);
})();
