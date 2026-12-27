import type { LocalizedText } from "../i18n/translations";

export type CourseTrack = "foundations" | "applied";

export interface CourseItem {
  id: string;
  track: CourseTrack;
  axisTag: LocalizedText;
  status: LocalizedText;
  duration: LocalizedText;
  level: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  modules: LocalizedText[];
}

export const COURSES: CourseItem[] = [
  // --- VOLET 1 : FONDAMENTAUX IA & DATA SCIENCE ---
  {
    id: "stats-proba-math",
    track: "foundations",
    axisTag: { fr: "Fondamentaux · Maths", en: "Foundations · Math" },
    status: { fr: "Bientôt", en: "Coming Soon" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Débutants & Étudiants", en: "Beginners & Students" },
    title: {
      fr: "Statistiques, Probabilités & Mathématiques pour l'IA",
      en: "Statistics, Probability & Math Foundations for AI",
    },
    description: {
      fr: "Construire une intuition solide des bases mathématiques derrière les modèles modernes : distributions, estimation, corrélation vs causalité, vecteurs/matrices et optimisation.",
      en: "Build clear intuition for the mathematical core behind modern models: distributions, estimation, correlation vs causation, vectors/matrices, and optimization.",
    },
    modules: [
      {
        fr: "Statistiques descriptives, probabilités, théorème de Bayes & intervalles de confiance",
        en: "Descriptive statistics, probability, Bayes' theorem & confidence intervals",
      },
      {
        fr: "Algèbre linéaire pratique, gradients et lecture critique de résultats expérimentaux",
        en: "Practical linear algebra, gradients, and critical reading of experimental metrics",
      },
    ],
  },
  {
    id: "python-data-foundations",
    track: "foundations",
    axisTag: { fr: "Fondamentaux · Données", en: "Foundations · Data" },
    status: { fr: "Bientôt", en: "Coming Soon" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Débutants & Étudiants", en: "Beginners & Students" },
    title: {
      fr: "Python Scientifique & Préparation de Données pour l'IA",
      en: "Scientific Python & Data Preparation for AI",
    },
    description: {
      fr: "Maîtriser les outils indispensables avant d'entraîner un modèle : manipulation de tableaux, nettoyage de données réelles, séparation sans fuite et expériences reproductibles.",
      en: "Master essential tools before training any model: tabular processing, cleaning real-world data, leak-free splitting, and reproducible experiments.",
    },
    modules: [
      {
        fr: "Python, NumPy, Pandas et visualisation claire de jeux de données",
        en: "Python, NumPy, Pandas, and clear dataset exploration",
      },
      {
        fr: "Qualité des données, anonymisation et séparation stricte entraînement / validation / test",
        en: "Data quality, anonymization, and strict train / validation / test separation",
      },
    ],
  },
  {
    id: "machine-learning-core",
    track: "foundations",
    axisTag: { fr: "Fondamentaux · ML", en: "Foundations · ML" },
    status: { fr: "Bientôt", en: "Coming Soon" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Étudiants & Développeurs", en: "Students & Developers" },
    title: {
      fr: "Fondamentaux du Machine Learning",
      en: "Machine Learning Fundamentals",
    },
    description: {
      fr: "Comprendre et entraîner des modèles d'apprentissage automatique fiables : régression, classification, arbres de décision, clustering, validation croisée et détection du sur-apprentissage.",
      en: "Understand and train reliable machine learning models: regression, classification, decision trees, clustering, cross-validation, and preventing overfitting.",
    },
    modules: [
      {
        fr: "Apprentissage supervisé et non supervisé : choisir le bon modèle et les bonnes métriques",
        en: "Supervised and unsupervised learning: selecting the right model and metrics",
      },
      {
        fr: "Compromis biais / variance, interprétabilité et erreurs classiques en évaluation",
        en: "Bias–variance tradeoff, interpretability, and common evaluation pitfalls",
      },
    ],
  },
  {
    id: "deep-learning-core",
    track: "foundations",
    axisTag: { fr: "Fondamentaux · DL", en: "Foundations · DL" },
    status: { fr: "Bientôt", en: "Coming Soon" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Intermédiaire · Étudiants & Ingénieurs", en: "Intermediate · Students & Engineers" },
    title: {
      fr: "Fondamentaux du Deep Learning & Réseaux de Neurones",
      en: "Deep Learning & Neural Network Fundamentals",
    },
    description: {
      fr: "Des perceptrons jusqu'aux architectures modernes (vision, voix et texte) : rétropropagation, réseaux convolutifs, Transformers, quantification et adaptation légère (LoRA).",
      en: "From perceptrons to modern architectures (vision, speech, and text): backpropagation, CNNs, Transformers, quantization, and lightweight adaptation (LoRA).",
    },
    modules: [
      {
        fr: "Entraînement de réseaux de neurones avec PyTorch : régularisation, diagnostic & stabilité",
        en: "Training neural networks with PyTorch: regularization, diagnostics & stability",
      },
      {
        fr: "Transformers, spécialisation LoRA sur GPU modeste et évaluation hors-entraînement",
        en: "Transformers, LoRA specialization on modest GPUs, and held-out evaluation",
      },
    ],
  },

  // --- VOLET 2 : ATELIERS APPLIQUÉS DEEPATOMIZE ---
  {
    id: "frugal-voice-ai",
    track: "applied",
    axisTag: { fr: "Atelier · Voix & Langues", en: "Workshop · Voice & Languages" },
    status: { fr: "Bientôt · Sprint 1", en: "Coming Soon · Sprint 1" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Développeurs & Chercheurs", en: "Developers & Researchers" },
    title: {
      fr: "Construire un assistant vocal open-source sur ressources modestes",
      en: "Build an Open-Source Voice Assistant on Modest Hardware",
    },
    description: {
      fr: "Retour d'expérience concret sur notre prototype Lingala : transcription vocale, spécialisation de la traduction (LoRA), agent multi-tour, synthèse audio légère et audit complet de qualité.",
      en: "Hands-on walkthrough of our Lingala prototype: speech transcription, specialized translation (LoRA), multi-turn agent, lightweight audio synthesis, and rigorous quality auditing.",
    },
    modules: [
      {
        fr: "Assembler et mesurer les 4 briques (voix, traduction, agent, synthèse) sur GPU 8 Go",
        en: "Assembling and benchmarking all 4 bricks (speech, translation, agent, synthesis) on an 8 GB GPU",
      },
      {
        fr: "Quantification, confidentialité et détection d'erreurs réelles avec des locuteurs natifs",
        en: "Quantization, privacy controls, and catching real-world errors with native speakers",
      },
    ],
  },
  {
    id: "local-ocr-document-rag",
    track: "applied",
    axisTag: { fr: "Atelier · Documents & OCR", en: "Workshop · Documents & OCR" },
    status: { fr: "À venir · Sprint 2", en: "Upcoming · Sprint 2" },
    duration: { fr: "Format à venir", en: "Format TBA" },
    level: { fr: "Ingénieurs & Équipes IT", en: "Engineers & IT Teams" },
    title: {
      fr: "Numérisation Privée : transformer des documents papier en base interrogeable",
      en: "Private Digitization: Turning Paper Documents into a Searchable Base",
    },
    description: {
      fr: "Mettre en place une chaîne open-source de lecture de documents (scans, tableaux, formulaires, factures) vers un moteur de recherche documentaire 100 % sur site.",
      en: "Build an open-source document reading pipeline (scans, tables, forms, invoices) feeding a 100% on-premise search assistant.",
    },
    modules: [
      {
        fr: "Nettoyage d'images, détection de mise en page & extraction structurée",
        en: "Image cleanup, layout detection & structured extraction",
      },
      {
        fr: "Mesure de précision et recherche documentaire privée avec citations",
        en: "Accuracy evaluation & private cited document search",
      },
    ],
  },
  {
    id: "private-ai-organizations",
    track: "applied",
    axisTag: { fr: "Atelier · Déploiement", en: "Workshop · Deployment" },
    status: { fr: "Sur demande", en: "On Request" },
    duration: { fr: "À définir selon besoin", en: "Tailored format" },
    level: { fr: "Institutions, Écoles & Entreprises", en: "Institutions, Schools & Enterprises" },
    title: {
      fr: "IA Privée, Éthique & Déploiement sur site",
      en: "Private, Ethical AI & On-Premise Deployment",
    },
    description: {
      fr: "Maîtriser la confidentialité des données, les licences open-source, l'évaluation humaine et le choix du matériel pour déployer des outils IA utiles sans dépendance fournisseur.",
      en: "Master data privacy, open-source licenses, human evaluation, and realistic hardware choices to deploy useful AI tools without vendor lock-in.",
    },
    modules: [
      {
        fr: "Licences ouvertes, anonymisation, confidentialité & exécution en réseau interne",
        en: "Open licenses, anonymization, privacy & internal-network execution",
      },
      {
        fr: "Feuille de route pilote mesurable & montée en compétence interne",
        en: "Measurable pilot roadmap & internal skill transfer",
      },
    ],
  },
];
