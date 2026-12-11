// Mobile menu + register-interest form.
(function () {
  // ---- Menu ----
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- Form ----
  var form = document.getElementById('register-form');
  if (!form) return;
  var status = form.querySelector('.status');
  var submit = form.querySelector('button[type="submit"]');
  var submitLabel = submit.textContent;

  // The one place the storage backend lives. Swap the endpoint (Formspree, Tally,
  // Apps Script...) without touching the page. Empty = preview mode, nothing is sent.
  var ENDPOINT = form.dataset.endpoint || '';
  function submitRegistration(data) {
    if (!ENDPOINT) {
      console.info('[preview] Registration not sent (no endpoint configured):', data);
      return Promise.resolve();
    }
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }

  function showError(input) {
    var err = document.getElementById(input.id + '-err');
    var bad = !input.validity.valid;
    input.setAttribute('aria-invalid', String(bad));
    if (err) err.textContent = bad ? input.validationMessage : '';
    return bad;
  }
  form.querySelectorAll('input, select').forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') showError(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      if (showError(el) && !first) first = el;
    });
    if (first) { first.focus(); return; }
    var f = function (n) { return form.elements.namedItem(n); };
    if (f('website').value) return; // honeypot

    var data = {
      name: f('name').value.trim(),
      email: f('email').value.trim(),
      country: f('country').value.trim(),
      role: f('role').value,
      locale: document.documentElement.lang,
      edition: 'APAC 2027',
      consent: f('consent').checked,
      createdAt: new Date().toISOString()
    };
    submit.disabled = true;
    submit.textContent = form.dataset.sending;
    status.className = 'status';
    status.textContent = '';
    submitRegistration(data).then(function () {
      form.reset();
      status.className = 'status ok';
      status.textContent = form.dataset.ok;
    }).catch(function () {
      status.className = 'status bad';
      status.textContent = form.dataset.err;
    }).finally(function () {
      submit.disabled = false;
      submit.textContent = submitLabel;
    });
  });
})();
