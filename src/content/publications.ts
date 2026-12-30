import type { LocalizedText } from "../i18n/translations";

export type BenchmarkAxis = "voice" | "ocr" | "rag" | "governance";

export interface PublicationItem {
  id: string;
  axis: BenchmarkAxis;
  statusBadge: LocalizedText;
  tag: LocalizedText;
  date: string;
  title: LocalizedText;
  summary: LocalizedText;
  metricsHighlight?: Array<{ val: string; label: LocalizedText }>;
  keyFindings: LocalizedText[];
}

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: "ttt-lora-v1",
    axis: "voice",
    statusBadge: { fr: "Mesuré · V1.4 Déployé", en: "Measured · V1.4 Live" },
    tag: { fr: "Axe Voix & Langues · Note #01", en: "Voice & Languages Axis · Note #01" },
    date: "2026-12",
    title: {
      fr: "Spécialisation LoRA du traducteur Lingala (NLLB-200) : +4,53 chrF++ sur FLORES+, Djioni & Congo Everyday",
      en: "LoRA Specialization of the Lingala Translator (NLLB-200): +4.53 chrF++ on FLORES+, Djioni & Congo Everyday",
    },
    summary: {
      fr: "Entraînement LoRA BF16 sur un corpus propre sans fuite (4 848 triplets modernes projetés en 23 734 exemples sur 4 directions), fusionné en FP16 et quantifié en CTranslate2 int8_float16 (`nllb-ft-v1`). Évalué sur 10 couples (dataset × direction) issus de 3 jeux de test publics 100 % hors-entraînement : `FLORES+ devtest` (N=200×4), `Djioni RDC` (N=50×2) et `Congo Everyday` (N=71×4).",
      en: "BF16 LoRA training on a leak-free corpus (4,848 modern triplets expanded into 23,734 balanced 4-direction examples), merged to FP16 and quantized to CTranslate2 int8_float16 (`nllb-ft-v1`). Evaluated across 10 (dataset × direction) splits from 3 strictly held-out public benchmarks: `FLORES+ devtest` (N=200×4), `Djioni DRC` (N=50×2), and `Congo Everyday` (N=71×4).",
    },
    metricsHighlight: [
      { val: "+4,53 chrF++", label: { fr: "Moyenne sur 10 couples FLORES+/Djioni/Congo (+5,26 BLEU)", en: "Mean across 10 FLORES+/Djioni/Congo splits (+5.26 BLEU)" } },
      { val: "59,3 chrF++", label: { fr: "Congo Everyday fra→lin (N=71 · +6,96)", en: "Congo Everyday fra→lin (N=71 · +6.96)" } },
      { val: "0 %", label: { fr: "Fuites & boucles sur les 3 jeux de test", en: "Leaks & loops across all 3 held-out sets" } },
    ],
    keyFindings: [
      {
        fr: "Zéro fuite garantie : `3 824` empreintes des jeux de test (`FLORES+ devtest`, `Djioni RDC`, `Congo Everyday`) strictement exclues du corpus d'entraînement (`prepare_data.py`).",
        en: "Zero leakage verified: `3,824` test fingerprints (`FLORES+ devtest`, `Djioni DRC`, `Congo Everyday`) strictly excluded from training (`prepare_data.py`).",
      },
      {
        fr: "Entraînement léger et reproductible sur GPU 8 Go : LoRA `r=32, alpha=64` sur 192 couches linéaires (17,3 M paramètres, pic VRAM `4,1 Go`), puis conversion `CTranslate2 int8_float16`.",
        en: "Lightweight reproducible training on an 8 GB GPU: LoRA `r=32, alpha=64` across 192 linear layers (17.3M parameters, `4.1 GB` peak VRAM), then `CTranslate2 int8_float16` export.",
      },
      {
        fr: "Progression homogène sur les 3 jeux de test : `FLORES+` eng→lin `47,36 → 52,22 chrF++`, `Djioni RDC` fra→lin `50,41 → 55,23`, `Congo Everyday` eng→lin `50,11 → 58,09` et fra→lin `52,31 → 59,27`.",
        en: "Consistent improvements across all 3 held-out sets: `FLORES+` eng→lin `47.36 → 52.22 chrF++`, `Djioni DRC` fra→lin `50.41 → 55.23`, `Congo Everyday` eng→lin `50.11 → 58.09` & fra→lin `52.31 → 59.27`.",
      },
      {
        fr: "Limites assumées : certaines expressions idiomatiques locales ou néologismes restent à affiner avec des locuteurs natifs — c'est précisément le rôle de nos retours terrain et de la V2 Fang.",
        en: "Honest limits: rare local idioms and neologisms still benefit from native-speaker curation — guiding our ongoing field feedback and V2 Fang.",
      },
    ],
  },
  {
    id: "tech-note-01",
    axis: "voice",
    statusBadge: { fr: "Mesuré · Audit V1.2", en: "Measured · V1.2 Audit" },
    tag: { fr: "Axe Voix & Langues · Note #02", en: "Voice & Languages Axis · Note #02" },
    date: "2026-12",
    title: {
      fr: "Audit complet Full vs Quantifié des 4 briques (ASR, TTT, Agent, TTS) sur GPU 8 Go & CPU",
      en: "Full vs Quantized Audit Across All 4 Bricks (ASR, TTT, Agent, TTS) on 8 GB GPU & CPU",
    },
    summary: {
      fr: "Comparaison systématique entre modèles pleine précision (FP16/FP32) et versions déployées quantifiées sur RTX 2000 Ada (8 Go VRAM) et CPU. L'audit a permis de corriger 3 défauts critiques avant mise en ligne.",
      en: "Systematic comparison between full-precision (FP16/FP32) and deployed quantized models on an 8 GB GPU and CPU. This audit uncovered and fixed 3 critical defects before release.",
    },
    metricsHighlight: [
      { val: "6,3–11,8 %", label: { fr: "WER ortho ASR (Lingala TTS & FLEURS ln_cd, N=63×2)", en: "ASR ortho WER (Lingala TTS & FLEURS ln_cd, N=63×2)" } },
      { val: "1,7 s / 0,13 s", label: { fr: "TTS ONNX CPU / GPU · RT-CER 3,7 % (18 phrases Lingala)", en: "TTS ONNX CPU / GPU · 3.7% RT-CER (18 Lingala sentences)" } },
      { val: "93,1 %", label: { fr: "Agent Qwen2.5-3B Q4 (suite interne · 29 cas stratifiés)", en: "Qwen2.5-3B Q4 Agent (internal 29-case stratified suite)" } },
    ],
    keyFindings: [
      {
        fr: "Correctif ASR (`without_timestamps=True`) : `SunflowerASR` CT2 avait été fine-tuné sans timestamps ; l'option corrige 36–43 % de 1res syllabes avalées (`0 %` de troncature, `2,2×` plus rapide que FP16).",
        en: "ASR fix (`without_timestamps=True`): `SunflowerASR` CT2 was fine-tuned without timestamps; enabling this drops clipped first syllables from 36–43% to `0%` at `2.2×` the speed of FP16.",
      },
      {
        fr: "Correctifs NLLB (`fix_mistral_regex=False` + découpage par phrases + `beam_size>=3`) : suppression totale des artefacts `Ġ` et des spirales morphologiques en retour Lingala.",
        en: "NLLB fixes (`fix_mistral_regex=False` + sentence splitting + `beam_size>=3`): completely eliminated `Ġ` tokenizer corruption and repetition spirals on Lingala generation.",
      },
      {
        fr: "Correctif TTS (`normalize_lingala_for_vits` + verbalisation des nombres) : le pliage de `ɛ/ɔ` et des accents divise presque par deux l'erreur d'intelligibilité (`RT-CER` `7,89 % → 4,19 %` PyTorch GPU, `3,73 %` ONNX CPU, `0 %` clipping).",
        en: "TTS fix (`normalize_lingala_for_vits` + Lingala number verbalization): folding `ɛ/ɔ` and diacritics nearly halves intelligibility error (`RT-CER` `7.89% → 4.19%` PyTorch GPU, `3.73%` ONNX CPU, `0%` clipping).",
      },
      {
        fr: "Agent QA (`Qwen2.5-3B Q4` via Ollama, `think=false`) : égalité parfaite avec le modèle FP16 (`93,1 %` sur 29 cas stratifiés, `100 %` calcul, neutralité géographique et adaptation orale) avec une latence médiane divisée par `2,1` (`832 ms`).",
        en: "QA Agent (`Qwen2.5-3B Q4` via Ollama, `think=false`): matches FP16 accuracy (`93.1%` across 29 stratified cases, `100%` math, location neutrality, and spoken formatting) at `2.1×` speed (`832 ms` median).",
      },
    ],
  },
  {
    id: "ocr-benchmark-protocol",
    axis: "ocr",
    statusBadge: { fr: "Protocole · Sprint 2", en: "Protocol · Sprint 2" },
    tag: { fr: "Axe OCR & Documents · Note #03", en: "OCR & Documents Axis · Note #03" },
    date: "Sprint 2",
    title: {
      fr: "Protocole Benchmark OCR : numérisation de documents, archives & formulaires",
      en: "OCR Benchmark Protocol: Digitizing Documents, Archives & Forms",
    },
    summary: {
      fr: "Cadre d'évaluation ouvert préparé pour le Sprint 2 : comparer des moteurs OCR & VLM open-source (PaddleOCR / DocTR / Surya / Qwen-VL quantifiés) sur des documents réels anonymisés et sur ressources accessibles (CPU & GPU 4–8 Go).",
      en: "Open evaluation framework prepared for Sprint 2: comparing open-source OCR & quantized VLM engines (PaddleOCR / DocTR / Surya / Qwen-VL) on anonymized real-world documents using accessible hardware (CPU & 4–8 GB GPU).",
    },
    metricsHighlight: [
      { val: "CER / WER", label: { fr: "Imprimé & manuscrit", en: "Printed & handwritten" } },
      { val: "Table F1", label: { fr: "Tableaux & champs clés", en: "Tables & key fields" } },
      { val: "ms / page", label: { fr: "Latence CPU & GPU 4–8 Go", en: "CPU & 4–8 GB GPU latency" } },
    ],
    keyFindings: [
      {
        fr: "4 familles de documents testées : formulaires administratifs, cahiers/documents scolaires, factures/reçus et archives scannées bruitées (tampons, plis, photos smartphone).",
        en: "4 document families evaluated: administrative forms, school documents, invoices/receipts, and degraded scanned archives (stamps, folds, mobile photos).",
      },
      {
        fr: "Mesure double : précision d'extraction (`CER`, `WER`, `Field F1` JSON) et sobriété (`RAM pic`, `ms/page` CPU ONNX vs GPU 4–8 Go).",
        en: "Dual measurement: extraction accuracy (`CER`, `WER`, JSON `Field F1`) and frugality (`peak RAM`, `ms/page` on CPU ONNX vs 4–8 GB GPU).",
      },
      {
        fr: "Sortie standardisée (`JSON` + `Markdown` + `PDF/A` interrogeable) directement exploitable par notre future brique RAG privée.",
        en: "Standardized output (`JSON` + `Markdown` + searchable `PDF/A`) ready for our upcoming private RAG block.",
      },
    ],
  },
  {
    id: "rag-agents-eval",
    axis: "rag",
    statusBadge: { fr: "V1 Multi-tour · V2 RAG", en: "V1 Multi-Turn · V2 RAG" },
    tag: { fr: "Axe Agents & RAG · Note #04", en: "Agents & RAG Axis · Note #04" },
    date: "V1 → V2",
    title: {
      fr: "Agents conversationnels multi-tour & RAG : fiabilité, outils & citations",
      en: "Multi-Turn Agents & RAG: Reliability, Tools & Citations",
    },
    summary: {
      fr: "Déjà opérationnel en V1 : conversation multi-tour en langue pivot avec routeur déterministe, calculatrice sécurisée et recherche vérifiable. Prochaine étape V2 : réponses sourcées sur documents numérisés.",
      en: "Already live in V1: multi-turn pivot-language memory with deterministic routing, sandboxed calculator, and verifiable search. Next in V2: cited answers over digitized documents.",
    },
    keyFindings: [
      {
        fr: "Validé en V1 : routage instantané (`fast_qa`, `fast_calc`, `fast_time`, `react_web`), neutralité géographique sans biais américain, mémoire multi-tour côté Agent (ASR/TTT/TTS restent mono-tour).",
        en: "Validated in V1: instant routing (`fast_qa`, `fast_calc`, `fast_time`, `react_web`), location-neutral answers, multi-turn Agent memory (ASR/TTT/TTS stay cleanly single-turn).",
      },
      {
        fr: "À venir en V2 : évaluation `Faithfulness`, `Citation Recall` et robustesse sur les documents bruités issus de l'OCR Sprint 2.",
        en: "Coming in V2: `Faithfulness`, `Citation Recall`, and robustness on noisy documents coming from Sprint 2 OCR.",
      },
    ],
  },
  {
    id: "founding-governance",
    axis: "governance",
    statusBadge: { fr: "Manifeste & Licences", en: "Manifesto & Licenses" },
    tag: { fr: "Gouvernance & Confidentialité", en: "Governance & Privacy" },
    date: "2026-12",
    title: {
      fr: "Manifeste DeepAtomize : IA ouverte, anonymisation, zéro clonage & contrôle humain",
      en: "DeepAtomize Manifesto: Open AI, Anonymization, Zero Cloning & Human Oversight",
    },
    summary: {
      fr: "Nos principes responsables sur toutes les modalités : transparence totale sur les licences et limites du prototype V1, anonymisation automatique des échanges R&D, opt-in strict pour la voix et contrôle humain permanent.",
      en: "Our responsible principles across all modalities: full transparency on V1 prototype licenses and limits, automatic PII anonymization for R&D logs, strict voice opt-in, and permanent human oversight.",
    },
    keyFindings: [
      {
        fr: "Cadre de licences clair : le PoC V1 Lingala est une démonstration R&D non commerciale (NLLB-200 `CC-BY-NC 4.0`, Sunbird ASR, UBC-NLP Simba-TTS). Nos prochaines briques (V2 Fang & Sprint 2 OCR) visent des licences permissives (`Apache 2.0` / `MIT`).",
        en: "Clear licensing: the V1 Lingala PoC is a non-commercial R&D prototype (NLLB-200 `CC-BY-NC 4.0`, Sunbird ASR, UBC-NLP Simba-TTS). Upcoming modules (V2 Fang & Sprint 2 OCR) target permissive `Apache 2.0` / `MIT` licenses.",
      },
      {
        fr: "Confidentialité concrète sur la démo : échanges texte anonymisés (emails/téléphones/IP masqués automatiquement) désactivables en 1 clic (0 écriture disque si décoché) ; voix en opt-in strict avec garantie zéro clonage.",
        en: "Concrete demo privacy: anonymized text logs (emails/phones/IPs masked automatically) toggleable in 1 click (0 disk writes when unchecked); strict voice opt-in with zero-cloning guarantee.",
      },
      {
        fr: "Contrôle humain : l'assistant est informatif et ne remplace jamais un professionnel de santé ou une administration officielle.",
        en: "Human oversight: the assistant is informational only and never replaces a healthcare professional or official public authority.",
      },
    ],
  },
];

