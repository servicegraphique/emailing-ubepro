/**
 * Réception des leads de la LP « solutions-entrepot » dans Google Sheets,
 * et compteurs anonymes de visites (onglet « Événements »).
 *
 * Facultatif : la page utilise aujourd'hui le script partagé « Ubepro Leads ».
 * Pour une feuille dédiée avec comptage des visites : ouvrir la feuille de leads,
 * menu Extensions > Apps Script, coller ce fichier, puis Déployer > Nouveau
 * déploiement > Application Web (exécuter en tant que : moi ; accès : tout le
 * monde). Dans solutions-entrepot/lead-handler.js, mettre l'URL /exec dans
 * googleScriptUrl et mesureAnonyme à true.
 */
var ONGLET = 'Leads';
var ONGLET_EVENEMENTS = 'Événements';
var EVENEMENTS = ['visite', 'formulaire'];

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
  'ID lead': 'id_lead',
  'Utilisateur': 'user',
  'GCLID': 'gclid',
  'MSCLKID': 'msclkid',
  'Adresse de la page': 'page_url'
};

// Ouvrir l'URL /exec dans un navigateur permet de vérifier le déploiement.
function doGet() {
  return reponse_('ok', 'Réception des leads active');
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.evenement) return evenement_(p);
  var verrou = LockService.getScriptLock();
  try {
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
    // Format texte pour la date et les champs saisis (conserve le 0 initial des
    // numéros). Les colonnes de suivi, comme le montant, gardent leur format.
    var numero = feuille.getLastRow() + 1;
    var enTexte = [];
    titres.forEach(function (titre, i) {
      if (titre === 'Reçu le' || COLONNES[titre]) {
        enTexte.push(feuille.getRange(numero, i + 1).getA1Notation());
      }
    });
    feuille.getRangeList(enTexte).setNumberFormat('@');
    feuille.getRange(numero, 1, 1, ligne.length).setValues([ligne]);
    return reponse_('ok');
  } catch (erreur) {
    return reponse_('error', String(erreur));
  } finally {
    verrou.releaseLock();
  }
}

// Compteur anonyme de la page : aucune donnée personnelle enregistrée.
function evenement_(p) {
  if (EVENEMENTS.indexOf(p.evenement) < 0) return reponse_('error', 'Événement inconnu');
  var feuille = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_EVENEMENTS);
  if (!feuille) return reponse_('error', 'Onglet Événements introuvable');
  feuille.appendRow([new Date(), p.evenement, texte_(p.utm_campaign), texte_(p.utm_medium),
    texte_(p.source), texte_(p.utm_content), texte_(p.solution)]);
  return reponse_('ok');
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
