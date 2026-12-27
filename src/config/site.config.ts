const devLocalDefault = import.meta.env.DEV ? "http://127.0.0.1:8000" : "";

export const SITE_CONFIG = {
  brandName: "DeepAtomize",
  hubName: "DeepAtomize Hub",
  slogan: "Think. Atomize. Build.",
  tagline: {
    fr: "Décomposer l'IA en briques ouvertes, privées et modulaires sur toutes les modalités : texte, voix, image, document et vidéo.",
    en: "Breaking AI down into open, private, modular building blocks across all modalities: text, voice, image, documents, and video.",
  },
  // Registre JSON externe ou local permettant de brancher/mettre à jour les projets IA sans toucher au site.
  projectsRegistryUrl: (import.meta.env.VITE_PROJECTS_REGISTRY_URL || "/registry/projects.json").trim(),
  // En prod HTTPS, vide par défaut (zéro appel Mixed Content vers localhost) tant que VITE_LINGALA_API_URL n'est pas configuré.
  lingalaApiUrl: (import.meta.env.VITE_LINGALA_API_URL || import.meta.env.VITE_API_BASE_URL || devLocalDefault).replace(/\/$/, ""),
  // URL API optionnelle pour le futur Sprint 2 (OCR local)
  ocrApiUrl: (import.meta.env.VITE_OCR_API_URL || "").replace(/\/$/, ""),
  // Endpoint dédié aux formulaires (Collaborer + Déposer), optionnel.
  // Si absent et que VITE_FORMSPREE_URL est défini, Formspree est utilisé en priorité
  // pour éviter de réveiller le serveur GPU Cloud Run pour un simple formulaire.
  formsApiUrl: (import.meta.env.VITE_FORMS_API_URL || "").replace(/\/$/, ""),
  formspreeUrl: (import.meta.env.VITE_FORMSPREE_URL || "").trim(),
  defaultLocale: "fr" as const,
  supportedLocales: ["fr", "en"] as const,
};
