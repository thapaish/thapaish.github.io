/*
 * Sourceaz enquiry forms (Formspree)
 * ----------------------------------
 * Every form marked with the attribute  data-enquiry  is handled here.
 * Change the Formspree form ID or the wording in ONE place: this file.
 *
 * Optional attributes on a form:
 *   data-label="Contact page"      page name used in the email subject (default: the page's main heading)
 *   data-success="#sent"           element to show after sending (default: a thank-you box that replaces the form)
 *   data-hide="#formwrap"          element to hide after sending (default: the form itself)
 */
/* Clean URLs: if a page is opened as /brass.html, show it as /brass in the address bar (GitHub Pages serves both). */
(function () {
  try {
    if (location.protocol === 'file:' || !window.history || !history.replaceState) return;
    var p = location.pathname;
    if (!/\.html$/i.test(p)) return;
    var clean = p.replace(/(^|\/)index\.html$/i, '$1').replace(/\.html$/i, '');
    history.replaceState(null, '', (clean || '/') + location.search + location.hash);
  } catch (e) {}
})();

(function () {
  'use strict';

  var CONFIG = {
    formId: 'mvkrblgb',        // <-- paste your Formspree form ID here (the part after /f/ in your form's URL)
    subjectPrefix: 'New enquiry',
    fallbackEmail: 'info@sourceaz.biz'
  };
  var ENDPOINT = 'https://formspree.io/f/' + CONFIG.formId;

  var forms = document.querySelectorAll('form[data-enquiry]');
  if (!forms.length) return;

  var css = '.enq-res{grid-column:1/-1;min-height:1.4em;margin:0;font-weight:600;color:#b4261f}' +
    '.enq-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}' +
    '.enq-sent{background:#fff;border:1px solid #c7cfe6;border-radius:12px;padding:38px 28px;text-align:center}' +
    '.enq-sent:focus{outline:none}' +
    '.enq-ok{width:68px;height:68px;border-radius:50%;background:#1E9E6A;margin:0 auto 18px;display:flex;align-items:center;justify-content:center}' +
    '.enq-ok svg{width:34px;height:34px;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}' +
    '.enq-sent h3{font:800 1.6rem/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#0B1230;margin:0}' +
    '.enq-sent p{margin:12px auto 0;max-width:28em}' +
    '.enq-sent .enq-links{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:22px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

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

  // Phone boxes accept only digits and + ( ) - . and spaces
  var PHONE_BAD = /[^0-9+()\-. ]/g;
  function setupPhone(input) {
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('maxlength', '20');
    input.setAttribute('pattern', '[0-9+\\(\\)\\- .]{6,20}');
    input.setAttribute('title', 'Enter a phone number using digits only (you can also use + ( ) - and spaces), for example 1300 089 357');
    input.addEventListener('input', function () {
      var clean = input.value.replace(PHONE_BAD, '').replace(/^ +/, '');
      if (clean !== input.value) input.value = clean;
    });
  }

  forms.forEach(function (form) {
    form.querySelectorAll('input[type="tel"]').forEach(setupPhone);
    form.action = ENDPOINT;
    hidden(form, '_subject', CONFIG.subjectPrefix + ': ' + pageLabel(form));
    hidden(form, 'page_url', location.href);

    // Honeypot: real visitors never see or fill this; bots do.
    var hp = document.createElement('input');
    hp.type = 'text'; hp.name = '_gotcha'; hp.tabIndex = -1; hp.className = 'enq-hp';
    hp.setAttribute('autocomplete', 'off'); hp.setAttribute('aria-hidden', 'true');
    form.insertBefore(hp, form.firstChild);

    var btn = form.querySelector('button[type="submit"]');
    var res = document.createElement('p');
    res.className = 'enq-res'; res.setAttribute('role', 'alert');
    if (btn) btn.parentNode.insertBefore(res, btn.nextSibling); else form.appendChild(res);
    var original = btn ? btn.textContent : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (hp.value) return;                                   // a bot filled the hidden field
      if (CONFIG.formId === 'YOUR_FORM_ID') {
        res.textContent = 'This form is not connected yet. Please email ' + CONFIG.fallbackEmail + '.';
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      res.textContent = '';

      fetch(ENDPOINT, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (o) {
          if (window.console) console.info('[Sourceaz enquiry] Formspree replied:', o.ok, o.j);   // DevTools > Console
          if (o.ok) { success(form); return; }
          var msg = (o.j && o.j.errors && o.j.errors.length && o.j.errors.map(function (x) { return x.message; }).join(', ')) || (o.j && o.j.error) || 'error';
          throw new Error(msg);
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
        '<div class="enq-links"><a class="btn btn-o" href="how-it-works">See how it works</a></div>';
      form.parentNode.insertBefore(target, form.nextSibling);
    } else { target.hidden = false; }
    try { target.focus(); target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {}
  }
})();
