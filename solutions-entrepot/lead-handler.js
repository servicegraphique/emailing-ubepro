/* =====================================================================
   Envoi des leads - LP « solutions entrepôt »
   ---------------------------------------------------------------------
   Même format que les autres LP UbePro :
   - CRM HelloLead : { payload: { formId, id, data } } en text/plain (no-cors)
   - Google Sheets : champs à plat en form-urlencoded
   - champs : nom, prenom, mail, telephone, societe, code_postal, source,
     categorie, user, question_N / reponse_N, autre_info_fj, utm_* / ltm_*,
     gclid, msclkid…
   Suivi par l'adresse de la page (majuscules indifférentes) :
     ltm_source ou utm_source     -> source
     ltm_category ou utm_category -> categorie
     ltm_user ou utm_user         -> user
     ltm_typ ou utm_typ           -> page de remerciement après l'envoi
   Les données techniques (adresse complète, navigateur) ne partent qu'avec le
   consentement « mesure ».
   Mode test (aucun envoi) : localhost, aperçu *.e2b.app, fichier local
   ou ?test=1 dans l'adresse.
   ===================================================================== */
var UBE_CONFIG = {
  // Les demandes partent vers les deux destinations.
  // 1. Google Sheets : script partagé « Ubepro Leads », le même que vos LP AGV/AMR.
  googleScriptUrl: 'https://script.google.com/macros/s/AKfycbwrbyCb9-cAmIRPGNvnb-aM-CkhQAerrkfP3_HSw-ewmThxsn4vbZt5daaq2aOnL01a1w/exec',
  // 2. CRM HelloLead : identifiant du formulaire de cette LP.
  formId: 'e12457896322254t',
  leadApiUrl: 'https://mc.hellolead.pro/mon_compte/api/webflow/get_information.php',
  // Exiger la vérification du mobile par SMS (comme vos autres LP).
  smsVerification: true,
  // Attente avant d'aller sur la page de remerciement (?ltm_typ=chemin).
  delaiRedirection: 3000,
  // Compter les visites et les formulaires commencés, sans cookie ni donnée
  // personnelle : uniquement avec le script dédié apps-script/leads-entrepot.gs.
  // Laisser false avec le script partagé, qui n'est pas prévu pour cela.
  mesureAnonyme: false,
  testHosts: [/^localhost$/, /^127\./, /\.e2b\.app$/]
};

