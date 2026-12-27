# Sous-projet Site Web (`deepatomize/web`)

- **Dépôt Git indépendant** du backend IA (React + Vite + TypeScript + Tailwind).
- **Node portable** sur cette machine : préfixer les commandes shell avec `export PATH="$HOME/.local/node/bin:$PATH"` (`Node v22.14.0`).
- **Commandes clés** :
  - `npm run typecheck && npm run build`
  - `npx vite preview --host 127.0.0.1 --port 5173 --strictPort`
- **Production HTTPS** : ne jamais coder en dur `http://127.0.0.1` dans `src/config/site.config.ts` ou `public/registry/projects.json` ; utiliser `.env` (hors Git) en local et `VITE_LINGALA_API_URL` / `VITE_FORMSPREE_URL` / `VITE_PROJECTS_REGISTRY_URL` en production.
- **Routage** : URLs propres History API (`/demo`, `/solutions`, `/hub`, `/courses`, `/publications`, `/collaborate`, `/submit`, `/privacy`) supportées par `public/_redirects` et `vercel.json`.
