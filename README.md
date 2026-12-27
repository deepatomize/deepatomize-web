# DeepAtomize Web

> **Think. Atomize. Build.** — Atomizing and orchestrating open-source AI on accessible hardware.

Standalone, modular web portal for **DeepAtomize** (React 19 + TypeScript + Vite + Tailwind CSS), cleanly decoupled from every AI backend microservice.

## Overview

- **Broad AI Vision**: covers LLMs & Agents, Vision & Multimodal, Document Digitization (OCR), Speech & Underrepresented Languages, and Data/Video.
- **Multi-Task Benchmarks Observatory (`/publications`)**: neutral, LiveBench-inspired leaderboards across 7 AI tasks (`LLM`, `Vision`, `OCR`, `ASR`, `Translation`, `TTS`, `Agents/STS`) plus a community dataset catalog with sortable metrics, resource footprints, and licenses.
- **Demonstrator #1 — Lingala Multi-Turn Voice Chat (`/demo`)**: live speech & text interface connected to [`lingala-speech-to-speech`](https://github.com/deepatomize/lingala-speech-to-speech) with graceful pre-computed offline fallback when the GPU backend is sleeping.
- **Community Hub, Courses & Open Collaboration (`/hub`, `/courses`, `/solutions`, `/collaborate`, `/submit`, `/privacy`)**: bilingual **FR / EN**, Light & Dark themes (**P2 · Cobalt & Cyan**).

## Detached Plug-and-Play Architecture

Each AI project lives in its own repository and exposes `GET /api/manifest` (`project.manifest.json` + deployed Git commit + live engine status). The website discovers projects declaratively from [`public/registry/projects.json`](public/registry/projects.json) (or a remote URL via `VITE_PROJECTS_REGISTRY_URL`), so AI projects update independently without modifying the website.

## Local Development

```bash
cp .env.example .env
npm install
npm run dev        # http://127.0.0.1:5173
npm run typecheck  # TypeScript strict check
npm run build      # Production bundle in dist/
```

## Static Deployment (Cloudflare Pages / Vercel)

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Node.js**: `22.x`
- **Environment variables**:
  - `VITE_LINGALA_API_URL` — Public HTTPS URL of the Sprint 1 voice API (e.g. `https://api.deepatomize.org`)
  - `VITE_FORMSPREE_URL` *(optional)* — Independent forms endpoint so `/collaborate` and `/submit` stay available 24/7 even when GPU services sleep
  - `VITE_PROJECTS_REGISTRY_URL` *(optional)* — Remote JSON registry URL
- SPA routing (`wrangler.jsonc` for Cloudflare Workers/Pages, `vercel.json` for Vercel) and HTTP security headers (`public/_headers`, `vercel.json`) are preconfigured.

## Contributing

Contributions are welcome — open an issue, submit a pull request, or join through the website's **Call to Collaborate** page.

## License

This repository's source code is licensed under the **Apache License 2.0**. See [LICENSE](LICENSE) for details.
