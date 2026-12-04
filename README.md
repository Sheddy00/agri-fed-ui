# Agri-Fed — Interface web

[![CI](https://github.com/Sheddy00/agri-fed-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/Sheddy00/agri-fed-ui/actions/workflows/ci.yml)

Interface web d'une fédération de collectivités agricoles. Elle consomme l'API REST
[Sheddy00/agri-fed](https://github.com/Sheddy00/agri-fed) (Spring Boot 4, PostgreSQL, JWT).

## Fonctionnalités

- **Consultation libre** : toutes les données se consultent sans compte, en mode visiteur (lecture seule).
- **Mode administrateur** : connexion par jeton JWT ; les boutons d'écriture restent visibles mais verrouillés
  pour les visiteurs. Déconnexion automatique à l'expiration du jeton.
- **Tableau de bord** : collectivités, membres actifs, taux de membres à jour de cotisation, trésorerie totale,
  graphique « à jour / en retard » par collectivité et tableau détaillé, sur une période choisie.
- **Collectivités** : liste, ouverture d'une nouvelle collectivité (10 fondateurs, postes obligatoires),
  attribution définitive d'un numéro et d'un nom.
- **Fiche collectivité**, en cinq onglets :
  - **Membres** : postes, contacts, fiche détaillée avec l'historique des paiements ; admission d'un membre
    avec parrainage et paiement initial (montant minimum calculé) ; enregistrement d'un paiement.
  - **Statistiques** : montant dû, encaissé et restant par membre, situation à jour / en retard, assiduité.
  - **Trésorerie** : soldes des comptes (caisse, banque, mobile money) à une date, transactions de la période.
  - **Cotisations** : mensuelles, annuelles ou ponctuelles ; création.
  - **Activités** : création, fiche de présence filtrable, saisie des présences (définitive).
- Les règles métier sont vérifiées par l'API ; ses messages d'erreur s'affichent tels quels dans les formulaires.
- Thème sombre néon, interface responsive (barre latérale sur ordinateur, navigation en bas sur mobile),
  message d'attente quand l'API hébergée gratuitement se réveille.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · TanStack Query · Recharts · lucide-react · oxlint

## Lancement en local

Prérequis : Node.js 20.19+ et l'API agri-fed accessible (l'origine `http://localhost:5173` y est autorisée par défaut).

```bash
npm install
cp .env.example .env.local   # puis renseigner l'URL de l'API
npm run dev                  # http://localhost:5173
```

| Variable       | Rôle          | Exemple                          |
|----------------|---------------|----------------------------------|
| `VITE_API_URL` | URL de l'API  | `https://agri-fed.onrender.com`  |

> Le jeton de session est conservé dans le `localStorage` : les cookies `httpOnly` ne sont pas utilisables ici,
> l'interface et l'API étant sur deux sous-domaines `onrender.com` distincts. Les comptes sont créés par l'API
> (variables `ADMIN_*` et `DEMO_*` du backend).

## Scripts

| Commande          | Description                              |
|-------------------|------------------------------------------|
| `npm run dev`     | Serveur de développement                 |
| `npm run build`   | Vérification TypeScript + build de prod  |
| `npm run lint`    | Analyse statique (oxlint)                |
| `npm run preview` | Prévisualise le build de production      |

## Déploiement (Render — Static Site)

Le travail se fait sur `dev` ; `main` ne reçoit que des pull requests venant de `dev`. À chaque push sur `main`,
la CI lance le lint et le build, puis déclenche le déploiement sur Render.

1. Sur Render : **+ New → Static Site**, choisir ce dépôt, branche `main`.
2. **Build Command** : `npm ci && npm run build` — **Publish Directory** : `dist`.
3. **Environment** : `VITE_API_URL=https://agri-fed.onrender.com`.
4. **Redirects/Rewrites** : règle *Rewrite* de `/*` vers `/index.html` (navigation côté client).
5. **Settings → Auto-Deploy** : `Off`, puis ajouter l'URL du **Deploy Hook** comme secret GitHub
   `RENDER_DEPLOY_HOOK_URL` (`gh secret set RENDER_DEPLOY_HOOK_URL -R Sheddy00/agri-fed-ui`).
6. Côté API, ajouter l'URL du site à `CORS_ALLOWED_ORIGINS`.

## Structure

```
src/
├── api/          # Client HTTP typé, types des DTO, hooks TanStack Query
├── auth/         # Session JWT et contexte d'authentification
├── components/   # Layout, composants d'interface, graphique, formulaires d'administration
├── lib/          # Formatage, libellés, période, helpers
└── pages/        # Tableau de bord, collectivités, fiche collectivité (onglets), connexion
```
