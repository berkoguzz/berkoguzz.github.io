// All Random Apps site: theme + language toggles (stored locally only) and scroll reveal. No network calls, no tracking.
(function () {
  var d = document.documentElement;
  var titles = null;
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  document.getElementById('lang').addEventListener('click', function () {
    var l = d.dataset.lang === 'tr' ? 'en' : 'tr';
    d.dataset.lang = l; d.lang = l; set('mbo-lang', l);
    var m = document.querySelector('meta[property="og:title"]');
  });
  function dark() { return d.dataset.theme ? d.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  document.getElementById('theme').addEventListener('click', function () {
    var t = dark() ? 'light' : 'dark'; d.dataset.theme = t; set('mbo-theme', t);
  });
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  els.forEach(function (e, i) { e.style.setProperty('--d', (i % 4) * 70 + 'ms'); io.observe(e); });
})();
