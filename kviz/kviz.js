(function () {
  'use strict';
  document.documentElement.lang = 'hu';

  /* ---------- Szerkeszthető tartalom ---------- */
  var PHONES = ['+36 20 473 2775', '+36 70 453 0741'];
  var SITE_URL = 'https://www.fiderageneral.com/?utm_source=kviz&utm_medium=landing';
  /* A lead-fogadó (Cloudflare Worker) címe. Ha nem elérhető, az űrlap hibát és a telefonszámokat mutatja. */
  var LEAD_ENDPOINT = 'https://fidera-lead.infofiderageneral.workers.dev/';
  var PIXEL_ID = '987476307736070'; /* Meta Pixel: csak hozzájárulás után töltődik be */
  var TRUST = ['Visszahívás 24 órán belül', 'Garancia a munkára'];

  var ZIP = { id: 'iranyitoszam', q: 'Mi az ingatlan irányítószáma?', hint: 'Így tudjuk, hogy a címére ki tudunk-e szállni.', type: 'zip' };

  var CAMPS = {
    kazan: {
      tag: ['Kazáncsere', 'Budapest · Pest vármegye'],
      h1: 'Kérjen ajánlatot kazáncserére.',
      sub: 'Négy rövid kérdés, aztán jelentkezünk.',
      lead: 'Pár kattintás után 24 órán belül visszahívjuk, és egyeztetünk a helyszíni felmérésről.',
      next: ['Visszahívjuk, és egyeztetünk.', 'Helyszíni felmérés.', 'Írásos árajánlat.'],
      urgentNote: 'Ha a fűtés most nem működik, ne várjon a visszahívásra: hívjon minket közvetlenül.',
      steps: [
        { id: 'kazan', q: 'Milyen a mostani kazánja?', hint: 'Nem tudja? Semmi gond, a helyszínen megnézzük.', type: 'choice', options: [
          { v: 'kemenyes', l: 'Kéményes (nyílt égésterű)' }, { v: 'turbos', l: 'Turbós (zárt égésterű)' },
          { v: 'kondenzacios', l: 'Kondenzációs' }, { v: 'nem-tudom', l: 'Nem tudom' } ] },
        { id: 'helyzet', q: 'Mikor kellene elvégezni a cserét?', type: 'choice', options: [
          { v: 'surgos', l: 'Azonnal, mert nem működik', urgent: true }, { v: 'honapon-belul', l: 'Egy hónapon belül' },
          { v: 'szezon-utan', l: 'A fűtési szezon után' } ] },
        { id: 'meret', q: 'Mekkora a fűtendő terület?', hint: 'Durván elég, a pontos méretet úgyis felmérjük.', type: 'choice', options: [
          { v: '80-alatt', l: '80 m² alatt' }, { v: '80-150', l: '80–150 m²' },
          { v: '150-felett', l: '150 m² felett' }, { v: 'nem-tudom', l: 'Nem tudom' } ] },
        ZIP ]
    },
    gepeszet: {
      tag: ['Épületgépészet', 'Víz · gáz · fűtés'],
      h1: 'Kérjen árajánlatot gépészeti munkára.',
      sub: 'Mondja el, mit tervez, mi pedig jelentkezünk.',
      lead: 'Írja le röviden a tervet. 24 órán belül visszahívjuk, és átbeszéljük a részleteket.',
      next: ['Visszahívjuk, és egyeztetünk.', 'Helyszíni felmérés.', 'Írásos árajánlat.'],
      urgentNote: 'Ha hiba van, ne várjon a visszahívásra: hívjon minket közvetlenül.',
      steps: [
        { id: 'ingatlan', q: 'Új építés vagy felújítás?', type: 'choice', options: [
          { v: 'uj-haz', l: 'Új ház építése' }, { v: 'haz-felujitas', l: 'Meglévő ház felújítása' },
          { v: 'lakas-felujitas', l: 'Lakás felújítása' }, { v: 'egy-munka', l: 'Csak egy konkrét munka' } ] },
        { id: 'munka', q: 'Mire kér árajánlatot?', type: 'choice', options: [
          { v: 'futes', l: 'Fűtés (kazán, radiátor, padlófűtés)' }, { v: 'viz', l: 'Víz- és csőszerelés' },
          { v: 'gaz', l: 'Gázvezeték, gázkészülék' }, { v: 'teljes', l: 'Több is: teljes gépészet' } ] },
        { id: 'helyzet', q: 'Mikor kezdődhet a munka?', type: 'choice', options: [
          { v: 'surgos', l: 'Hiba van, sürgős', urgent: true }, { v: 'honapon-belul', l: 'Egy hónapon belül' },
          { v: '1-3-honap', l: '1–3 hónapon belül' }, { v: 'tervezes', l: 'Még csak tervezek' } ] },
        ZIP ]
    },
    karbantartas: {
      tag: ['Karbantartás', 'Javítás · szerviz'],
      h1: 'Kérjen időpontot a készülékéhez.',
      sub: 'Pár adat a készülékről, és jelentkezünk.',
      lead: 'Mondja el, milyen készüléke van, és mi a gond. 24 órán belül visszahívjuk, és időpontot egyeztetünk.',
      next: ['Visszahívjuk, és időpontot egyeztetünk.', 'Kiszállunk, és megnézzük a készüléket.', 'Elvégezzük a munkát.'],
      urgentNote: 'Ha a készülék nem működik, ne várjon a visszahívásra: hívjon minket közvetlenül.',
      steps: [
        { id: 'keszulek', q: 'Milyen készüléket érint?', hint: 'Nem biztos benne? Válassza a „Nem tudom\u201d lehetőséget, a helyszínen kiderül.', type: 'choice', options: [
          { v: 'kazan', l: 'Gázkazán (fűtés)' }, { v: 'bojler', l: 'Gázbojler vagy átfolyós vízmelegítő' },
          { v: 'konvektor', l: 'Konvektor' }, { v: 'nem-tudom', l: 'Nem tudom' } ] },
        { id: 'helyzet', q: 'Miben segíthetünk?', type: 'choice', options: [
          { v: 'evi', l: 'Éves karbantartás' }, { v: 'nem-fut', l: 'Nem fűt rendesen', urgent: true },
          { v: 'nincs-melegviz', l: 'Nincs melegvíz', urgent: true }, { v: 'hibakod', l: 'Hibakódot ír ki', urgent: true },
          { v: 'hang-szivargas', l: 'Szokatlan hang vagy vízszivárgás', urgent: true } ] },
        { id: 'tipus', q: 'Mi a készülék márkája és típusa?', hint: 'Nem kötelező. A típustáblán találja, például: Vaillant ecoTEC plus 246.', type: 'text' },
        ZIP ]
    }
  };

  /* ---------- Segédek ---------- */
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function h(tag, props) {
    var e = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v === false || v == null) return;
      if (k === 'class') e.className = v;
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    kids.forEach(function add(c) {
      if (Array.isArray(c)) return c.forEach(add);
      if (c == null || c === false) return;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return e;
  }
  function $(id) { return document.getElementById(id); }
  function tel(p) { return 'tel:' + p.replace(/\s/g, ''); }
  function areaOk(z) { var n = +z; return (n >= 1011 && n <= 1239) || (n >= 2000 && n <= 2399) || (n >= 2600 && n <= 2799); } // csak kényelmi réteg; a pontos lista a szerveren van
  function phoneDigits(p) { var d = p.replace(/\D/g, ''); if (d.indexOf('36') === 0) d = d.slice(2); else if (d.indexOf('06') === 0) d = d.slice(2); return d; }
  function callLinks() { return h('div', { class: 'phones' }, PHONES.map(function (p) { return h('a', { href: tel(p) }, p); })); }
  function uuid() { try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function fill(el) { el.replaceChildren.apply(el, Array.prototype.slice.call(arguments, 1).filter(function (n) { return n != null; })); }

  /* ---------- Kampány és forrás (UTM, fbclid) ---------- */
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid'];
  var attr = (function () {
    var a = {};
    try { a = JSON.parse(sessionStorage.getItem('fq_attr') || '{}') || {}; } catch (e) {}
    try { var q = new URLSearchParams(location.search); ATTR_KEYS.forEach(function (k) { var v = q.get(k); if (v) a[k] = v.slice(0, 200); }); } catch (e) {}
    if (!a.landing) a.landing = location.pathname;
    try { sessionStorage.setItem('fq_attr', JSON.stringify(a)); } catch (e) {}
    return a;
  })();
  function campFromUrl() {
    var k = '';
    try { k = new URLSearchParams(location.search).get('k') || ''; } catch (e) {}
    var hk = location.hash.replace('#', '');
    if (CAMPS[hk]) k = hk;
    return CAMPS[k] ? k : 'kazan';
  }

  /* ---------- Hozzájárulás (a választás megmarad) ---------- */
  var CKEY = 'fidera_consent';
  function getConsent() { try { return localStorage.getItem(CKEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CKEY, v); } catch (e) {} }


  /* ---------- Meta Pixel (kizárólag hozzájárulással) ---------- */
  var pixelOn = false;
  function loadPixel() {
    if (pixelOn || !PIXEL_ID) return;
    pixelOn = true;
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
  function trackLead(eventId) {
    try { if (pixelOn && window.fbq) window.fbq('track', 'Lead', { content_name: state.camp }, { eventID: eventId }); } catch (e) {}
  }

  /* ---------- Küldés ---------- */
  function buildPayload(v) {
    var c = CAMPS[state.camp], summary = [];
    c.steps.forEach(function (s) {
      var val = state.answers[s.id];
      if (val == null) return;
      var label = val;
      if (s.type === 'text' && !val) label = 'nincs megadva';
      if (s.options) s.options.forEach(function (o) { if (o.v === val) label = o.l; });
      summary.push({ q: s.q, a: String(label) });
    });
    return {
      campaign: state.camp, answers: state.answers, summary: summary, urgent: isUrgent(),
      contact: { name: v.name, phone: v.phone, email: v.email },
      consents: { privacy: true },
      attribution: attr, eventId: uuid(), elapsedMs: Date.now() - state.t0, page: location.pathname
    };
  }
  function sendLead(payload) {
    if (!LEAD_ENDPOINT || !window.fetch) return Promise.reject(new Error('no-endpoint'));
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    return fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined, credentials: 'omit' })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('http-' + r.status); }, function (e) { clearTimeout(t); throw e; });
  }

  /* ---------- Állapot és előzmények (a telefon „vissza" gombja egy kérdést lép vissza) ---------- */
  var state, timer;
  var canHist = !!(window.history && history.pushState);
  function fresh(camp) { return { camp: camp, idx: 0, answers: {}, contact: {}, done: false, sent: false, urgent: false, t0: Date.now() }; }
  function isUrgent() {
    return CAMPS[state.camp].steps.some(function (st) {
      return st.options && st.options.some(function (o) { return o.urgent && state.answers[st.id] === o.v; });
    });
  }
  function pushStep(i) { if (!canHist) return; try { history.pushState({ fq: 1, i: i }, ''); } catch (e) {} }
  if (canHist) { try { history.replaceState({ fq: 1, i: 0 }, ''); } catch (e) {} }

  /* ---------- Nyomásmérő ---------- */
  (function ticks() {
    var g = $('gTicks'), ns = 'http://www.w3.org/2000/svg';
    for (var i = 0; i <= 10; i++) {
      var a = Math.PI - i * Math.PI / 10, l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', 60 + 36 * Math.cos(a)); l.setAttribute('y1', 60 - 36 * Math.sin(a));
      l.setAttribute('x2', 60 + 42 * Math.cos(a)); l.setAttribute('y2', 60 - 42 * Math.sin(a));
      l.setAttribute('stroke-width', i % 5 === 0 ? 2.5 : 1.5); l.setAttribute('class', 'g-tick');
      g.appendChild(l);
    }
  })();
  function setGauge(frac, step, time, valueText) {
    $('gFill').setAttribute('stroke-dasharray', (frac * 100).toFixed(1) + ' 100');
    $('gNeedle').style.transform = 'rotate(' + (-90 + 180 * frac).toFixed(1) + 'deg)';
    var p = $('progress');
    p.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
    p.setAttribute('aria-valuetext', valueText);
    $('progStep').textContent = step; $('progTime').textContent = time;
  }

  /* ---------- Megjelenítés ---------- */
  function reveal(title) {
    try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); }
    var card = $('card'), r = card.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.5) card.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }

  function render(moved) {
    var c = CAMPS[state.camp], total = c.steps.length + 1;
    var tg = $('tag'); tg.firstChild.textContent = c.tag[0]; tg.lastChild.textContent = c.tag[1];
    $('h1').textContent = c.h1; $('sub').textContent = c.sub; $('lead').textContent = c.lead;
    $('seg').setAttribute('data-pos', String({ kazan: 0, karbantartas: 1, gepeszet: 2 }[state.camp]));
    document.querySelectorAll('#seg [data-camp]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.camp === state.camp)); });
    var tl = $('trust'); tl.replaceChildren();
    TRUST.forEach(function (t) {
      var li = h('li', null, t);
      li.insertAdjacentHTML('afterbegin', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>');
      tl.appendChild(li);
    });
    var area = h('li', null, 'Budapest és Pest vármegye');
    area.insertAdjacentHTML('afterbegin', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>');
    tl.appendChild(area);
    var back = $('back');
    var hideBack = state.done || state.idx === 0;
    back.classList.toggle('off', hideBack);
    if (hideBack) back.setAttribute('tabindex', '-1'); else back.removeAttribute('tabindex');

    var stage = $('stage'), title;
    if (state.done) {
      setGauge(1, 'Kész', 'Megkaptuk a kérését', 'Kész');
      title = h('h2', { class: 'q', id: 'stepTitle', tabindex: '-1' }, 'Megkaptuk, ' + (state.contact.name || '') + '.');
      fill(stage, title,
        h('p', { class: 'hint' }, '24 órán belül hívjuk ezekről a számokról. Mentse el őket, hogy felismerje a hívást.'),
        callLinks(),
        h('ol', { class: 'next' }, c.next.map(function (t) { return h('li', null, t); })),
        state.urgent ? h('p', { class: 'notice' }, c.urgentNote) : null,
        h('a', { class: 'site-link', href: SITE_URL, target: '_blank', rel: 'noopener' }, 'Ismerje meg a Fiderát: www.fiderageneral.com'));
    } else if (state.idx < c.steps.length) {
      var s = c.steps[state.idx];
      setGauge(state.idx / total, (state.idx + 1) + ' / ' + total, 'kb. 45 másodperc', (state.idx + 1) + '. lépés ' + total + '-ből');
      title = h('h2', { class: 'q', id: 'stepTitle', tabindex: '-1' }, s.q);
      fill(stage, title, s.hint ? h('p', { class: 'hint' }, s.hint) : null, s.type === 'zip' ? zipStep(s) : s.type === 'text' ? textStep(s) : choiceStep(s));
    } else {
      setGauge(state.idx / total, total + ' / ' + total, 'Utolsó lépés', 'Utolsó lépés');
      title = h('h2', { class: 'q', id: 'stepTitle', tabindex: '-1' }, 'Hova hívjuk vissza?');
      fill(stage, title, contactStep());
    }
    stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
    if (moved) reveal(title);
  }

  function choiceStep(s) {
    return h('div', { class: 'opts', role: 'group', 'aria-labelledby': 'stepTitle' }, s.options.map(function (o) {
      var on = state.answers[s.id] === o.v;
      return h('button', { type: 'button', class: 'opt' + (on ? ' sel' : ''), 'aria-pressed': String(on),
        onclick: function (e) {
          state.answers[s.id] = o.v;
          var btn = e.currentTarget;
          btn.parentNode.querySelectorAll('.opt').forEach(function (b) { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true');
          clearTimeout(timer); timer = setTimeout(function () { go(1); }, reduce ? 0 : 240);
        } }, o.l);
    }));
  }

  function textStep(s) {
    var input = h('input', { class: 'input', id: 'tipus', name: 'tipus', type: 'text', autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: 'next', spellcheck: 'false', maxlength: '60', 'aria-label': 'Márka és típus', placeholder: 'Márka és típus', value: state.answers[s.id] || '' });
    return h('form', { class: 'form', novalidate: true, onsubmit: function (e) {
      e.preventDefault(); state.answers[s.id] = input.value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60); go(1); } },
      h('div', { class: 'field' }, input), h('button', { type: 'submit', class: 'btn wide' }, 'Tovább'));
  }

  function zipStep(s) {
    var err = h('p', { class: 'err', id: 'zipErr', role: 'alert' });
    var next = h('button', { type: 'submit', class: 'btn wide' }, 'Tovább');
    var input = h('input', { class: 'input zip', id: 'zip', name: 'iranyitoszam', type: 'text', inputmode: 'numeric', autocomplete: 'postal-code', enterkeyhint: 'next', spellcheck: 'false', maxlength: '4', 'aria-describedby': 'zipErr', 'aria-label': 'Irányítószám', placeholder: '1051', value: state.answers[s.id] || '' });
    function check() {
      input.value = input.value.replace(/\D/g, '').slice(0, 4);
      var z = input.value, ok = z.length === 4 && areaOk(z);
      next.disabled = !ok;
      err.textContent = z.length === 4 && !ok ? 'Erre a címre sajnos nem tudunk kiszállni. Budapesten és Pest vármegyében dolgozunk.' : '';
      input.setAttribute('aria-invalid', String(z.length === 4 && !ok));
    }
    input.addEventListener('input', check); check();
    return h('form', { class: 'form', novalidate: true, onsubmit: function (e) {
      e.preventDefault(); check(); if (next.disabled) return; state.answers[s.id] = input.value; go(1); } },
      h('div', { class: 'field' }, input, err), next);
  }

  function contactStep() {
    var f = state.contact;
    function field(id, label, note, attrs, errId) {
      return h('div', { class: 'field' },
        h('label', { for: id }, label, note ? h('span', { class: 'opt-note' }, ' ' + note) : null),
        h('input', Object.assign({ class: 'input', id: id, name: id, value: f[id] || '', 'aria-describedby': errId }, attrs)),
        h('p', { class: 'err', id: errId, role: 'alert' }));
    }
    var form = h('form', { class: 'form', novalidate: true },
      isUrgent() ? h('p', { class: 'notice flush' }, 'Sürgős? Ne várjon a visszahívásra, hívjon most: ', h('a', { href: tel(PHONES[0]) }, PHONES[0])) : null,
      field('name', 'Név', '', { type: 'text', autocomplete: 'name', autocapitalize: 'words', enterkeyhint: 'next', maxlength: '80' }, 'nameErr'),
      field('phone', 'Telefonszám', '', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', enterkeyhint: 'next', spellcheck: 'false', maxlength: '20', placeholder: '20 123 4567' }, 'phoneErr'),
      h('p', { class: 'help tight' }, 'Csak az egyeztetéshez hívjuk.'),
      field('email', 'E-mail', '(nem kötelező)', { type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'none', enterkeyhint: 'done', spellcheck: 'false', maxlength: '120' }, 'emailErr'),
      h('div', { class: 'hp', 'aria-hidden': 'true' }, h('input', { type: 'text', id: 'website', name: 'website', tabindex: '-1', autocomplete: 'off' })),
      h('div', { class: 'checks' },
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'consent', checked: f.consent === true, 'aria-describedby': 'consentErr' }), h('span', null, 'Elolvastam az ', h('a', { href: '../adatkezeles/', target: '_blank', rel: 'noopener' }, 'adatkezelési tájékoztatót'), ', és hozzájárulok az adataim kezeléséhez az ajánlatadás céljából.')),
        h('p', { class: 'err', id: 'consentErr', role: 'alert' })),
      h('p', { class: 'err', id: 'sendErr', role: 'alert' }),
      h('button', { type: 'submit', class: 'btn wide' }, 'Kérem a visszahívást'));

    function readForm() {
      return { name: $('name').value.trim(), phone: $('phone').value.trim(), email: $('email').value.trim(),
        consent: $('consent').checked };
    }
    form.addEventListener('input', function () { state.contact = readForm(); });
    form.addEventListener('change', function () { state.contact = readForm(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = readForm(), pd = phoneDigits(v.phone), ok = true;
      function setE(inp, err, msg) { $(err).textContent = msg; var el = $(inp); if (el) el.setAttribute('aria-invalid', String(!!msg)); if (msg) ok = false; }
      setE('name', 'nameErr', v.name.length < 2 ? 'Írja be a nevét.' : '');
      setE('phone', 'phoneErr', pd.length < 8 || pd.length > 9 ? 'Adjon meg magyar telefonszámot, például 20 123 4567.' : '');
      setE('email', 'emailErr', v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) ? 'Ellenőrizze az e-mail címet.' : '');
      setE('consent', 'consentErr', !v.consent ? 'A továbblépéshez el kell fogadnia az adatkezelési tájékoztatót.' : '');
      state.contact = v;
      if (!ok) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      function finish() {
        state.urgent = isUrgent(); state.done = true; state.sent = true;
        pushStep(CAMPS[state.camp].steps.length + 1);
        render(true);
      }
      if (state.sent || $('website').value) { finish(); return; } /* ismételt küldés vagy bot: nincs új lead */
      var btn = form.querySelector('button[type="submit"]'), sendErr = $('sendErr');
      sendErr.textContent = ''; btn.disabled = true; btn.textContent = 'Küldés…';
      var pl = buildPayload(v);
      sendLead(pl).then(function () { trackLead(pl.eventId); finish(); }, function () {
        btn.disabled = false; btn.textContent = 'Kérem a visszahívást';
        sendErr.textContent = 'Nem sikerült elküldeni. Próbálja újra, vagy hívjon minket: ' + PHONES.join(' vagy ') + '.';
      });
    });
    return form;
  }

  function go(d) {
    clearTimeout(timer);
    state.idx = Math.max(0, state.idx + d);
    if (d > 0) pushStep(state.idx);
    render(true);
  }

  /* ---------- Vezérlők ---------- */
  $('back').addEventListener('click', function () {
    var st = canHist && history.state;
    if (st && st.fq === 1 && st.i === state.idx && state.idx > 0) history.back(); else go(-1);
  });
  window.addEventListener('popstate', function (e) {
    var s = e.state;
    if (!s || s.fq !== 1) return; // hash-váltás: a hashchange kezeli
    clearTimeout(timer);
    var total = CAMPS[state.camp].steps.length;
    if (s.i > total && state.sent) { state.done = true; state.idx = total; }
    else { state.done = false; state.idx = Math.min(s.i, total); }
    render(true);
  });
  document.querySelectorAll('#seg [data-camp]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.camp;
      if (k === state.camp) return;
      clearTimeout(timer); state = fresh(k);
      try { history.replaceState({ fq: 1, i: 0 }, '', '#' + k); } catch (e) { location.hash = k; return; }
      render(false);
    });
  });
  window.addEventListener('hashchange', function () { state = fresh(campFromUrl()); render(false); });

  var consentBar = $('consent'), page = $('page');
  function closeConsent() { consentBar.hidden = true; page.classList.remove('pad-consent'); }
  if (getConsent() === 'yes') loadPixel();
  if (getConsent()) closeConsent(); else { consentBar.hidden = false; page.classList.add('pad-consent'); }
  document.querySelectorAll('[data-consent]').forEach(function (b) {
    b.addEventListener('click', function () {
      setConsent(b.dataset.consent); closeConsent();
      if (b.dataset.consent === 'yes') loadPixel();
    });
  });

  state = fresh(campFromUrl());
  render(false);
})();
