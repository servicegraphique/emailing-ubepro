# UbePro : emailing et landing page « 4 solutions pour l'entrepôt »

Campagne B2B de génération de leads : **manutention automatisée AGV**, **manutention classique
avec géolocalisation**, **aménagement des espaces de stockage** et **sécurité des entrepôts**.

![Aperçu de l'email](apercu.jpg)

| Fichier | Rôle |
|---|---|
| `solutions-entrepot/` | La landing page (dossier à publier tel quel) |
| `emailing.html`, `images/` | L'email prêt à envoyer et les images hébergées sur `www.ubepro.fr/mailing/agv/` |
| `apps-script/leads-entrepot.gs` | Facultatif, non utilisé : feuille dédiée avec comptage des visites |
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
- **Mode test** (rien n'est envoyé, code SMS `123456`) : en local, sur un aperçu `*.e2b.app`
  ou en ajoutant `?test=1` à l'adresse.

## En ligne

- Images de l'email : `https://www.ubepro.fr/mailing/agv/images/` (la version en ligne de
  l'email est désormais créée par le routeur)
- Landing page : <https://www.ubepro.fr/solutions-entrepot/>

## Destinations des demandes

Réglées dans `solutions-entrepot/lead-handler.js` :

- **Google Sheets** : script partagé « Ubepro Leads », le même que les LP AGV/AMR (onglet
  « Leads »).
- **CRM HelloLead** : `formId` `e12457896322254t`.

La demande est confirmée au visiteur si l'une des deux la reçoit.

## Avant tout envoi

1. **Remettre en ligne** tout le dossier `solutions-entrepot/` : la version actuelle de
   `www.ubepro.fr/solutions-entrepot/` n'envoie les demandes nulle part.
2. **Tester en ligne** avec un vrai mobile : réception du SMS, ligne dans la feuille
   partagée **et fiche dans HelloLead**. Le navigateur ne peut pas confirmer que HelloLead a
   reconnu le `formId` : seul ce test le vérifie. Supprimer ensuite les demandes de test.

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
