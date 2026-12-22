/* Bandeau cookies : Google Analytics n'est chargé qu'après « Accepter ».
   Même clé de préférences que les autres pages UbePro. */
(function () {
  'use strict';
  var KEY = 'ubeproCookiePreferencesV1';
  var GA_ID = 'G-3XPBT7BZ10';
  var banner = document.querySelector('[data-cookies]');
  var loaded = false;

  function read() {
    try { return JSON.parse(window.localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function save(analytics) {
    var previous = read() || {};
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        necessary: true, analytics: analytics, marketing: previous.marketing === true
      }));
    } catch (e) {}
  }
  function loadAnalytics() {
    if (loaded || (window.lpLead && window.lpLead.isTest)) return; // pas de mesure en mode test
    loaded = true;
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  banner.querySelectorAll('[data-cookie]').forEach(function (button) {
    button.addEventListener('click', function () {
      var accepted = button.getAttribute('data-cookie') === 'accept';
      save(accepted);
      banner.hidden = true;
      if (accepted) loadAnalytics();
      else if (loaded) window.location.reload(); // retrait du consentement
    });
  });
  document.querySelector('[data-cookie-settings]').addEventListener('click', function () { banner.hidden = false; });

  var choice = read();
  if (!choice) banner.hidden = false;
  else if (choice.analytics === true) loadAnalytics();
})();
