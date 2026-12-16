/*
 * Sourceaz enquiry forms (Web3Forms)
 * ----------------------------------
 * Every form marked with the attribute  data-enquiry  is handled here.
 * Change the access key, the captcha switch or the wording in ONE place: this file.
 *
 * Optional attributes on a form:
 *   data-label="Contact page"      page name used in the email subject (default: the page's main heading)
 *   data-success="#sent"           element to show after sending (default: a thank-you box that replaces the form)
 *   data-hide="#formwrap"          element to hide after sending (default: the form itself)
 */
(function () {
  'use strict';

  var CONFIG = {
    accessKey: 'f7216337-66de-4b27-93dc-4610304b50f8',
    endpoint: 'https://api.web3forms.com/submit',
    useCaptcha: true,              // set to false to turn the hCaptcha box off (it is skipped automatically on localhost)
    fromName: 'Sourceaz website',
    subjectPrefix: 'New enquiry',
    fallbackEmail: 'info@sourceaz.biz'
  };

  // hCaptcha does not run on localhost, so skip it while you test locally. It stays on for the live site.
  if (/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) CONFIG.useCaptcha = false;

  var forms = document.querySelectorAll('form[data-enquiry]');
  if (!forms.length) return;

  var css = '.enq-res{grid-column:1/-1;min-height:1.4em;margin:0;font-weight:600;color:#b4261f}' +
    '.enq-cap{grid-column:1/-1}' +
    '.enq-sent{background:#fff;border:1px solid #c7cfe6;border-radius:12px;padding:38px 28px;text-align:center}' +
    '.enq-sent:focus{outline:none}' +
    '.enq-ok{width:68px;height:68px;border-radius:50%;background:#1E9E6A;margin:0 auto 18px;display:flex;align-items:center;justify-content:center}' +
    '.enq-ok svg{width:34px;height:34px;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}' +
    '.enq-sent h3{font:800 1.6rem/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#0B1230;margin:0}' +
    '.enq-sent p{margin:12px auto 0;max-width:28em}' +
    '.enq-sent .enq-links{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:22px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  if (CONFIG.useCaptcha) {
    var s = document.createElement('script');
    s.src = 'https://web3forms.com/client/script.js'; s.async = true; s.defer = true;
    document.head.appendChild(s);
  }

  function pageLabel(form) {
    if (form.dataset.label) return form.dataset.label;
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === 'index.html' || file === '') return 'Homepage';
    var h1 = document.querySelector('h1');
    return h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
  }

  function hidden(form, name, value) {
    var el = form.querySelector('input[name="' + name + '"]');
    if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; form.insertBefore(el, form.firstChild); }
    el.value = value;
  }

  forms.forEach(function (form) {
    var label = pageLabel(form);
    hidden(form, 'access_key', CONFIG.accessKey);
    hidden(form, 'subject', CONFIG.subjectPrefix + ': ' + label);
    hidden(form, 'from_name', CONFIG.fromName);
    hidden(form, 'page_url', location.href);

    var trap = document.createElement('input');
    trap.type = 'checkbox'; trap.name = 'botcheck'; trap.tabIndex = -1; trap.setAttribute('autocomplete', 'off'); trap.style.display = 'none';
    form.insertBefore(trap, form.firstChild);

    var btn = form.querySelector('button[type="submit"]');
    if (CONFIG.useCaptcha && btn) {
      var cap = document.createElement('div');
      cap.className = 'h-captcha enq-cap'; cap.setAttribute('data-captcha', 'true');
      btn.parentNode.insertBefore(cap, btn);
    }
    var res = document.createElement('p');
    res.className = 'enq-res'; res.setAttribute('role', 'alert');
    if (btn) btn.parentNode.insertBefore(res, btn.nextSibling); else form.appendChild(res);

    var original = btn ? btn.textContent : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (trap.checked) return;                       // a bot filled the hidden trap
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      res.textContent = '';

      fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (o) {
          if (window.console) console.info('[Sourceaz enquiry] Web3Forms replied:', o.ok, o.j);   // open DevTools > Console to see it
          if (o.ok && o.j && o.j.success) { success(form); }
          else { throw new Error((o.j && o.j.message) || 'error'); }
        })
        .catch(function (err) {
          res.textContent = 'Sorry, we could not send your enquiry (' + (err.message || 'error') + '). Please try again, or email ' + CONFIG.fallbackEmail + '.';
          if (btn) { btn.disabled = false; btn.textContent = original; }
        });
    });
  });

  function success(form) {
    var target = form.dataset.success ? document.querySelector(form.dataset.success) : null;
    var toHide = form.dataset.hide ? document.querySelector(form.dataset.hide) : form;
    if (toHide === form) form.style.display = 'none'; else if (toHide) toHide.hidden = true;
    if (!target) {
      target = document.createElement('div');
      target.className = 'enq-sent'; target.tabIndex = -1;
      target.innerHTML = '<div class="enq-ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></div>' +
        '<h3>Thank you, your enquiry has been sent</h3>' +
        '<p>We will reply to you as soon as we can. In the meantime, you can see how we work.</p>' +
        '<div class="enq-links"><a class="btn btn-o" href="how-it-works.html">See how it works</a></div>';
      form.parentNode.insertBefore(target, form.nextSibling);
    } else { target.hidden = false; }
    try { target.focus(); target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {}
  }
})();
