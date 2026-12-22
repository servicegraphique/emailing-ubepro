# UbePro : emailing et landing page « 4 solutions pour l'entrepôt »

Campagne B2B de génération de leads : **manutention automatisée AGV**, **manutention classique
avec géolocalisation**, **aménagement des espaces de stockage** et **sécurité des entrepôts**.

![Aperçu de l'email](apercu.jpg)

| Fichier | Rôle |
|---|---|
| `solutions-entrepot/` | La landing page (dossier à publier tel quel) |
| `emailing.html`, `images/` | L'email prêt à envoyer et les images hébergées sur `www.ubepro.fr/mailing/agv/` |
| `apps-script/leads-entrepot.gs` | Réception des leads et des visites dans Google Sheets |
| [`ENVOI-ET-SUIVI.md`](ENVOI-ET-SUIVI.md) | Envoi avec Ediware, suivi des clics, demandes et ventes |
| `apercu.jpg` | Aperçu de l'email, ordinateur + mobile |

## La landing page

- Formulaire en 2 étapes : projet (solutions, devis ou rappel, échéance), puis coordonnées.
- Mobile vérifié par SMS avec votre module commun (`verification-sms.js`).
- L'email présélectionne la solution cliquée : `?solution=agv|manutention|stockage|securite`
  et `?demande=devis|rappel`.
- Suivi par l'adresse, comme sur vos autres LP : `ltm_source`/`utm_source` → source,
  `ltm_category`/`utm_category` → catégorie, `ltm_user` → utilisateur ; `utm_*`, `ltm_*`,
  `gclid` et `msclkid` partent aussi avec le lead. Ouverte depuis l'outil `hellodevis.fr`,
  la page reprend les valeurs que celui-ci transmet.
- `?ltm_typ=chemin` : 3 s après l'envoi, redirection vers `www.ubepro.fr/chemin`
  (page de remerciement, conversions publicitaires).
- Google Analytics et les données techniques (URL, navigateur) uniquement si le visiteur
  accepte les cookies.
- Visites et formulaires commencés comptés sans cookie ni identifiant.
- **Mode test** (rien n'est envoyé, code SMS `123456`) : en local, sur un aperçu `*.e2b.app`
  ou en ajoutant `?test=1` à l'adresse.

## En ligne

- Images de l'email : `https://www.ubepro.fr/mailing/agv/images/` (la version en ligne de
  l'email est désormais créée par le routeur)
- Landing page : <https://www.ubepro.fr/solutions-entrepot/>

## Avant tout envoi

1. **Google Sheets.** Ouvrir la feuille « Leads - LP Entrepôt 4 solutions (UbePro) »,
   menu *Extensions > Apps Script*, coller `apps-script/leads-entrepot.gs`, puis
   *Déployer > Nouveau déploiement > Application Web* (exécuter en tant que : **moi** ;
   accès : **tout le monde**). Coller l'URL `/exec` dans `googleScriptUrl`
   (`solutions-entrepot/lead-handler.js`). Ouvrir l'URL `/exec` dans un navigateur doit
   afficher « Réception des leads active ». Remettre en ligne `lead-handler.js` **et**
   `script.js`. La feuille a déjà les colonnes attendues.
2. **HelloLead (CRM).** Coller dans `formId` un identifiant propre à cette LP.
   Au moins une des deux destinations est obligatoire ; sans elle, le formulaire affiche
   une erreur au lieu de perdre le lead.
3. **Tester en ligne** avec un vrai mobile : réception du SMS, ligne dans les onglets
   « Leads » et « Événements », fiche dans HelloLead. Supprimer ensuite les lignes de test.

## Envoi de l'email

Voir [`ENVOI-ET-SUIVI.md`](ENVOI-ET-SUIVI.md). Le préheader est intégré au HTML.

Les liens commerciaux mènent à la LP avec `ltm_source=EMAIL`, `utm_campaign=entrepot-4-solutions`
et un `utm_content` par zone : `logo`, `banniere`, `cta-principal`, `carte-agv`,
`carte-manutention`, `carte-stockage`, `carte-securite`, `cta-devis`, `cta-rappel`.

## À vérifier

- **Promesses** « gratuit », « sans engagement », « réponse sous 48 h » : reprises de vos LP, à confirmer.
- **« Votre entrepôt en 2027 »** : à adapter selon la date d'envoi.
- **SMS obligatoire** : seuls les mobiles 06/07 sont acceptés. Pour accepter les fixes,
  mettre `smsVerification: false` dans `lead-handler.js`.
- **`ltm_category`** : à ajouter aux liens si HelloLead en a besoin pour classer la campagne.
- **Visuels** générés par IA (aucune marque représentée), d'où « Visuels non contractuels ».
