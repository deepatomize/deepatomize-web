import type { LocalizedText } from "../i18n/translations";

export type HubItemKind = "dataset" | "model" | "project";

export interface HubItem {
  id: string;
  kind: HubItemKind;
  axis: "voice" | "ocr" | "rag" | "general";
  name: string;
  domainTag: LocalizedText;
  task: LocalizedText;
  status: LocalizedText;
  highlight?: boolean;
  description: LocalizedText;
  author: LocalizedText;
  license: string;
  sizeOrMetric: LocalizedText;
  actionType: "demo" | "submit" | "publications";
}

export const HUB_ITEMS: HubItem[] = [
  {
    id: "lingala-sts-pipeline",
    kind: "project",
    axis: "voice",
    name: "deepatomize/lingala-speech-to-speech",
    domainTag: { fr: "Voix · Lingala", en: "Voice · Lingala" },
    task: { fr: "Assistant vocal multi-tour (Sprint 1)", en: "Multi-Turn Voice Assistant (Sprint 1)" },
    status: { fr: "En ligne · V1.3", en: "Live · V1.3" },
    highlight: true,
    description: {
      fr: "Assistant vocal 100 % open-source sur GPU 8 Go : transcription vocale, traduction spécialisée en Lingala, conversation multi-tour et génération audio (prochaine langue : Fang).",
      en: "100% open-source voice assistant on an 8 GB GPU: speech transcription, specialized Lingala translation, multi-turn chat, and audio synthesis (next target: Fang).",
    },
    author: { fr: "Équipe DeepAtomize · Vérifié", en: "DeepAtomize Team · Verified" },
    license: "R&D Non-Commercial (V1)",
    sizeOrMetric: { fr: "FLORES+/Congo +4,53 · 29 cas : 93,1 %", en: "FLORES+/Congo +4.53 · 29 cases: 93.1%" },
    actionType: "demo",
  },
  {
    id: "nllb-200-lin-lora-v1",
    kind: "model",
    axis: "voice",
    name: "deepatomize/nllb-200-lin-lora-v1",
    domainTag: { fr: "Traduction · Lingala", en: "Translation · Lingala" },
    task: { fr: "Traducteur Lingala spécialisé (LoRA v1)", en: "Specialized Lingala Translator (LoRA v1)" },
    status: { fr: "Déployé · V1.3", en: "Deployed · V1.3" },
    highlight: true,
    description: {
      fr: "Adaptation LoRA de NLLB-200-600M sur 4 directions (Lingala ↔ Français/Anglais) à partir d'un corpus propre sans fuite, optimisée pour tourner sur ressources modestes (GPU 4–8 Go ou CPU).",
      en: "LoRA adaptation of NLLB-200-600M across 4 directions (Lingala ↔ French/English) trained on a verified leak-free corpus and optimized for modest hardware (4–8 GB GPU or CPU).",
    },
    author: { fr: "Équipe DeepAtomize · Mesuré", en: "DeepAtomize Team · Benchmarked" },
    license: "CC-BY-NC 4.0 (NLLB)",
    sizeOrMetric: { fr: "+4,53 chrF++ (FLORES+, Djioni, Congo)", en: "+4.53 chrF++ (FLORES+, Djioni, Congo)" },
    actionType: "publications",
  },
  {
    id: "local-doc-ocr",
    kind: "project",
    axis: "ocr",
    name: "deepatomize/local-doc-ocr",
    domainTag: { fr: "Documents · Numérisation", en: "Documents · Digitization" },
    task: { fr: "Numérisation privée de documents (Sprint 2)", en: "Private Document Digitization (Sprint 2)" },
    status: { fr: "Sprint 2 · En préparation", en: "Sprint 2 · Upcoming" },
    highlight: true,
    description: {
      fr: "Outil open-source et privé pour numériser archives, cahiers scolaires, factures, tableaux et formulaires en fichiers faciles à rechercher sans envoi sur un cloud externe.",
      en: "Private open-source tool to digitize archives, school notebooks, invoices, tables, and forms into searchable files with zero external cloud upload.",
    },
    author: { fr: "Équipe DeepAtomize · R&D", en: "DeepAtomize Team · R&D" },
    license: "Apache 2.0",
    sizeOrMetric: { fr: "CPU / GPU 4–8 Go", en: "CPU / 4–8 GB GPU" },
    actionType: "publications",
  },
  {
    id: "simba-tts-lin-onnx",
    kind: "model",
    axis: "voice",
    name: "deepatomize/simba-tts-lin-onnx",
    domainTag: { fr: "Voix · Génération audio", en: "Voice · Audio Generation" },
    task: { fr: "Modèle de génération audio Lingala léger", en: "Lightweight Lingala Audio Model" },
    status: { fr: "Reproductible", en: "Reproducible" },
    description: {
      fr: "Version allégée du modèle vocal Lingala fonctionnant sur ordinateur standard sans carte graphique (normalisation des voyelles Lingala, 0 % saturation).",
      en: "Lightweight version of the Lingala speech model running on standard computers without a GPU (Lingala vowel normalization, 0% clipping).",
    },
    author: { fr: "Basé sur UBC-NLP Simba", en: "Based on UBC-NLP Simba" },
    license: "UBC-NLP",
    sizeOrMetric: { fr: "1,7 s CPU · RT-CER 3,7 % (18 phrases)", en: "1.7s CPU · 3.7% RT-CER (18 sent.)" },
    actionType: "publications",
  },
  {
    id: "open-doc-ocr-bench",
    kind: "dataset",
    axis: "ocr",
    name: "deepatomize/open-doc-ocr-bench",
    domainTag: { fr: "Documents · Évaluation", en: "Documents · Evaluation" },
    task: { fr: "Jeu de test pour numérisation de documents", en: "Document Digitization Test Set" },
    status: { fr: "Appel à contribution", en: "Call for Contributors" },
    description: {
      fr: "Collection ouverte et anonymisée de documents scannés et photos smartphone (formulaires, tableaux, tampons) pour mesurer la précision de lecture de façon transparente.",
      en: "Open, anonymized collection of scanned documents and smartphone photos (forms, tables, stamps) to transparently measure reading accuracy.",
    },
    author: { fr: "Communauté Documents · Ouvert", en: "Documents Community · Open" },
    license: "CC-BY 4.0",
    sizeOrMetric: { fr: "Texte & Tableaux", en: "Text & Tables" },
    actionType: "submit",
  },
  {
    id: "fang-open-voice-eval",
    kind: "dataset",
    axis: "voice",
    name: "deepatomize/fang-open-voice-eval",
    domainTag: { fr: "Voix · Fang (V2)", en: "Voice · Fang (V2)" },
    task: { fr: "Enregistrements & textes Fang (Sprint 1 · V2)", en: "Fang Speech & Text Corpus (Sprint 1 · V2)" },
    status: { fr: "Appel à contribution", en: "Call for Contributors" },
    description: {
      fr: "Collecte consentie et jeu d'évaluation indépendant en langue Fang pour lancer la V2 (transcription, traduction spécialisée et génération audio).",
      en: "Consented collection and independent evaluation set in Fang to power V2 (transcription, specialized translation, and audio generation).",
    },
    author: { fr: "Communauté Fang · En cours", en: "Fang Community · In Progress" },
    license: "CC-BY 4.0",
    sizeOrMetric: { fr: "V2 Prioritaire", en: "V2 Priority" },
    actionType: "submit",
  },
  {
    id: "qwen-local-rag-lora",
    kind: "model",
    axis: "rag",
    name: "deepatomize/qwen-local-rag-lora",
    domainTag: { fr: "Texte · Recherche documentaire", en: "Text · Document Search" },
    task: { fr: "Modèle spécialisé pour réponses sourcées", en: "Specialized Model for Cited Answers" },
    status: { fr: "V2 · À venir", en: "V2 · Upcoming" },
    description: {
      fr: "Modèle open-source adapté sur des contenus locaux validés pour répondre clairement à partir de documents numérisés avec citations vérifiables.",
      en: "Open-source model adapted on verified local content to answer clearly from digitized documents with verifiable citations.",
    },
    author: { fr: "DeepAtomize R&D · Ouvert", en: "DeepAtomize R&D · Open" },
    license: "Apache 2.0",
    sizeOrMetric: { fr: "GPU 4–8 Go", en: "4–8 GB GPU" },
    actionType: "submit",
  },
  {
    id: "community-open-slot",
    kind: "project",
    axis: "general",
    name: "votre-equipe/solution-ia-ouverte",
    domainTag: { fr: "Toutes modalités", en: "All Modalities" },
    task: { fr: "Jeu de données · Modèle · Projet Ouvert", en: "Community Dataset · Model · Project" },
    status: { fr: "Ouvert aux dépôts", en: "Open for Submissions" },
    description: {
      fr: "Chercheurs, ingénieurs, étudiants, enseignants et équipes de tout pays : partagez vos données consenties, modèles ou démonstrations (texte, voix, documents, image, vidéo).",
      en: "Researchers, engineers, students, educators, and teams worldwide: share your consented datasets, models, or demos (text, voice, documents, image, video).",
    },
    author: { fr: "Communauté Globale Open-Source", en: "Global Open-Source Community" },
    license: "Open & Consented",
    sizeOrMetric: { fr: "Validation humaine", en: "Human Review" },
    actionType: "submit",
  },
];
