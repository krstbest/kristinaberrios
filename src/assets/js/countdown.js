// Countdown HUD. Set the dates on the #hud element in src/index.template.html
// (data-target / data-start), or via EVENT_START in scripts/build.mjs.
// While data-target is empty, the HUD shows "Dates to be announced".
(function () {
  var hud = document.getElementById('hud');
  if (!hud) return;
  var target = Date.parse(hud.dataset.target || '');
  if (isNaN(target)) return; // static "to be announced" state stays as rendered
  var start = Date.parse(hud.dataset.start || '') || Date.now();

  var daysEl = hud.querySelector('[data-days]');
  var clockEl = hud.querySelector('[data-clock]');
  var barEl = hud.querySelector('[data-bar]');
  var srEl = hud.querySelector('[data-sr]');
  var srTpl = hud.dataset.srTemplate || '{n}';
  var lastSrDays = -1;
  hud.classList.add('live');
  hud.querySelector('[data-live]').hidden = false;
  hud.querySelector('[data-tbc]').hidden = true;

  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var now = Date.now();
    var ms = Math.max(0, target - now);
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400);
    daysEl.textContent = d;
    clockEl.textContent = pad(Math.floor(s % 86400 / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60);
    var p = Math.min(1, Math.max(0, (now - start) / (target - start)));
    barEl.style.width = (p * 100).toFixed(2) + '%';
    if (d !== lastSrDays) { lastSrDays = d; srEl.textContent = srTpl.replace('{n}', d); }
    if (ms === 0) clearInterval(timer);
  }
  tick();
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = setInterval(tick, reduced ? 60000 : 1000);
  window.addEventListener('pagehide', function () { clearInterval(timer); });
})();
