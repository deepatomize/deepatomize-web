export type Locale = "fr" | "en";

export interface LocalizedText {
  fr: string;
  en: string;
}

export const UI_TEXT = {
  nav: {
    home: { fr: "Vision", en: "Vision" },
    demo: { fr: "Démo Vocale", en: "Voice Demo" },
    hub: { fr: "Hub", en: "Hub" },
    solutions: { fr: "Solutions", en: "Solutions" },
    courses: { fr: "Formations", en: "Courses" },
    publications: { fr: "Benchmarks", en: "Benchmarks" },
    collaborate: { fr: "Collaborer", en: "Collaborate" },
    submit: { fr: "Déposer / Demander", en: "Submit / Request" },
    ctaDeposit: { fr: "+ Déposer", en: "+ Submit" },
    ctaDemo: { fr: "Tester la voix", en: "Try Voice Demo" },
  },
  home: {
    badgeOpen: { fr: "100 % Open-Source · Ressources accessibles", en: "100% Open-Source · Accessible Hardware" },
    badgeSprints: { fr: "Texte · Vision · Docs · Voix · Agents", en: "Text · Vision · Docs · Voice · Agents" },
    heroTitle: {
      fr: "Atomiser et orchestrer l'IA open-source sur des ressources accessibles.",
      en: "Atomizing and orchestrating open-source AI on accessible hardware.",
    },
    heroLead: {
      fr: "DeepAtomize explore toute l'IA — texte, vision, documents, voix, agents et vidéo — en décomposant des problèmes complexes en briques open-source maîtrisables sur des ressources modestes (CPU, GPU 4–16 Go), pour prouver que confidentialité et autonomie technique sont à portée de main.",
      en: "DeepAtomize explores AI broadly — text, vision, documents, speech, agents, and video — breaking complex problems into open-source building blocks that run on modest resources (CPU, 4–16 GB GPU) to prove privacy and technical autonomy are within reach.",
    },
    ctaDemo: { fr: "Voir le 1er démonstrateur", en: "Try Demo #1" },
    ctaSolutions: { fr: "Projets & Prochains Sprints", en: "Projects & Next Sprints" },
    ctaCollaborate: { fr: "Appel à collaborer", en: "Call to Collaborate" },
    ctaHub: { fr: "Explorer DeepAtomize Hub", en: "Explore DeepAtomize Hub" },
    ctaSubmit: { fr: "Déposer sur le Hub", en: "Submit to Hub" },
    metricsTitle: {
      fr: "Démonstrateur #1 (preuve de faisabilité sur GPU 8 Go) — Assistant vocal Lingala V1.3",
      en: "Demonstrator #1 (8 GB GPU feasibility proof) — Lingala Voice Assistant V1.3",
    },
    metricsLink: { fr: "Explorer l'Observatoire Benchmarks", en: "Explore Benchmarks Observatory" },
    axesEyebrow: { fr: "Vision globale · Toute l'IA, atomisée", en: "Broad Vision · All AI, Atomized" },
    axesTitle: {
      fr: "De la recherche fondamentale aux systèmes multimodaux orchestrés",
      en: "From core foundations to orchestrated multimodal systems",
    },
    axesSubtitle: {
      fr: "Chaque système complexe peut être découpé en briques spécialisées, évaluables individuellement et dimensionnées avec une empreinte matérielle transparente (CPU, GPU 4–16 Go, serveur privé ou cloud).",
      en: "Any complex AI system can be decomposed into specialized bricks — benchmarked individually with transparent resource requirements (CPU, 4–16 GB GPU, private server, or cloud).",
    },
    sprintsEyebrow: { fr: "Preuves de faisabilité & feuille de route", en: "Feasibility Proofs & Roadmap" },
    sprintsTitle: {
      fr: "Démontrer par des réalisations concrètes",
      en: "Proving through concrete builds",
    },
    sprintsSubtitle: {
      fr: "Notre 1er démonstrateur porte sur la voix en Lingala ; les suivants couvrent la numérisation documentaire (OCR), la vision, les agents et l'Observatoire multi-tâches.",
      en: "Our first demonstrator focuses on Lingala speech; upcoming sprints expand across document digitization (OCR), vision, agents, and our multi-task Observatory.",
    },
    pillarsTitle: {
      fr: "Pourquoi atomiser et orchestrer sur ressources accessibles change la donne",
      en: "Why atomizing and orchestrating on accessible hardware matters",
    },
  },
  demo: {
    title: { fr: "Démonstrateur #1 — Assistant Vocal Lingala", en: "Demonstrator #1 — Lingala Voice Assistant" },
    subtitle: {
      fr: "Preuve de faisabilité d'une chaîne IA atomisée (transcription, traduction spécialisée, agent multi-tour, synthèse vocale) tournant sur un seul GPU 8 Go.",
      en: "Feasibility proof of an atomized AI pipeline (transcription, specialized translation, multi-turn agent, voice synthesis) running on a single 8 GB GPU.",
    },
    offlineToggle: { fr: "Mode hors-ligne (0 Web)", en: "Offline mode (0 Web)" },
    offlineToggleTooltip: {
      fr: "Par défaut, l'assistant répond en local et n'interroge le Web que si la question l'exige (actualité, météo...). Activez ce mode pour garantir 0 requête externe et 0 sauvegarde disque.",
      en: "By default, the assistant answers locally and only searches the Web when the question requires it (news, weather...). Enable this mode to guarantee 0 external requests and 0 disk writes.",
    },
    newChat: { fr: "Nouvelle conversation", en: "New conversation" },
    deleteChat: { fr: "Effacer", en: "Delete" },
    deleteChatTooltip: {
      fr: "Supprimer définitivement cette conversation du serveur",
      en: "Permanently delete this conversation from the server",
    },
    liveBadge: { fr: "Assistant connecté en direct", en: "Live Assistant Connected" },
    offlineBadge: { fr: "Mode Exemples (serveur en veille)", en: "Example Mode (server sleeping)" },
    offlineHint: {
      fr: "Le serveur vocal est en veille pour le moment : choisissez un scénario ci-dessous pour consulter la réponse et écouter l'audio pré-généré.",
      en: "The live voice server is currently sleeping: pick any scenario below to read the answer and listen to the pre-generated audio.",
    },
    recordStart: { fr: "Parler", en: "Speak" },
    recordStop: { fr: "Stop", en: "Stop" },
    inputPlaceholder: {
      fr: "Écrivez en Lingala (Entrée pour envoyer, Maj+Entrée pour nouvelle ligne)...",
      en: "Write in Lingala (Enter to send, Shift+Enter for a new line)...",
    },
    sendBtn: { fr: "Envoyer", en: "Send" },
    presetsLabel: { fr: "Idées pour démarrer la conversation :", en: "Quick ideas to start chatting:" },
    multiTurnHint: {
      fr: "En mode connecté, vous pouvez ensuite relancer naturellement dans le même fil (ex. « Mpe mpo na bana mike ? », « Limbolá na mokuse »).",
      en: "When connected live, you can follow up naturally in the same thread (e.g. \"And for young children?\", \"Explain more briefly\").",
    },
    consentAudio: {
      fr: "Autoriser aussi la conservation de ma voix (audio) pour améliorer la reconnaissance du Lingala",
      en: "Also allow saving my voice recordings (audio) to improve Lingala speech recognition",
    },
    consentAudioNoClone: {
      fr: "Garantie zéro clonage : votre voix n'est jamais utilisée pour cloner, imiter ou modifier votre voix (uniquement pour améliorer la transcription).",
      en: "Zero-cloning guarantee: your voice is never used to clone, imitate, or alter your voice (strictly to improve transcription).",
    },
    consentChat: {
      fr: "Enregistrer les échanges texte et transcriptions anonymisés pour améliorer l'assistant",
      en: "Save anonymized text exchanges and transcripts to improve the assistant",
    },
    consentChatHint: {
      fr: "Sans compte ni IP ; emails et numéros de téléphone sont masqués automatiquement. Évitez de saisir des informations personnelles identifiantes.",
      en: "No account or IP stored; emails and phone numbers are masked automatically. Please avoid entering identifying personal details.",
    },
    consentChatActiveBadge: {
      fr: "Actif par défaut · décocher pour 0 trace",
      en: "Active by default · uncheck for 0 trace",
    },
    consentChatOffBadge: {
      fr: "Désactivé · 0 écriture disque",
      en: "Disabled · 0 disk writes",
    },
    consentChatOfflineNotice: {
      fr: "En mode hors-ligne, l'échange reste uniquement en mémoire vive (0 écriture disque)",
      en: "In offline mode, the conversation stays in memory only (0 disk writes)",
    },
    stageAsr: { fr: "Transcription ASR", en: "ASR Transcription" },
    stageAgent: { fr: "Réflexion Agent", en: "Agent Reasoning" },
    stageTts: { fr: "Synthèse vocale TTS", en: "TTS Voice Synthesis" },
    audioSavedBadge: { fr: "Audio conservé (opt-in)", en: "Audio saved (opt-in)" },
    techDetails: { fr: "Détails techniques", en: "Technical details" },
    feedbackPrompt: { fr: "Évaluer cette réponse :", en: "Rate this reply:" },
    fbGood: { fr: "Compréhensible", en: "Clear" },
    fbApprox: { fr: "Approximatif", en: "Approximate" },
    fbErr: { fr: "Erreur", en: "Error" },
    fbThanks: { fr: "Merci ! Évaluation enregistrée.", en: "Thank you! Rating recorded." },
    obsTitle: { fr: "Serveur, moteurs actifs & licences (optionnel)", en: "Server, Active Engines & Licenses (optional)" },
  },
  hub: {
    title: { fr: "DeepAtomize Hub — Communauté IA Ouverte", en: "DeepAtomize Hub — Open AI Community" },
    subtitle: {
      fr: "Espace collaboratif ouvert (esprit Hugging Face) pour partager jeux de données consentis, modèles ouverts et projets multimodaux du monde entier — avec un accent fort sur les langues et réalités peu représentées.",
      en: "Open collaborative space (Hugging Face spirit) to share consented datasets, open models, and multimodal projects worldwide — with a strong focus on underrepresented languages and real-world needs.",
    },
    ctaDeposit: { fr: "+ Déposer une ressource", en: "+ Submit a resource" },
    searchPlaceholder: { fr: "Rechercher (Documents, Fang, Lingala, Voix...)", en: "Search (Documents, Fang, Lingala, Voice...)" },
  },
  solutions: {
    title: { fr: "Architectures Modulaires & Démonstrateurs", en: "Modular Architectures & Demonstrators" },
    subtitle: {
      fr: "Atomiser et orchestrer des briques open-source sur toutes les modalités (texte, vision, documents, voix, agents) — avec des démonstrateurs reproductibles sur ressources accessibles.",
      en: "Atomizing and orchestrating open-source bricks across all modalities (text, vision, documents, speech, agents) — with reproducible demonstrators on accessible hardware.",
    },
  },
  courses: {
    title: { fr: "Formations Ouvertes : Fondamentaux IA & Ateliers", en: "Open Courses: AI Foundations & Workshops" },
    subtitle: {
      fr: "Apprendre des bases scientifiques solides (statistiques, Machine Learning, Deep Learning, Python) jusqu'aux ateliers pratiques sur ressources accessibles — ouvert aux étudiants, chercheurs, développeurs et équipes.",
      en: "Learn from solid scientific foundations (statistics, Machine Learning, Deep Learning, Python) to practical workshops on accessible hardware — open to students, researchers, developers, and teams.",
    },
  },
  publications: {
    title: { fr: "Observatoire Benchmarks & Datasets IA", en: "AI Benchmarks & Datasets Observatory" },
    subtitle: {
      fr: "Un coup d'œil rapide, neutre et rigoureux sur l'état de l'art par tâche (LLM, Vision, OCR, ASR, Traduction, TTS, Agents) : classements modèles par métriques et matériel, catalogue de datasets et notes d'audit.",
      en: "A fast, neutral, rigorous view of the state of the art by task (LLMs, Vision, OCR, ASR, Translation, TTS, Agents): model leaderboards by metric and hardware, dataset catalog, and audit notes.",
    },
  },
  collaborate: {
    title: { fr: "Appel à collaborer", en: "Call for Collaboration" },
    subtitle: {
      fr: "DeepAtomize se construit collectivement. Chercheurs, ingénieurs, locuteurs natifs, enseignants, soignants, designers ou institutions de tout horizon : rejoignez un sprint ouvert ou proposez une initiative.",
      en: "DeepAtomize is built collectively. Researchers, engineers, native speakers, educators, clinicians, designers, or institutions from anywhere: join an open sprint or propose an initiative.",
    },
  },
  submit: {
    title: { fr: "Déposer sur le Hub ou Demander un Pilote", en: "Submit to the Hub or Request a Pilot" },
    subtitle: {
      fr: "Déposez un jeu de données, modèle ou projet ouvert (texte, voix, image, document, vidéo), demandez une formation ou un déploiement local, ou contribuez aux Sprints Fang et Numérisation.",
      en: "Submit an open dataset, model, or project (text, voice, image, document, video), request a workshop or local deployment, or contribute to our Fang and Digitization Sprints.",
    },
  },
} as const;
