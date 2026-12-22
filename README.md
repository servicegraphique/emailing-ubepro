# UbePro : emailing et landing page « 4 solutions pour l'entrepôt »

Campagne B2B de génération de leads : **manutention automatisée AGV**, **manutention classique
avec géolocalisation**, **aménagement des espaces de stockage** et **sécurité des entrepôts**.

![Aperçu de l'email](apercu.jpg)

| Fichier | Rôle |
|---|---|
| `solutions-entrepot/` | La landing page (dossier à publier tel quel) |
| `emailing.html`, `images/` | L'email prêt à envoyer et les images hébergées sur `www.ubepro.fr/mailing/agv/` |
| `apps-script/leads-entrepot.gs` | Réception des leads dans Google Sheets |
| `apercu.jpg` | Aperçu de l'email, ordinateur + mobile |

## La landing page

- Formulaire en 2 étapes : projet (solutions, devis ou rappel, échéance), puis coordonnées.
- Mobile vérifié par SMS avec votre module commun (`verification-sms.js`).
- L'email présélectionne la solution cliquée : `?solution=agv|manutention|stockage|securite`
  et `?demande=devis|rappel`.
- Les paramètres `utm_*` et `ltm_*` partent avec le lead. Google Analytics et les données
  techniques (URL, navigateur) uniquement si le visiteur accepte les cookies.
- **Mode test** (rien n'est envoyé, code SMS `123456`) : en local, sur un aperçu `*.e2b.app`
  ou en ajoutant `?test=1` à l'adresse.

## En ligne

- Email (version en ligne et images) : <https://www.ubepro.fr/mailing/agv/>
- Landing page : <https://www.ubepro.fr/solutions-entrepot/>

## Avant tout envoi

1. **Google Sheets.** Ouvrir la feuille « Leads - LP Entrepôt 4 solutions (UbePro) »,
   menu *Extensions > Apps Script*, coller `apps-script/leads-entrepot.gs`, puis
   *Déployer > Nouveau déploiement > Application Web* (exécuter en tant que : **moi** ;
   accès : **tout le monde**). Coller l'URL `/exec` dans `googleScriptUrl`
   (`solutions-entrepot/lead-handler.js`) et remettre ce fichier en ligne.
   Ouvrir l'URL `/exec` dans un navigateur doit afficher « Réception des leads active ».
2. **HelloLead (CRM).** Coller dans `formId` un identifiant propre à cette LP.
   Au moins une des deux destinations est obligatoire ; sans elle, le formulaire affiche
   une erreur au lieu de perdre le lead.
3. **Tester en ligne** avec un vrai mobile : réception du SMS, ligne dans la feuille,
   fiche dans HelloLead.

## Envoi de l'email (Mailjet)

Le préheader est intégré au HTML. Objets à tester (A/B) :
- **A.** Votre entrepôt : plus rapide, plus sûr, plus rentable
- **B.** Et si vos palettes se déplaçaient toutes seules ?
- **C.** 2027 : gagnez de la place sans pousser les murs

1. Remplacer la page `www.ubepro.fr/mailing/agv/` par le `emailing.html` actuel :
   c'est la « version en ligne » proposée en haut de l'email.
2. Créer la campagne en mode HTML et coller le code. Les images pointent déjà vers
   votre hébergement ; `[[UNSUB_LINK_FR]]` est remplacé par Mailjet à l'envoi.
3. Envoyer un test vers Gmail, Outlook et un mobile, puis cliquer chaque bouton.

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
