/**
 * Réception des leads de la LP « solutions-entrepot » dans Google Sheets.
 *
 * Installation (voir README.md) : ouvrir la feuille de leads, menu
 * Extensions > Apps Script, coller ce fichier, puis Déployer > Nouveau
 * déploiement > Application Web (exécuter en tant que : moi ; accès :
 * tout le monde). Copier l'URL /exec dans solutions-entrepot/lead-handler.js.
 */
var ONGLET = 'Leads';

// Titre de colonne dans la feuille -> champ envoyé par la page.
// Les colonnes peuvent être déplacées ou complétées librement.
var COLONNES = {
  'Prénom': 'prenom',
  'Nom': 'nom',
  'Société': 'societe',
  'E-mail': 'mail',
  'Mobile': 'telephone',
  'Mobile vérifié': 'telephone_verifie',
  'Code postal': 'code_postal',
  'Solutions demandées': 'reponse_1',
  'Souhait': 'reponse_2',
  'Échéance': 'reponse_3',
  'Consentement': 'consentement',
  'Source': 'source',
  'Catégorie': 'categorie',
  'Campagne': 'utm_campaign',
  'Support': 'utm_medium',
  'Lien cliqué': 'utm_content',
  'ID lead': 'id_lead'
};

// Ouvrir l'URL /exec dans un navigateur permet de vérifier le déploiement.
function doGet() {
  return reponse_('ok', 'Réception des leads active');
}

function doPost(e) {
  var verrou = LockService.getScriptLock();
  try {
    var p = (e && e.parameter) || {};
    if (p.website) return reponse_('ok'); // champ anti-robot rempli : on ignore
    if (!p.mail && !p.telephone) return reponse_('error', 'Coordonnées manquantes');

    verrou.waitLock(20000);
    var classeur = SpreadsheetApp.getActiveSpreadsheet();
    var feuille = classeur.getSheetByName(ONGLET);
    var titres = feuille.getRange(1, 1, 1, feuille.getLastColumn()).getValues()[0];
    var ligne = titres.map(function (titre) {
      if (titre === 'Reçu le') {
        return Utilities.formatDate(new Date(), classeur.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm');
      }
      if (titre === 'Statut de suivi') return 'Nouveau';
      return COLONNES[titre] ? texte_(p[COLONNES[titre]]) : '';
    });
    // Format texte : conserve le 0 initial des numéros et des codes postaux.
    feuille.getRange(feuille.getLastRow() + 1, 1, 1, ligne.length)
      .setNumberFormat('@')
      .setValues([ligne]);
    return reponse_('ok');
  } catch (erreur) {
    return reponse_('error', String(erreur));
  } finally {
    verrou.releaseLock();
  }
}

// Longueur limitée et neutralisation des formules (=, +, -, @).
function texte_(valeur) {
  var t = String(valeur == null ? '' : valeur).slice(0, 1000);
  return /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
}

function reponse_(statut, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: statut, message: message || '' }))
    .setMimeType(ContentService.MimeType.JSON);
}
