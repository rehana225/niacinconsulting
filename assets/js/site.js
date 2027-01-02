/* niacinconsulting.com: static-site behaviour (menus, tabs, FAQs, offer page, Founder Decision Score, inquiry forms).
   Tag Manager is loaded separately and only on niacinconsulting.com. No tracking IDs live in this file. */
(function () {
  'use strict';
  var dl = function (o) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(o); };
  var path = location.pathname.replace(/\/+$/, '');
  var on = function (p) { return path === p || path.slice(-p.length - 1) === '/' + p.replace(/^\//, '') || path.slice(-p.length) === p; };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function swap(el, from, to) { from.split(/\s+/).forEach(function (c) { if (c) el.classList.remove(c); }); to.split(/\s+/).forEach(function (c) { if (c) el.classList.add(c); }); }

  /* ---------- Main header: shadow and tighter padding once scrolled ---------- */
  var bar = document.querySelector('header.site-bar');
  if (bar) {
    var row = bar.querySelector('.transition-all');
    var onScroll = function () {
      var s = window.scrollY > 12;
      bar.classList.toggle('shadow-[0_1px_0_rgba(0,0,0,0.06)]', s);
      if (row) { row.classList.toggle('py-2.5', s); row.classList.toggle('py-4', !s); }
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Mobile menus (main site and /practice) ---------- */
  document.querySelectorAll('button[aria-controls][aria-label="Open menu"]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    var lines = btn.querySelectorAll('span > span');
    function set(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (lines.length === 3) {
        lines[0].classList.toggle('translate-y-[6.5px]', open); lines[0].classList.toggle('rotate-45', open);
        lines[1].classList.toggle('opacity-0', open);
        lines[2].classList.toggle('-translate-y-[6.5px]', open); lines[2].classList.toggle('-rotate-45', open);
      }
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  });

  /* ---------- Tabs (/practice stages) ---------- */
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;
    var on0 = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    var off0 = tabs.filter(function (t) { return t !== on0; })[0];
    // remember the selected and unselected class sets for the tab and each element inside it
    var snap = function (t) { return [t.className].concat(Array.prototype.map.call(t.querySelectorAll('*'), function (e) { return e.getAttribute('class') || ''; })); };
    var ON = snap(on0), OFF = snap(off0);
    function apply(t, set) { t.className = set[0]; Array.prototype.forEach.call(t.querySelectorAll('*'), function (e, i) { if (set[i + 1] !== undefined) e.setAttribute('class', set[i + 1]); }); }
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute('aria-selected', String(sel)); t.tabIndex = sel ? 0 : -1;
        apply(t, sel ? ON : OFF);
        var p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !sel;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0]; if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- FAQ accordions ---------- */
  var single = !!document.querySelector('[data-faq-id]'); // the offer page FAQ opens one answer at a time
  var triggers = Array.prototype.slice.call(document.querySelectorAll('button[aria-controls][data-orientation="vertical"][aria-expanded]'));
  function setAcc(btn, open) {
    var region = document.getElementById(btn.getAttribute('aria-controls'));
    var item = btn.closest('[data-orientation="vertical"][data-state]').parentElement.closest('[data-state]') || btn.parentElement.parentElement;
    var st = open ? 'open' : 'closed';
    [btn, btn.parentElement, item, region].forEach(function (el) { if (el && el.hasAttribute('data-state')) el.setAttribute('data-state', st); });
    btn.setAttribute('aria-expanded', String(open));
    if (region) {
      region.hidden = !open;
      if (open) region.style.setProperty('--radix-collapsible-content-height', region.scrollHeight + 'px');
    }
  }
  triggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      if (open && single) triggers.forEach(function (b) { if (b !== btn && b.getAttribute('aria-expanded') === 'true') setAcc(b, false); });
      setAcc(btn, open);
      if (open && btn.dataset.faqId) dl({ event: 'faq_open', offer_id: 'profit-diagnosis', faq_id: btn.dataset.faqId });
    });
  });

  /* ---------- Print buttons on policy pages ---------- */
  document.querySelectorAll('button').forEach(function (b) {
    if (/^\s*Print or save as PDF\s*$/.test(b.textContent)) b.addEventListener('click', function () { window.print(); });
  });

  /* ---------- Speaking: buttons that jump to the booking form ---------- */
  var book = document.getElementById('book-rehana');
  if (book) document.querySelectorAll('button:not([type="submit"])').forEach(function (b) {
    if (/Bring Niacin to Your Stage|Check Speaking Availability/.test(b.textContent)) b.addEventListener('click', function () { book.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  });

  /* ---------- Offer page (/profit-diagnosis) ---------- */
  var OFFER = { currency: 'USD', value: 1295, items: [{ item_id: 'profit-diagnosis', item_name: 'The Profit Diagnosis', price: 1295, quantity: 1 }] };
  var buy = document.querySelectorAll('a[data-cta-location]');
  if (buy.length) {
    dl({ ecommerce: null }); dl({ event: 'view_item', offer_id: 'profit-diagnosis', ecommerce: OFFER });
    var utm = new URLSearchParams(location.search);
    buy.forEach(function (a) {
      try {
        var u = new URL(a.href);
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { var v = utm.get(k); if (v && !u.searchParams.has(k)) u.searchParams.set(k, v.slice(0, 100)); });
        a.href = u.toString();
      } catch (e) {}
      a.addEventListener('click', function () { dl({ ecommerce: null }); dl({ event: 'begin_checkout', offer_id: 'profit-diagnosis', cta_location: a.dataset.ctaLocation, ecommerce: OFFER }); });
    });
    var sticky = document.getElementById('offer-sticky');
    var watched = ['hero-cta', 'final-offer', 'offer-footer'].map(function (i) { return document.getElementById(i); }).filter(Boolean);
    if (sticky && watched.length && 'IntersectionObserver' in window) {
      var seen = new Map(); watched.forEach(function (el) { seen.set(el, el.id === 'hero-cta'); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { seen.set(en.target, en.isIntersecting); });
        var any = false; seen.forEach(function (v) { any = any || v; }); sticky.hidden = any;
      });
      watched.forEach(function (el) { io.observe(el); });
    }
  }
  var calc = document.getElementById('offer-monthly-amount');
  if (calc) {
    var box = calc.parentElement; while (box && !box.querySelector('dl')) box = box.parentElement;
    var dds = box.querySelectorAll('dl dd');
    var months = [1, 3, 6, 12], tracked = false, err = null;
    var fmt = function (c) { var whole = c % 100 === 0; return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(c / 100); };
    var parse = function (raw) { var s = raw.replace(/[$,\s]/g, ''); if (s === '' || !/^\d*\.?\d*$/.test(s)) return null; var v = Number(s); if (!isFinite(v) || v < 0) return null; return Math.round(Math.min(v, 1000000) * 100); };
    calc.addEventListener('input', function () {
      if (!tracked) { tracked = true; dl({ event: 'calculator_interaction', offer_id: 'profit-diagnosis' }); }
      var c = parse(calc.value);
      calc.setAttribute('aria-invalid', String(c === null));
      dds.forEach(function (dd, i) { dd.textContent = c === null ? 'N/A' : fmt(c * months[i]); });
      if (c === null && !err) { err = document.createElement('p'); err.className = 'mt-2 text-[13px] text-[color:var(--destructive)]'; err.textContent = 'Enter a dollar amount, for example 150.'; calc.parentElement.insertAdjacentElement('afterend', err); }
      if (c !== null && err) { err.remove(); err = null; }
    });
  }

  /* ---------- Booking confirmation pages: one purchase event per visit ---------- */
  function makeId() { try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} return Date.now() + '-' + Math.random().toString(36).slice(2, 12); }
  function purchaseOnce(key, payload) {
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    dl({ ecommerce: null }); payload.ecommerce.transaction_id = makeId(); dl(payload);
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
  }
  if (/\/audit-booked$/.test(path)) purchaseOnce('niacin_audit_purchase_sent', { event: 'purchase', offer: 'audit', offer_type: 'cancel-save', ecommerce: { value: 195, currency: 'USD', items: [{ item_id: 'pl-decision-readiness-audit', item_name: 'P&L Decision-Readiness Audit', item_category: 'cancel-save', price: 195, quantity: 1 }] } });
  if (/\/review-booked$/.test(path)) purchaseOnce('niacin_review_purchase_sent', { event: 'purchase', offer: 'review', offer_type: 'review', offer_id: 'profit-diagnosis', ecommerce: { value: 1295, currency: 'USD', items: [{ item_id: 'profit-diagnosis', item_name: 'The Profit Diagnosis', price: 1295, quantity: 1 }] } });

  /* ---------- Inquiry forms: browser checks the required fields, then a pre-addressed email opens ---------- */
  var FORMS = { 'Request a Strategic Conversation': 'Strategic conversation request', 'Send My Community Details': 'Community partnership inquiry', 'Check Availability': 'Speaking inquiry' };
  document.querySelectorAll('form').forEach(function (form) {
    var sub = form.querySelector('button[type="submit"]');
    if (!sub || !FORMS[sub.textContent.trim()]) return;
    var kind = FORMS[sub.textContent.trim()];
    var status = document.createElement('p'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.className = 'mt-3 text-[15px] text-[color:var(--emerald-deep)]';
    sub.insertAdjacentElement('afterend', status);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var trap = form.querySelector('input[aria-hidden="true"]');
      if (trap && trap.value) return;
      var lines = [], seen = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el === trap || el.type === 'submit') return;
        if (el.type === 'checkbox') { if (!el.checked) return; seen[el.name] = (seen[el.name] ? seen[el.name] + ', ' : '') + el.value; return; }
        var v = (el.value || '').trim(); if (!v) return;
        var lab = el.id && form.querySelector('label[for="' + el.id + '"]');
        var name = lab ? lab.textContent.trim() : el.name;
        lines.push(name + ': ' + v);
      });
      Object.keys(seen).forEach(function (k) { lines.push('Interests: ' + seen[k]); });
      var who = (form.elements.name && form.elements.name.value.trim()) || '';
      var subject = kind + (who ? ': ' + who : '');
      var body = 'Hello Rehana,\n\n' + lines.join('\n') + '\n\nSent from ' + location.hostname + location.pathname;
      window.location.href = 'mailto:rehana@niacinconsulting.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = kind === 'Request a Strategic Conversation' ? 'Thank you — please press Send in your email app to submit your request. Rehana reviews each request, and approved people receive a booking link.' : 'Your email app should now be open with your details ready to send. If it did not open, email rehana@niacinconsulting.com.';
    });
  });

  /* ---------- Founder Decision Score ---------- */
  var card = document.getElementById('fds-card');
  if (card) {
    var DOMAINS = [
      ['visibility', 'I can articulate the decisions my numbers are asking me to make.'],
      ['pricing', 'My pricing is set by economics, not by comparison or emotion.'],
      ['hiring', 'Every hire is modeled against payroll capacity before it’s made.'],
      ['cash', 'Cash flow is an operating rhythm, not a source of surprise.'],
      ['pay', 'I have a repeatable framework for what I pay myself.'],
      ['growth', 'I know what has to be true before I expand.']];
    var OPTIONS = [['Rarely', 1], ['Sometimes', 2], ['Often', 3], ['Consistently', 4]];
    var BANDS = ['Improvised', 'Reactive', 'Emerging', 'Architected'];
    var inputClass = 'mt-2 w-full min-h-[52px] rounded-[3px] border border-[color:var(--emerald-deep)]/25 bg-white px-4 py-3 text-[17px] text-[color:var(--graphite)] focus:border-[color:var(--emerald-deep)] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[color:var(--gold)]';
    var primaryBtn = 'inline-flex min-h-[52px] items-center justify-center rounded-[3px] border border-[color:var(--emerald-deep)] bg-[color:var(--emerald-deep)] px-6 py-3 text-[16px] font-semibold text-[color:var(--warm-white)] transition-colors hover:bg-[color:var(--emerald)] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[color:var(--gold)]';
    var secondaryBtn = 'inline-flex min-h-[52px] items-center justify-center rounded-[3px] border border-[color:var(--emerald-deep)]/35 bg-transparent px-6 py-3 text-[16px] font-semibold text-[color:var(--emerald-deep)] transition-colors hover:border-[color:var(--emerald-deep)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[color:var(--gold)]';
    var h2c = 'font-display text-[clamp(1.4rem,1.1rem+1.2vw,2rem)] font-medium leading-[1.3] text-[color:var(--emerald-deep)] outline-none';
    var root = (document.querySelector('script[src$="assets/js/site.js"]') || {}).src || '/';
    root = root.replace(/assets\/js\/site\.js.*$/, '');
    var privacy = (card.querySelector('a[href*="privacy"]') || {}).getAttribute ? card.querySelector('a[href*="privacy"]').getAttribute('href') : root + 'legal/privacy-and-confidentiality';
    var answers = {}, step = 0, started = false, unlocked = false, lead = null;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var total = function () { return Object.keys(answers).reduce(function (a, k) { return a + answers[k]; }, 0); };
    var complete = function () { return Object.keys(answers).length === DOMAINS.length; };
    var pct = function () { return complete() ? Math.round(total() / (DOMAINS.length * 4) * 100) : 0; };
    var band = function () {
      var p = pct();
      return p >= 80 ? ['Architected', 'You’re operating with executive-grade infrastructure. Advisory work would focus on compounding, not fixing.']
        : p >= 55 ? ['Emerging', 'Frameworks are in place, but decisions still lean on instinct. A tuned system would sharpen the edge.']
        : p >= 30 ? ['Reactive', 'The firm is running, but decisions are made under pressure. Architecture would restore control.']
        : ['Improvised', 'Most consequential decisions are being made without context. This is the highest-leverage moment to install a system.'];
    };
    function render(focus) {
      var onQ = step < DOMAINS.length, answered = Object.keys(answers).length;
      var progress = unlocked ? 100 : Math.round((onQ ? step : DOMAINS.length) / DOMAINS.length * 100);
      var html = '<div class="flex items-center justify-between gap-4 text-[15px] font-semibold text-[color:var(--emerald)]"><span aria-live="polite">' +
        (unlocked ? 'Your score' : onQ ? 'Question ' + (step + 1) + ' of ' + DOMAINS.length : 'Your results are ready') +
        '</span><span class="font-normal text-[#5d6158]">' + answered + ' of ' + DOMAINS.length + ' answered</span></div>' +
        '<div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-[color:var(--emerald-deep)]/10" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '"><div class="h-full rounded-full bg-[color:var(--gold)] transition-[width] duration-300" style="width:' + progress + '%"></div></div>';
      if (onQ) {
        var d = DOMAINS[step];
        html += '<fieldset class="mt-8 sm:mt-10"><legend class="sr-only">Question ' + (step + 1) + ' of ' + DOMAINS.length + ': ' + esc(d[1]) + '</legend>' +
          (step === 0 ? '<p class="mb-5 text-[17px] leading-[1.55] text-[#4f5149]">For each statement, choose the answer that best reflects how the firm operates today, not how you wish it did.</p>' : '') +
          '<h2 tabindex="-1" class="' + h2c + '">' + esc(d[1]) + '</h2><div class="mt-7 grid gap-3 sm:grid-cols-2">' +
          OPTIONS.map(function (o) {
            var act = answers[d[0]] === o[1];
            return '<label class="flex min-h-[60px] cursor-pointer items-center gap-4 rounded-[3px] border px-5 py-3 text-[18px] font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--gold)] ' +
              (act ? 'border-[color:var(--emerald-deep)] bg-[color:var(--emerald-deep)] text-[color:var(--warm-white)]' : 'border-[color:var(--emerald-deep)]/25 bg-white text-[color:var(--emerald-deep)] hover:border-[color:var(--emerald-deep)]') +
              '"><input type="radio" name="q-' + d[0] + '" value="' + o[1] + '"' + (act ? ' checked' : '') + ' class="sr-only"/><span aria-hidden="true" class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ' +
              (act ? 'border-[color:var(--gold)]' : 'border-[color:var(--emerald-deep)]/40') + '">' + (act ? '<span class="h-2.5 w-2.5 rounded-full bg-[color:var(--gold)]"></span>' : '') + '</span>' + o[0] + '</label>';
          }).join('') + '</div><div class="mt-9 flex flex-wrap items-center justify-between gap-3"><button type="button" data-go="back" class="' + secondaryBtn + '"' + (step === 0 ? ' disabled' : '') + '>Back</button>' +
          '<button type="button" data-go="next" class="' + primaryBtn + '"' + (answers[d[0]] === undefined ? ' disabled' : '') + '>' + (step === DOMAINS.length - 1 ? 'See my results' : 'Next question') + '</button></div></fieldset>';
      } else if (complete() && !unlocked) {
        html += '<form data-gate class="mt-8 sm:mt-10" novalidate><h2 tabindex="-1" class="' + h2c + '">Your results are ready</h2><div class="mt-6 grid gap-4 md:grid-cols-2">' +
          '<label class="block"><span class="text-[16px] font-semibold text-[color:var(--emerald-deep)]">First name *</span><input name="first_name" required maxlength="200" autocomplete="given-name" class="' + inputClass + '"/></label>' +
          '<label class="block"><span class="text-[16px] font-semibold text-[color:var(--emerald-deep)]">Email *</span><input name="email" type="email" required maxlength="255" autocomplete="email" class="' + inputClass + '"/></label></div>' +
          '<p class="mt-4 text-[15px] text-[color:var(--muted-foreground)]">Your details stay in your browser unless you choose to email your result to Rehana.</p>' +
          '<input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute -left-[10000px] h-px w-px overflow-hidden"/>' +
          '<div class="mt-7 flex flex-wrap items-center justify-between gap-3"><button type="button" data-go="back" class="' + secondaryBtn + '">Back</button><button type="submit" class="' + primaryBtn + '">See my score</button></div>' +
          '<p class="mt-5 text-[15px] text-[color:var(--muted-foreground)]">See our <a href="' + esc(privacy) + '" class="underline hover:text-[color:var(--gold)]">Privacy Policy</a>.</p></form>';
      } else if (unlocked) {
        var p = pct(), b = band();
        var mail = 'mailto:rehana@niacinconsulting.com?subject=' + encodeURIComponent('Founder Decision Score: ' + p + ' (' + b[0] + ')') + '&body=' + encodeURIComponent(
          'Hello Rehana,\n\nI took the Founder Decision Score.\n\nName: ' + lead.name + '\nEmail: ' + lead.email + '\nScore: ' + p + ' of 100 (' + b[0] + ')\n\n' +
          DOMAINS.map(function (d) { return d[1] + ' ' + OPTIONS.filter(function (o) { return o[1] === answers[d[0]]; })[0][0]; }).join('\n') + '\n');
        html += '<div class="mt-8 sm:mt-10" role="status"><div class="flex flex-wrap items-end gap-x-6 gap-y-2"><span class="num-serif text-[clamp(4.5rem,3rem+5vw,6.5rem)] leading-none text-[color:var(--emerald-deep)]">' + p + '</span><span class="pb-3 font-sans text-[18px] font-medium text-[#4f5149]">of 100</span><span class="pb-3 font-display text-[28px] text-[#7a5a12]">' + b[0] + '</span></div>' +
          '<div class="mt-7 max-w-[560px]" aria-hidden="true"><div class="relative"><div class="grid h-3 grid-cols-[30fr_25fr_25fr_20fr] gap-[3px] overflow-hidden rounded-full">' +
          BANDS.map(function (x) { return '<span class="' + (x === b[0] ? 'bg-[color:var(--emerald-deep)]' : 'bg-[#E3DCCB]') + '"></span>'; }).join('') +
          '</div><span class="absolute top-1/2 h-6 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--gold)]" style="left:' + p + '%"></span></div><div class="mt-2 grid grid-cols-[30fr_25fr_25fr_20fr] gap-[3px] text-[14px] font-medium text-[#4f5149]">' +
          BANDS.map(function (x) { return '<span' + (x === b[0] ? ' class="font-semibold text-[color:var(--emerald-deep)]"' : '') + '>' + x + '</span>'; }).join('') + '</div></div>' +
          '<p class="mt-6 max-w-[56ch] text-[18px] leading-[1.6] text-[#4f5149]">' + b[1] + '</p>' +
          '<div class="mt-8 flex flex-wrap gap-3"><a href="' + root + 'profit-diagnosis" class="' + primaryBtn + '">See the Profit Diagnosis — $1,295</a><a href="' + root + 'strategic-conversation" class="' + secondaryBtn + '">Request a Strategic Conversation</a></div>' +
          '<p class="mt-6 text-[15px] text-[color:var(--muted-foreground)]">Want Rehana to see your result? <a class="underline hover:text-[color:var(--gold)]" href="' + mail + '">Email it to her</a>.</p></div>';
      }
      card.innerHTML = html;
      if (focus) { var h = card.querySelector('h2'); if (h) h.focus(); }
    }
    card.addEventListener('change', function (e) {
      var r = e.target; if (r.type !== 'radio') return;
      if (!started) { started = true; dl({ event: 'score_started' }); }
      answers[r.name.slice(2)] = Number(r.value); render(false);
      var chosen = card.querySelector('input[name="' + r.name + '"][value="' + r.value + '"]'); if (chosen) chosen.focus();
    });
    card.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (!g || g.disabled) return;
      step = g.dataset.go === 'next' ? step + 1 : (step >= DOMAINS.length ? DOMAINS.length - 1 : step - 1);
      render(true);
    });
    card.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      if (f.company_url.value) return;
      if (!f.reportValidity()) return;
      lead = { name: f.first_name.value.trim(), email: f.email.value.trim() };
      unlocked = true; dl({ event: 'generate_lead', lead_source: 'founder_decision_score' });
      render(false);
    });
    render(false);
  }
})();