export interface ComparisonRow {
  criterion: LocalizedText;
  sprint1Voice: LocalizedText;
  sprint2OcrRag: LocalizedText;
  proprietary: LocalizedText;
}

export const OPEN_LOCAL_COMPARISON: ComparisonRow[] = [
  {
    criterion: { fr: "Confidentialité & maîtrise des données", en: "Privacy & data control" },
    sprint1Voice: { fr: "Choix clair (0 écriture si décoché · voix opt-in 0 clonage)", en: "Clear controls (0 disk writes when off · opt-in zero-cloning voice)" },
    sprint2OcrRag: { fr: "Documents & archives traités sur infrastructure maîtrisée", en: "Documents & archives processed on controlled infrastructure" },
    proprietary: { fr: "Envoi obligatoire vers clouds tiers", en: "Mandatory upload to third-party clouds" },
  },
  {
    criterion: { fr: "Adaptation aux langues & réalités locales", en: "Adaptation to local languages & needs" },
    sprint1Voice: { fr: "NLLB LoRA Lingala (+4,53 chrF++ FLORES+/Congo) ; objectif V2 : Fang", en: "LoRA Lingala NLLB (+4.53 chrF++ FLORES+/Congo); V2 target: Fang" },
    sprint2OcrRag: { fr: "Formulaires, tampons & archives locales", en: "Local forms, stamps & archives" },
    proprietary: { fr: "Généraliste · faible sur langues/formats peu dotés", en: "Generalist · weak on low-resource languages/formats" },
  },
  {
    criterion: { fr: "Auditabilité & sobriété matérielle", en: "Auditability & hardware efficiency" },
    sprint1Voice: { fr: "0 API propriétaire · GPU 8 Go ou CPU", en: "Zero proprietary API · 8 GB GPU or CPU" },
    sprint2OcrRag: { fr: "Stack Apache 2.0 / ONNX reproductible", en: "Reproducible Apache 2.0 / ONNX stack" },
    proprietary: { fr: "Facturation à l'usage & dépendance fournisseur", en: "Per-token/page fees & vendor lock-in" },
  },
  {
    criterion: { fr: "Autonomie & partage de savoir", en: "Autonomy & knowledge transfer" },
    sprint1Voice: { fr: "Code, benchmarks & formations ouvertes", en: "Open code, benchmarks & courses" },
    sprint2OcrRag: { fr: "Modules indépendants branchés par API", en: "Independent modules plugged via API" },
    proprietary: { fr: "Boîte noire", en: "Black box" },
  },
];
