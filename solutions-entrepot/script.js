/* Interactions de la page : formulaire en 2 étapes, présélection depuis
   l'email (?solution=agv&demande=rappel), boutons et bouton flottant. */
(function () {
  'use strict';
  var form = document.getElementById('lead-form');
  var card = document.getElementById('formulaire');
  var done = document.querySelector('[data-done]');
  var submitButton = form.querySelector('[data-submit]');
  var current = 1;
  var SMS_ON = window.lpLead.config.smsVerification;

  /* ---------- Étapes ---------- */
  function showStep(n, focus) {
    current = n;
    form.querySelectorAll('[data-step]').forEach(function (step) {
      step.hidden = Number(step.getAttribute('data-step')) !== n;
    });
    form.querySelector('[data-progress]').style.width = n === 1 ? '50%' : '100%';
    form.querySelector('[data-step-count]').textContent =
      n === 1 ? 'Étape 1 sur 2 : votre projet' : 'Étape 2 sur 2 : vos coordonnées';
    if (n === 2) window.lpLead.track('formulaire');
    if (focus) {
      var first = form.querySelector('[data-step="' + n + '"] input:not([type="hidden"])');
      if (first) first.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function demande() {
    var radio = form.querySelector('input[name="reponse_2"]:checked');
    return radio ? radio.getAttribute('data-demande') : 'devis';
  }
  function updateLabels() {
    submitButton.textContent = demande() === 'rappel' ? 'Être recontacté' : 'Recevoir mon devis gratuit';
  }

  function preselect(solution, wanted) {
    if (solution) {
      var box = form.querySelector('input[type="checkbox"][value="' + CSS.escape(solution) + '"]');
      if (box) box.checked = true;
    }
    if (wanted) {
      var radio = form.querySelector('input[name="reponse_2"][data-demande="' + CSS.escape(wanted) + '"]');
      if (radio) radio.checked = true;
    }
    updateLabels();
  }

  /* ---------- Validation ---------- */
  function setError(step, message, target) {
    step.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var box = step.querySelector('.form-error');
    box.textContent = message || '';
    box.hidden = !message;
    if (target) {
      target.setAttribute('aria-invalid', 'true');
      target.focus();
    }
    return !message;
  }

  function validateStep1(step) {
    var groups = step.querySelectorAll('fieldset[data-required]');
    for (var i = 0; i < groups.length; i++) {
      if (!groups[i].querySelector('input:checked')) {
        return setError(step, groups[i].getAttribute('data-required'), groups[i].querySelector('input:not([type="hidden"])'));
      }
    }
    return setError(step, '');
  }

  function validateStep2(step) {
    var checks = [
      ['prenom', /\S/, 'Indiquez votre prénom.'],
      ['nom', /\S/, 'Indiquez votre nom.'],
      ['societe', /\S/, 'Indiquez votre société.'],
      ['mail', /^\s*[^\s@]+@[^\s@]+\.[^\s@]{2,}\s*$/, 'Indiquez une adresse e-mail valide.'],
      ['code_postal', /^\s*\d{5}\s*$/, 'Indiquez un code postal à 5 chiffres.']
    ];
    for (var i = 0; i < checks.length; i++) {
      var input = form.elements[checks[i][0]];
      if (!checks[i][1].test(input.value)) return setError(step, checks[i][2], input);
    }
    var phone = form.elements.telephone;
    var number = window.lpLead.normalizePhone(phone.value);
    if (!(SMS_ON ? /^0[67]\d{8}$/ : /^0[1-9]\d{8}$/).test(number)) {
      return setError(step, SMS_ON ? 'Indiquez un mobile français (06 ou 07).' : 'Indiquez un numéro français à 10 chiffres.', phone);
    }
    if (SMS_ON && !(window.smsVerification && window.smsVerification.estVerifie(number))) {
      window.smsVerification && window.smsVerification.afficher();
      return setError(step, 'Vérifiez votre mobile : « Recevoir le code », puis saisissez-le.', phone);
    }
    var consentBox = form.elements.consentement;
    if (!consentBox.checked) return setError(step, 'Cochez la case d’accord pour envoyer votre demande.', consentBox);
    return setError(step, '');
  }

  form.addEventListener('input', function (event) {
    event.target.removeAttribute('aria-invalid');
    var step = event.target.closest('[data-step]');
    if (step) setError(step, '');
  });
  form.addEventListener('change', updateLabels);
  form.addEventListener('sms-verifie', function () { setError(form.querySelector('[data-step="2"]'), ''); });
  form.querySelector('[data-back]').addEventListener('click', function () { showStep(1, true); });

  var sending = false;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var step = form.querySelector('[data-step="' + current + '"]');
    if (current === 1) {
      if (validateStep1(step)) showStep(2, true);
      return;
    }
    if (sending || !validateStep2(step)) return;
    sending = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Envoi en cours…';
    window.lpLead.submit(form).then(function (result) {
      form.hidden = true;
      done.querySelector('[data-done-name]').textContent = result.data.prenom;
      done.querySelector('[data-done-text]').textContent = demande() === 'rappel'
        ? 'Votre demande est enregistrée. Un conseiller vous rappelle sous 48 h.'
        : 'Votre demande de devis est enregistrée. Un conseiller vous recontacte sous 48 h.';
      var testNote = done.querySelector('[data-done-test]');
      testNote.hidden = !result.test;
      done.hidden = false;
      done.focus({ preventScroll: true });
      card.scrollIntoView({ behavior: 'smooth' });
      if (result.redirect && result.test) {
        testNote.textContent += ' En ligne, vous seriez ensuite dirigé vers la page ' +
          new URL(result.redirect).pathname + '.';
      } else if (result.redirect) {
        window.setTimeout(function () { window.location.assign(result.redirect); },
          window.lpLead.config.delaiRedirection);
      }
    }).catch(function (error) {
      sending = false;
      submitButton.disabled = false;
      updateLabels();
      setError(step, error.message);
    });
  });

  /* ---------- SMS : rappel du code en mode test ---------- */
  var smsBox = form.querySelector('.sms-verification');
  if (window.lpLead.isTest && smsBox) {
    var note = document.createElement('p');
    note.className = 'sms-test';
    note.textContent = 'Mode test : aucun SMS n’est envoyé, saisissez 123456.';
    smsBox.appendChild(note);
  }
  if (!SMS_ON && smsBox) smsBox.remove();

  /* ---------- Boutons de la page ---------- */
  document.querySelectorAll('a[href="#formulaire"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      if (!form.hidden) {
        preselect(link.getAttribute('data-solution'), link.getAttribute('data-demande'));
        showStep(1, false);
      }
      card.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- Bouton flottant (mobile) : visible quand le formulaire ne l'est pas ---------- */
  var sticky = document.querySelector('[data-sticky]');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      sticky.hidden = entries[0].isIntersecting || entries[0].boundingClientRect.top > 0;
    }).observe(card);
  }

  /* ---------- Présélection depuis l'email ---------- */
  var params = new URLSearchParams(window.location.search);
  preselect(params.get('solution'), params.get('demande'));
})();