(function () {
  'use strict';
  var params = {};
  new URLSearchParams(window.location.search).forEach(function (value, key) {
    var name = key.toLowerCase();
    var clean = value.replace(/[<>]/g, '').trim().slice(0, 500);
    if (clean && !params[name]) params[name] = clean;
  });
  // Première valeur renseignée parmi les noms de paramètres donnés.
  function param() {
    for (var i = 0; i < arguments.length; i++) {
      if (params[arguments[i]]) return params[arguments[i]];
    }
    return '';
  }
  var isTest = window.location.protocol === 'file:' || param('test') === '1' ||
    UBE_CONFIG.testHosts.some(function (re) { return re.test(window.location.hostname); });
  var submissionId = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID()
    : 'lp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

  if (isTest) {
    var banner = document.querySelector('[data-test-banner]');
    if (banner) banner.hidden = false;
    // Faux service SMS : rien n'est envoyé, le code attendu est 123456.
    window.SMS_VERIFICATION_CONFIG = {
      cooldown: 10,
      transport: function (url, options) {
        var body = options.body;
        var ok = body.get('action') !== 'verifier_code' || body.get('code') === '123456';
        var reply = ok ? { status: 'ok' } : { message: 'Code incorrect (mode test : 123456).' };
        return Promise.resolve(new Response(JSON.stringify(reply), { status: ok ? 200 : 422 }));
      }
    };
  }

  function consent() {
    try {
      return JSON.parse(window.localStorage.getItem('ubeproCookiePreferencesV1') || '{}');
    } catch (e) { return {}; }
  }

  // Quand la page est ouverte depuis l'outil interne hellodevis.fr, celui-ci
  // transmet le conseiller et la campagne : ces valeurs priment sur l'adresse.
  var fromTool = {};
  window.addEventListener('message', function (event) {
    if (!/^https:\/\/([\w-]+\.)*hellodevis\.fr$/.test(event.origin)) return;
    var message = event.data;
    if (!message || message.id_user === undefined || message.id_user === null) return;
    [['user', message.id_user], ['categorie', message.categorie], ['source', message.source]].forEach(function (pair) {
      if (pair[1] !== undefined && pair[1] !== null) {
        fromTool[pair[0]] = String(pair[1]).replace(/[<>]/g, '').trim().slice(0, 500);
      }
    });
  });

  function field(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
  }
  function normalizePhone(value) {
    var p = String(value || '').replace(/[\s().-]/g, '');
    if (/^(\+|00)33/.test(p)) p = '0' + p.replace(/^(\+|00)33/, '');
    return p.replace(/\D/g, '');
  }
  function answer(form, num) {
    var checked = form.querySelectorAll('input[name^="reponse_' + num + '"]:checked');
    return Array.prototype.map.call(checked, function (input) {
      // Cases à cocher : libellé affiché ; boutons radio : valeur.
      return input.type === 'checkbox' ? input.nextElementSibling.textContent.trim() : input.value;
    }).join(', ');
  }

  function buildData(form) {
    var telephone = normalizePhone(field(form, 'telephone'));
    var data = {
      nom: field(form, 'nom'),
      prenom: field(form, 'prenom'),
      mail: field(form, 'mail').toLowerCase(),
      telephone: telephone,
      telephone_verifie: (window.smsVerification && window.smsVerification.estVerifie(telephone)) ? 'oui' : 'non',
      societe: field(form, 'societe'),
      code_postal: field(form, 'code_postal'),
      source: fromTool.source || param('ltm_source', 'utm_source', 'source'),
      categorie: fromTool.categorie || param('ltm_category', 'utm_category', 'categorie', 'category'),
      coordonnee: '1',
      consentement: form.elements.consentement.checked ? 'oui' : 'non'
    };
    var recap = [];
    [1, 2, 3].forEach(function (num) {
      data['question_' + num] = field(form, 'question_' + num);
      data['reponse_' + num] = answer(form, num);
      if (data['reponse_' + num]) {
        recap.push(data['question_' + num].replace(/\s*\?$/, '') + ' : ' + data['reponse_' + num]);
      }
    });
    data.autre_info_fj = recap.join('\n');
    var user = fromTool.user || param('ltm_user', 'utm_user', 'user');
    if (user) data.user = user;
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'utm_category',
      'utm_user', 'ltm_source', 'ltm_category', 'ltm_typ', 'ltm_user',
      'gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid'].forEach(function (key) {
      if (param(key)) data[key] = param(key);
    });
    if (consent().analytics) {
      data.page_url = window.location.href.slice(0, 1000);
      data.page_referrer = document.referrer.split('?')[0].slice(0, 1000);
      data.user_agent = navigator.userAgent.slice(0, 300);
      data.langue = (navigator.language || '').slice(0, 20);
    }
    return data;
  }

  function sendCrm(data) {
    return fetch(UBE_CONFIG.leadApiUrl, {
      method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ payload: { formId: UBE_CONFIG.formId, id: submissionId, data: data } })
    });
  }
  function sendSheet(data) {
    // Mêmes champs que vos autres LP, même vides.
    var row = Object.assign({
      form_id: UBE_CONFIG.formId, id_lead: submissionId, civilite: '', ville: '', site: '',
      solution: data.reponse_1, enjeu: data.autre_info_fj, website: ''
    }, data);
    var controller = window.AbortController ? new window.AbortController() : null;
    var timer = controller && window.setTimeout(function () { controller.abort(); }, 15000);
    return fetch(UBE_CONFIG.googleScriptUrl, {
      method: 'POST', mode: 'cors', credentials: 'omit', body: new URLSearchParams(row),
      signal: controller ? controller.signal : undefined
    })
      .then(function (r) { return r.json(); })
      .then(function (json) { if (!json || json.status !== 'ok') throw new Error('Réponse Sheets inattendue'); })
      .finally(function () { window.clearTimeout(timer); });
  }

  /* Page de remerciement demandée par l'adresse, toujours sur le même domaine. */
  function thankYouUrl() {
    var path = param('ltm_typ', 'utm_typ').replace(/^\/+/, '');
    return /^[\w\-.\/]{1,200}$/.test(path) ? window.location.origin + '/' + path : '';
  }
  /* Comme sur vos autres LP : la page de remerciement relit ces valeurs. */
  function remember(data) {
    try {
      ['nom', 'prenom', 'societe', 'code_postal', 'mail', 'telephone'].forEach(function (key) {
        window.localStorage.setItem(key, data[key]);
      });
      window.localStorage.setItem('source', data.source);
    } catch (e) {}
  }

  /** Envoie le lead. Résout avec { test, data, redirect } ; rejette avec un message affichable. */
  function submit(form) {
    var data = buildData(form);
    var result = { test: isTest, data: data, redirect: '' };
    if (field(form, 'website')) return Promise.resolve(result); // robot : on n'envoie rien
    if (isTest) {
      result.redirect = thankYouUrl();
      console.info('[lp] Mode test, lead NON envoyé :', { formId: UBE_CONFIG.formId, id: submissionId, data: data });
      return Promise.resolve(result);
    }
    var failure = 'Nous n’avons pas pu transmettre votre demande. Réessayez ou écrivez-nous à contact@ubepro.fr.';
    var deliveries = [];
    if (UBE_CONFIG.googleScriptUrl) deliveries.push(sendSheet(data));
    if (UBE_CONFIG.formId) deliveries.push(sendCrm(data));
    if (!deliveries.length) {
      console.error('[lp] Aucune destination : renseignez googleScriptUrl ou formId dans lead-handler.js.');
      return Promise.reject(new Error(failure));
    }
    return Promise.allSettled(deliveries).then(function (states) {
      if (states.every(function (s) { return s.status === 'rejected'; })) throw new Error(failure);
      if (window.gtag && consent().analytics) window.gtag('event', 'generate_lead', { solutions: data.reponse_1 });
      result.redirect = thankYouUrl();
      if (result.redirect) remember(data);
      return result;
    });
  }

  /* ---------- Mesure anonyme : une fois par page et par type ---------- */
  var counted = {};
  function track(type) {
    if (counted[type] || !UBE_CONFIG.mesureAnonyme || navigator.webdriver) return;
    counted[type] = true;
    var event = {
      evenement: type,
      utm_campaign: param('utm_campaign'),
      utm_medium: param('utm_medium'),
      utm_content: param('utm_content'),
      source: param('ltm_source', 'utm_source', 'source'),
      solution: param('solution')
    };
    if (isTest) { console.info('[lp] Mode test, événement NON compté :', event); return; }
    if (!UBE_CONFIG.googleScriptUrl) return;
    fetch(UBE_CONFIG.googleScriptUrl, {
      method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true,
      body: new URLSearchParams(event)
    }).catch(function () {});
  }
  // Les filtres antispam ouvrent les liens tout seuls : une « visite » n'est
  // comptée qu'après un geste du visiteur ou 10 secondes d'affichage.
  var gestures = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown'];
  function visit() {
    gestures.forEach(function (name) { window.removeEventListener(name, visit); });
    track('visite');
  }
  gestures.forEach(function (name) { window.addEventListener(name, visit, { passive: true }); });
  window.setTimeout(function () { if (document.visibilityState === 'visible') visit(); }, 10000);

  window.lpLead = {
    isTest: isTest,
    track: track,
    config: UBE_CONFIG,
    normalizePhone: normalizePhone,
    submit: submit,
    preview: function () { // contrôle qualité depuis la console
      return { payload: { formId: UBE_CONFIG.formId, id: submissionId, data: buildData(document.getElementById('lead-form')) } };
    }
  };
})();
