import type { LocalizedText } from "../i18n/translations";

export type SolutionCategory = "voice" | "ocr" | "rag" | "data";

export interface SolutionItem {
  id: string;
  registryProjectId?: string;
  category: SolutionCategory;
  badge: LocalizedText;
  tag: string;
  title: LocalizedText;
  description: LocalizedText;
  highlights: LocalizedText[];
  featured?: boolean;
  sprintAccent?: "forest" | "ochre";
  cta: "demo" | "submit" | "publications";
}

export const SOLUTIONS: SolutionItem[] = [
  {
    id: "sprint-1-voice-poc",
    registryProjectId: "lingala-sts-pipeline",
    category: "voice",
    badge: { fr: "Démonstrateur #1 · V1.3 Lingala (V2 : Fang)", en: "Demonstrator #1 · V1.3 Lingala (V2: Fang)" },
    tag: "VOIX & ORCHESTRATION",
    title: {
      fr: "Assistant Vocal Multi-tour en Lingala sur GPU 8 Go (prochaine langue : Fang)",
      en: "Multi-Turn Lingala Voice Assistant on an 8 GB GPU (Next Language: Fang)",
    },
    description: {
      fr: "Notre 1er démonstrateur de faisabilité : prouver qu'une chaîne vocale complète (transcription, traduction spécialisée, agent multi-tour, synthèse vocale) peut être atomisée et orchestrée sur un seul GPU 8 Go pour lever la barrière de la langue et de l'écrit.",
      en: "Our first feasibility demonstrator: proving a complete voice pipeline (transcription, specialized translation, multi-turn agent, speech synthesis) can be atomized and orchestrated on a single 8 GB GPU to remove language and literacy barriers.",
    },
    highlights: [
      {
        fr: "Traduction spécialisée Lingala (+4,53 chrF++ sur FLORES+, Djioni & Congo Everyday, 0 % boucles) & 0 % de débuts coupés sur FLEURS",
        en: "Specialized Lingala translation (+4.53 chrF++ on FLORES+, Djioni & Congo Everyday, 0% loops) & 0% clipped starts on FLEURS",
      },
      {
        fr: "Chat multi-tour avec choix simples de partage (échanges texte anonymisés désactivables en 1 clic, voix opt-in 0 clonage)",
        en: "Multi-turn chat with clear sharing controls (1-click opt-out anonymized text, opt-in zero-cloning voice)",
      },
      {
        fr: "Architecture modulaire indépendante du site, reproductible sur matériel modeste et prête pour le Fang (V2)",
        en: "Modular architecture decoupled from the site, reproducible on modest hardware and ready for Fang (V2)",
      },
    ],
    featured: true,
    sprintAccent: "forest",
    cta: "demo",
  },
  {
    id: "sprint-2-local-ocr",
    registryProjectId: "local-doc-ocr",
    category: "ocr",
    badge: { fr: "Sprint 2 · Prochain Livrable", en: "Sprint 2 · Next Deliverable" },
    tag: "DOCUMENTS & NUMÉRISATION",
    title: {
      fr: "Numérisation Privée de Documents Papier",
      en: "Private Paper Document Digitization",
    },
    description: {
      fr: "Outil open-source et privé pour lire, numériser et organiser vos documents papier (archives, cahiers scolaires, factures, actes civils, dossiers médicaux) sur ressources modestes, sans jamais envoyer de pièces sensibles sur un cloud externe.",
      en: "Private open-source tool to read, digitize, and organize paper records (archives, school notebooks, invoices, civil certificates, medical files) on modest hardware, without ever uploading sensitive documents to external clouds.",
    },
    highlights: [
      {
        fr: "Conçu pour lire scans anciens, photos smartphone, tableaux, tampons et formulaires",
        en: "Designed to read aged scans, smartphone photos, tables, stamps, and forms",
      },
      {
        fr: "Export propre en fichiers structurés et PDF faciles à rechercher",
        en: "Clean export into structured files and searchable PDFs",
      },
      {
        fr: "Module indépendant en cours de conception, évalué ouvertement avant mise en ligne",
        en: "Independent module in preparation, openly benchmarked prior to release",
      },
    ],
    featured: true,
    sprintAccent: "ochre",
    cta: "publications",
  },
  {
    id: "private-rag-agents",
    category: "rag",
    badge: { fr: "Organisations · Sur site", en: "Organizations · On-Premise" },
    tag: "RECHERCHE & ASSISTANTS",
    title: {
      fr: "Recherche documentaire & Assistants privés sur site",
      en: "On-Premise Document Search & Private Assistants",
    },
    description: {
      fr: "Combiner lecture de documents, texte et voix pour interroger cours, procédures, contrats et archives internes avec des réponses sourcées, une confidentialité stricte et un accompagnement adapté à vos équipes.",
      en: "Combine document reading, text, and voice to query courses, procedures, contracts, and internal archives with cited answers, strict privacy, and tailored handover for your teams.",
    },
    highlights: [
      {
        fr: "Hébergement 100 % privé (réseau interne, serveur local ou cloud maîtrisé)",
        en: "100% private hosting (internal network, local server, or controlled cloud)",
      },
      {
        fr: "Réponses vérifiables avec calcul local sécurisé et sources documentaires claires",
        en: "Verifiable answers with safe built-in math and clear document citations",
      },
      {
        fr: "Transfert complet de compétences et documentation ouverte",
        en: "Full skill transfer and open documentation",
      },
    ],
    cta: "submit",
  },
  {
    id: "multimodal-data-finetuning",
    category: "data",
    badge: { fr: "Multimodal · Données & Modèles", en: "Multimodal · Data & Models" },
    tag: "TEXTE · IMAGE · VIDÉO",
    title: {
      fr: "Données consenties, spécialisation de modèles & évaluation",
      en: "Consented Data, Model Specialization & Evaluation",
    },
    description: {
      fr: "Constitution de jeux de données consentis et anonymisés sur toutes les modalités (texte, voix, documents, images et progressivement vidéo), spécialisation de modèles légers et évaluation scientifique indépendante.",
      en: "Building consented, anonymized datasets across all modalities (text, voice, documents, images, and progressively video), specializing lightweight models, and running independent scientific evaluations.",
    },
    highlights: [
      {
        fr: "Séparation stricte entre données d'entraînement et jeux de test (zéro fuite vérifiée)",
        en: "Strict separation between training data and test sets (verified zero data leakage)",
      },
      {
        fr: "Optimisation pour tourner efficacement sur matériel accessible (GPU 8 Go ou CPU)",
        en: "Optimized to run efficiently on accessible hardware (8 GB GPU or CPU)",
      },
      {
        fr: "Licences claires, anonymisation et relecture par des humains",
        en: "Clear licenses, anonymization, and human-in-the-loop review",
      },
    ],
    cta: "submit",
  },
];
