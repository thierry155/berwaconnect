# BerwaConnect

BerwaConnect est un marketplace de mode composé d'un frontend React/Vite et d'un backend Express/MongoDB dans un même dépôt.

## Installation et démarrage

```powershell
npm install
Copy-Item backend\.env.example backend\.env
npm run dev
```

Le frontend Vite est disponible sur `http://localhost:5173` et l'API sur `http://localhost:5000`. L'API de santé répond à `http://localhost:5000/api/health`.

Pour MongoDB Atlas, remplacez les valeurs fictives de `MONGO_URI` et `JWT_SECRET` dans `backend/.env`. Créez un utilisateur de base de données et autorisez uniquement votre adresse IP dans **Network Access**. Encodez les caractères spéciaux du mot de passe dans l'URI. `JWT_SECRET` doit être une clé aléatoire d'au moins 32 caractères. Ne partagez pas et ne committez jamais `backend/.env`.

Pour revenir à MongoDB local, utilisez `mongodb://127.0.0.1:27017/berwaconnect`. L'API reste sur votre machine (`http://localhost:5000`) ; connecter Atlas ne déploie pas le serveur publiquement.

## Connexion administrateur

L'administration utilise l'écran de connexion habituel : il n'existe pas de mot de passe admin par défaut et le formulaire public d'inscription ne permet pas de choisir le rôle administrateur.

Depuis PowerShell, dans la racine du projet, préparez un compte administrateur. Les mots de passe sont fournis à la commande et ne sont pas enregistrés dans le dépôt :

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_NAME = "Administrateur"
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Mot de passe admin" -AsSecureString)).Password
npm --prefix backend run admin:create
```

Le script crée ce compte s'il n'existe pas. Si l'adresse correspond déjà à un compte, il lui attribue le rôle administrateur sans changer son mot de passe, puis révoque ses sessions : reconnectez-vous avec ce compte. Ensuite, connectez-vous dans BerwaConnect avec la même adresse et le même mot de passe. Le profil indique le type « Administrateur ». Les fonctions de gestion dédiées à l'administration restent à définir.

## Commandes, paiements et e-mails

Le panier, les commandes, les paiements, le profil et les notifications sont enregistrés dans MongoDB. Le paiement est semi-manuel : l'acheteur commande les articles d'un vendeur à la fois, puis saisit son numéro et sa référence pour Lumicash, EcoCash ou Ihela. Le paiement à la livraison est aussi proposé. Le vendeur confirme le paiement depuis ses commandes; aucune API opérateur n'est intégrée. Le stock est réservé pendant la création de commande dans une transaction MongoDB.

Les notifications de commande et de paiement sont conservées même sans SMTP. Pour envoyer aussi les e-mails, configurez les variables facultatives suivantes dans `backend/.env`, puis redémarrez le backend :

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
SMTP_FROM=BerwaConnect <noreply@example.com>
```

Le port 465 utilise généralement `SMTP_SECURE=true`; le port 587 utilise généralement `false`. L'utilisateur peut désactiver les e-mails de commande dans son profil. Un envoi d'e-mail échoué n'annule pas la commande, et son état reste visible dans la notification.

## Commandes utiles

```bash
npm run dev:frontend
npm run dev:backend
npm run build
npm run lint
```

## Déploiement public

La méthode la plus simple utilise MongoDB Atlas pour la base de données, Render pour l'API Express et Vercel pour le frontend React.

1. Créez une base MongoDB Atlas autorisant les connexions depuis le réseau de votre hébergeur (`0.0.0.0/0` seulement si nécessaire), puis copiez son URI.
2. Envoyez le projet sur GitHub sans le fichier `backend/.env` (il est déjà exclu par `.gitignore`).
3. Dans Render, utilisez **New > Blueprint** avec le fichier `render.yaml`. Configurez `MONGO_URI` avec l'URI Atlas et `CLIENT_URL` avec l'adresse finale du frontend.
4. Dans Vercel, importez le dépôt, choisissez `frontend` comme répertoire racine puis ajoutez `VITE_API_URL=https://<adresse-de-votre-api>/api`.
5. Modifiez `CLIENT_URL` dans Render si nécessaire après avoir créé le domaine Vercel, puis redémarrez le backend.

Le fichier `frontend/vercel.json` conserve les routes du frontend en SPA. Les cookies de session sont automatiquement activés en mode `secure` et `sameSite=None` lorsque `NODE_ENV=production`.

## Interface actuelle

Le frontend reprend la maquette BerwaConnect, avec trois annonces par rangée sur grand écran, deux sur tablette et une sur mobile. La recherche, les catégories et les favoris sont des interactions de démonstration locales; le panier est relié à l'API.

L'inscription, les sessions révocables, les annonces, les commentaires, les réactions, le profil, le panier, les commandes, les paiements et les notifications sont persistés dans MongoDB. La messagerie temps réel n'est pas encore implémentée. La publication accepte un lien de photo HTTPS ; l'upload de fichiers n'est pas encore connecté à Cloudinary.
