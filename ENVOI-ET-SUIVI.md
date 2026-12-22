# Envoyer la campagne sans Mailjet et suivre les résultats

## 1. L'outil recommandé : Ediware

Routeur français qui accepte la prospection entre professionnels (B2B) avec vos propres
fichiers, sans consentement préalable. C'est ce que suppose le pied de l'email
(« base de données UbePro »).

| Solution | Base de prospection B2B | Remarque |
|---|---|---|
| **Ediware** | Oui | Gratuit jusqu'à 1 000 e-mails/mois ; pack de 20 000 envois 250 € HT ; abonnement 98 € HT/mois pour 50 000 |
| Positive User | Oui | Fichiers achetés ou aspirés interdits (selon un comparatif publié par Ediware) |
| Brevo, Mailjet | Non | Consentement préalable exigé par leurs règles |
| Boîte Gandi, Outlook, publipostage | Non | Risque de blocage de votre messagerie |

Tarifs et conditions relevés le 22/12/2026 sur les sites d'Ediware, à confirmer à
l'inscription. Ediware conseille aussi une IP dédiée pour la prospection à froid (240 € HT
par an avec les packs, incluse dans les abonnements). Si votre liste ne contient que des
contacts ayant donné leur accord, Brevo convient aussi.

## 2. Avant le premier envoi

1. **La liste** (CSV : e-mail, prénom, nom, société). Des adresses professionnelles de
   personnes dont la fonction est concernée. Retirer les adresses personnelles (Gmail,
   Orange, Free…) sans consentement et les personnes déjà opposées. Noter l'origine des
   contacts : ils doivent avoir été informés et pouvoir refuser.
2. **Le DNS, chez Gandi.** Aujourd'hui le SPF de `ubepro.fr` est
   `v=spf1 include:spf.mailjet.com ?all` : il n'autorise que Mailjet, pas Gandi, qui héberge
   votre messagerie.
   Ne garder qu'**un seul** enregistrement SPF, par exemple
   `v=spf1 include:_mailcust.gandi.net include:VALEUR_EDIWARE ?all`, puis ajouter la clé
   DKIM. Ediware fournit les deux valeurs. Conserver `include:spf.mailjet.com` si un autre
   service envoie encore par Mailjet.
3. **La landing page.** La remettre en ligne et faire une demande de test (voir
   [README](README.md#avant-tout-envoi)).

## 3. Envoyer avec Ediware

1. Créer le [compte gratuit](https://www.ediware.eu/free-account/) avec une adresse
   `@ubepro.fr` (activation sous 24 h ouvrées), puis importer la liste.
2. Créer la campagne : expéditeur `UbePro`, adresse en `@ubepro.fr`, et un objet :
   - A. Votre entrepôt : plus rapide, plus sûr, plus rentable
   - B. Et si vos palettes se déplaçaient toutes seules ? *(conseillé)*
   - C. 2027 : gagnez de la place sans pousser les murs
3. Coller le code de `emailing.html`. Les deux balises Ediware sont déjà en place :
   `%lien_secours%` (version en ligne) et `@@@` (désinscription).
4. Dans *Suivi & consentement*, désactiver « Lien de désinscription » : l'email a déjà le
   sien. Laisser décochée l'option « Campagne non soumise au consentement au pixel ».
   Ediware ajoute en bas de l'email un lien de gestion du suivi d'ouverture : c'est normal.
5. Envoyer un test à vos adresses (Gmail, Outlook, mobile) : cliquer chaque bouton, la
   version en ligne et la désinscription.
6. Envoyer d'abord 500 à 1 000 contacts. Vérifier les erreurs d'adresses et les
   désinscriptions avant d'envoyer le reste.
7. Sur la fiche de la campagne envoyée, section *Suivi des performances*, activer « Exclure
   les clics automatisés (robots) ». Relever les chiffres au moins 24 h après l'envoi.

## 4. Suivre clics, demandes et ventes

| Mesure | Où la trouver |
|---|---|
| Envoyés, délivrés, cliqueurs, désinscrits | Statistiques d'Ediware |
| Demandes (devis, rappel) | Feuille partagée « Ubepro Leads » (identifiant `e12457896322254t`) et HelloLead |
| Solution demandée, bouton de l'email cliqué | Colonnes `solution` et `utm_content` de la feuille |
| Visites de la landing page | Google Analytics, pour les seuls visiteurs qui acceptent les cookies |
| Ventes | Votre suivi commercial (HelloLead) |

Google Analytics reçoit aussi l'événement `generate_lead` à chaque demande (avec accord).

La feuille « Leads - LP Entrepôt 4 solutions (UbePro) » et son tableau de bord ne sont
plus alimentés : le script partagé écrit dans sa propre feuille et ne compte pas les visites.

- **Relance ou test de deux objets :** dans le HTML, remplacer partout
  `utm_campaign=entrepot-4-solutions` par un autre nom (ex. `entrepot-relance`), puis
  filtrer la feuille sur ce nom.

## 5. RGPD : à faire valider

- **Ouvertures.** Les mesurer personne par personne exige un consentement
  (recommandation CNIL de 2026). Ediware les compte de façon anonyme par défaut.
- **Clics.** Le suivi nominatif par le routeur est moins encadré : regarder les totaux
  plutôt que relancer « ceux qui ont cliqué » sans avis de votre DPO.
- **Hébergement.** Votre politique de confidentialité indique des données hébergées chez
  OVH, sans transfert hors UE. La mettre à jour pour Google Sheets et Ediware, ou envoyer
  les demandes uniquement vers HelloLead (`googleScriptUrl: ''`).
