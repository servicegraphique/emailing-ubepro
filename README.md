# Emailing UbePro : 4 solutions pour l'entrepôt

Emailing commercial B2B (génération de leads) présentant :
**manutention automatisée AGV**, **manutention classique avec géolocalisation**,
**aménagement des espaces de stockage** et **sécurité des entrepôts**.

![Aperçu ordinateur et mobile](apercu.jpg)

| Fichier | Rôle |
|---|---|
| `emailing.html` | L'email prêt à intégrer (compatible Outlook, Gmail, mobile) |
| `images/` | Bannière, 4 visuels, logo et icônes (environ 340 Ko au total) |
| `apercu.jpg` | Aperçu ordinateur + mobile, pour validation |

## Objet et préheader

Le préheader est déjà intégré au HTML :
> AGV, chariots géolocalisés, stockage, sécurité : demandez votre devis gratuit, réponse sous 48 h.

Objets à tester (A/B) :
- **A.** Votre entrepôt : plus rapide, plus sûr, plus rentable
- **B.** Et si vos palettes se déplaçaient toutes seules ?
- **C.** 2027 : gagnez de la place sans pousser les murs

## Liens et suivi

Chaque lien porte `ltm_source=EMAIL&utm_source=EMAIL&utm_medium=email&utm_campaign=entrepot-4-solutions`
et un `utm_content` qui indique la zone cliquée.

| Zone | Page d'atterrissage | `utm_content` |
|---|---|---|
| Logo, bannière, bouton principal | [solutions-industrielles-cles](https://www.ubepro.fr/solutions-industrielles-cles/) | `logo`, `banniere`, `cta-principal` |
| Carte AGV | [solutions-agv-amr-v2](https://www.ubepro.fr/solutions-agv-amr-v2/) | `carte-agv` |
| Cartes manutention, stockage, sécurité | solutions-industrielles-cles | `carte-manutention`, `carte-stockage`, `carte-securite` |
| « Demander un devis », « Être recontacté » | solutions-industrielles-cles | `cta-devis`, `cta-rappel` |

Pour changer de LP : rechercher-remplacer l'URL dans `emailing.html` (les boutons Outlook
ont leur propre copie du lien, le remplacement global la couvre).

## Envoi avec Mailjet

1. Importer les fichiers de `images/` dans Mailjet (ou sur votre hébergement).
2. Dans `emailing.html`, remplacer chaque chemin `images/...` par l'URL obtenue.
   **Sans cette étape, les images ne s'affichent pas chez le destinataire.**
3. Créer la campagne en mode HTML et coller le code.
   `[[PERMALINK]]` (version en ligne) et `[[UNSUB_LINK_FR]]` (désinscription) sont déjà en place.
4. Envoyer un test vers Gmail, Outlook et un mobile, puis cliquer chaque bouton.

## À régler avant l'envoi

### 1. Le suivi des leads sur la LP principale
D'après le code du dépôt `Ubepro`, `solutions-industrielles-cles` charge ses formulaires dans
des iframes à adresse fixe : ils ne reçoivent pas `ltm_source`, donc **les leads ne sont pas
attribués à cette campagne**. Ajouter avant `</body>` de la LP :

```html
<script>
  // Transmet les paramètres de suivi de la page aux formulaires en iframe
  if (window.location.search) {
    document.querySelectorAll('.iframe-wrapper iframe').forEach(function (iframe) {
      iframe.src = iframe.src.split('?')[0] + window.location.search;
    });
  }
</script>
```

Puis faire un envoi de formulaire test et vérifier la source dans HelloLead.
La LP AGV n'a pas ce problème (formulaire intégré à la page).

### 2. Autres points à vérifier
- **AGV** n'apparaît pas sur la LP principale : seul le lien de la carte AGV mène à une page AGV.
- **`ltm_category`** : à ajouter aux liens si HelloLead en a besoin pour classer la campagne.
- **Promesses** « gratuit », « sans engagement », « réponse sous 48 h » : reprises de vos LP, à confirmer.
- **« Votre entrepôt en 2027 »** : à adapter selon la date d'envoi.
- **Visuels** générés par IA (aucune marque représentée), d'où la mention « Visuels non contractuels ».
