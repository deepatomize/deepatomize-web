/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_LINGALA_API_URL?: string;
  readonly VITE_OCR_API_URL?: string;
  readonly VITE_FORMS_API_URL?: string;
  readonly VITE_PROJECTS_REGISTRY_URL?: string;
  readonly VITE_FORMSPREE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
