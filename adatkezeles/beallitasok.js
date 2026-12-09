(function () {
  var b = document.getElementById('resetConsent'), m = document.getElementById('resetMsg');
  if (!b) return;
  b.addEventListener('click', function () {
    try { localStorage.removeItem('fidera_consent'); m.textContent = 'Törölve. A következő oldalbetöltéskor újra megkérdezzük.'; }
    catch (e) { m.textContent = 'A böngésző nem engedi a törlést. Törölje az oldal adatait a böngésző beállításaiban.'; }
  });
})();
