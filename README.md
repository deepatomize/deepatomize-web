# DeepAtomize Web — Standalone Modular Website

Dépôt **entièrement détaché** des projets IA (`lingala-sts-pipeline`, futur `local-doc-ocr`, etc.).

## Architecture Plug-and-Play (mise à jour par projet sans toucher au site)

1. **Chaque projet IA vit dans son propre dépôt GitHub** (ex. `lingala-sts-pipeline`, `local-doc-ocr`) et expose un endpoint standard `GET /api/manifest` (alimenté par son `project.manifest.json` + hash du commit Git déployé).
2. **Le site lit un registre déclaratif JSON** (`public/registry/projects.json` ou une URL GitHub raw distante via `VITE_PROJECTS_REGISTRY_URL`).
3. **Pour mettre à jour un projet IA** : il suffit de committer/déployer le dépôt du projet IA. Le site récupère automatiquement son statut live, sa version, son commit et ses moteurs via `/api/manifest` — **zéro modification requise dans le code du site**.
4. **Pour brancher un nouveau projet** : ajoutez son entrée dans `projects.json` (un seul commit JSON) avec son `apiUrl` (Cloud Run, HF Space, serveur local, etc.).

## Démarrage local (site détaché)

```bash
cp .env.example .env
npm install
npm run dev      # http://127.0.0.1:5173 (se connecte au projet IA via VITE_LINGALA_API_URL)
npm run build    # Bundle statique déployable sur Cloudflare Pages / Vercel
```

## Déploiement statique (Cloudflare Pages / Vercel)

- **Build command** : `npm run build`
- **Output directory** : `dist`
- **Variables d'environnement** :
  - `VITE_LINGALA_API_URL` : URL publique du backend Sprint 1 (ex. `https://api.deepatomize.org`)
  - `VITE_FORMSPREE_URL` *(optionnel)* : endpoint Formspree pour garder `/collaborate` et `/submit` actifs 24/7 indépendamment du GPU
- Les redirections SPA (`public/_redirects`, `vercel.json`) et headers HTTP de sécurité (`public/_headers`, `vercel.json`) sont préconfigurés.

## Licence

Code source publié sous licence **Apache License 2.0** (DeepAtomize).
