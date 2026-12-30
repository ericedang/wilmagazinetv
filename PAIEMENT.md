# Paiement en ligne : mise en service

Le serveur fixe le prix, contrôle le paiement auprès du prestataire et ouvre l'accès.

| Clé Flutterwave sur Render | Ce que voit le client |
| --- | --- |
| absente ou d'essai (`FLWSECK_TEST-…`) | Mobile Money par MMGate, pas de carte |
| réelle (`FLWSECK-…`) | Carte, Orange Money et MTN MoMo, tout par Flutterwave |

## Étapes, dans cet ordre

1. **Compte marchand Flutterwave** validé. Dans ses réglages de compte, décocher « Enable Dashboard Payment Options », sinon le choix carte ou Mobile Money du site est ignoré.
2. **Render > Environment** : remplacer `FLW_SECRET_KEY` par la clé réelle. Le site bascule au redémarrage.
3. **Compte de service Firebase** (Console Firebase > Paramètres du projet > Comptes de service > Générer une clé) : coller tout le contenu du fichier dans `FIREBASE_SERVICE_ACCOUNT` sur Render, puis supprimer le fichier. Ne jamais le mettre dans le dépôt.
4. **Après l'étape 3 seulement** : publier `firestore.rules`. Publiées avant, elles empêcheraient l'ouverture des accès payés.
5. Un achat réel avec un compte ordinaire, puis un remboursement depuis Flutterwave.

`PAYMENT_SECRET` (facultatif) signe les bons de commande ; sans lui, la signature vient des autres clés. `PAIEMENT_ESSAI=1` accepte la clé d'essai : jamais sur le site public.

Si le journal affiche « PAIEMENT REÇU, ACCÈS NON OUVERT », la référence qui suit permet d'ouvrir l'accès à la main (tableau de bord > Utilisateurs).

## PDF des numéros payants

L'adresse du PDF est chiffrée dans la base ; le serveur vérifie l'achat puis envoie les pages une par une. Un PDF se dépose ou se remplace dans le tableau de bord (Magazines), jamais par la médiathèque, qui est publique.

La clé vient de `PDF_SECRET` ou, à défaut, de `MMGATE_PARTNER_TOKEN`. Avant de retirer MMGate : régler `PDF_SECRET`, puis remplacer chaque PDF une fois. Sinon les numéros ne s'ouvrent plus.
