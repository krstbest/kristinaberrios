// Scroll reveal + hero parallax. Pure progressive enhancement: content is visible
// without JS (the .js class gates the hidden state) and all motion is skipped
// for prefers-reduced-motion.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });

  var layers = document.querySelectorAll('.parallax');
  if (!layers.length) return;
  var ticking = false;
  function update() {
    var y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      layers.forEach(function (l) { l.style.transform = 'translate3d(0,' + (y * parseFloat(l.dataset.speed || 0.1)).toFixed(1) + 'px,0)'; });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
})();
