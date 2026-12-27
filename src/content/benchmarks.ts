import type { LocalizedText } from "../i18n/translations";

export type ObservatoryTask =
  | "llm"
  | "vision"
  | "ocr"
  | "asr"
  | "translation"
  | "tts"
  | "sts_agent";

export interface TaskMeta {
  id: ObservatoryTask;
  label: LocalizedText;
  shortLabel: LocalizedText;
  primaryMetricLabel: LocalizedText;
  lowerIsBetter: boolean;
  benchmarkSummary: LocalizedText;
}

export const OBSERVATORY_TASKS: TaskMeta[] = [
  {
    id: "llm",
    label: { fr: "LLM & Raisonnement", en: "LLMs & Reasoning" },
    shortLabel: { fr: "LLM · Texte", en: "LLM · Text" },
    primaryMetricLabel: { fr: "Score (↑)", en: "Score (↑)" },
    lowerIsBetter: false,
    benchmarkSummary: {
      fr: "Modèles de langage ouverts et frontières pour le raisonnement, le code, les maths et le suivi d'instructions — classés avec l'estimation des ressources nécessaires (CPU, GPU 4–24 Go, API).",
      en: "Open and frontier language models for reasoning, code, math, and instruction following — ranked with estimated resource requirements (CPU, 4–24 GB GPU, API).",
    },
  },
  {
    id: "vision",
    label: { fr: "Vision & Multimodal (VLM)", en: "Vision & Multimodal (VLM)" },
    shortLabel: { fr: "Vision · Image", en: "Vision · Image" },
    primaryMetricLabel: { fr: "Précision / F1 (↑)", en: "Accuracy / F1 (↑)" },
    lowerIsBetter: false,
    benchmarkSummary: {
      fr: "Modèles de compréhension d'images, détection, graphiques et vision-langage, comparés selon leur qualité et leur accessibilité matérielle.",
      en: "Models for image understanding, detection, charts, and vision-language tasks, compared by accuracy and hardware accessibility.",
    },
  },
  {
    id: "ocr",
    label: { fr: "OCR & Compréhension de Documents", en: "OCR & Document Understanding" },
    shortLabel: { fr: "OCR · Documents", en: "OCR · Docs" },
    primaryMetricLabel: { fr: "CER / Table F1", en: "CER / Table F1" },
    lowerIsBetter: false,
    benchmarkSummary: {
      fr: "Comparaison ouverte des moteurs OCR et VLM sur formulaires, factures, tableaux, scans dégradés et photos smartphone (protocole ouvert en préparation).",
      en: "Open benchmark of OCR and VLM engines across forms, invoices, tables, degraded scans, and mobile photos (open protocol in preparation).",
    },
  },
  {
    id: "asr",
    label: { fr: "Reconnaissance Vocale (ASR)", en: "Speech Recognition (ASR)" },
    shortLabel: { fr: "ASR · Voix", en: "ASR · Speech" },
    primaryMetricLabel: { fr: "WER ortho (↓)", en: "Ortho WER (↓)" },
    lowerIsBetter: true,
    benchmarkSummary: {
      fr: "Mesures actuelles sur FLEURS ln_cd (N=63) & Lingala TTS (N=63). Extension prévue vers Whisper large-v3, MMS-1B et SeamlessM4T-v2 sur protocole commun.",
      en: "Current measurements on FLEURS ln_cd (N=63) & Lingala TTS (N=63). Expanding to Whisper large-v3, MMS-1B, and SeamlessM4T-v2 under a shared protocol.",
    },
  },
  {
    id: "translation",
    label: { fr: "Traduction Automatique (TTT)", en: "Machine Translation (TTT)" },
    shortLabel: { fr: "Traduction", en: "Translation" },
    primaryMetricLabel: { fr: "chrF++ (↑)", en: "chrF++ (↑)" },
    lowerIsBetter: false,
    benchmarkSummary: {
      fr: "Évaluation hors-entraînement sur FLORES+ devtest (N=200×4), Djioni RDC (N=50×2) et Congo Everyday (N=71×4). Comparatif SoTA ouvert (NLLB-3.3B, LLMs frontières).",
      en: "Held-out evaluation on FLORES+ devtest (N=200×4), Djioni DRC (N=50×2), and Congo Everyday (N=71×4). Open SoTA comparison (NLLB-3.3B, frontier LLMs).",
    },
  },
  {
    id: "tts",
    label: { fr: "Synthèse Vocale (TTS)", en: "Speech Synthesis (TTS)" },
    shortLabel: { fr: "TTS · Audio", en: "TTS · Audio" },
    primaryMetricLabel: { fr: "RT-CER (↓)", en: "RT-CER (↓)" },
    lowerIsBetter: true,
    benchmarkSummary: {
      fr: "Mesure aller-retour (RT-CER) sur 18 phrases Lingala (nombres, voyelles ɛ/ɔ, santé, démarches) et évaluation humaine MOS planifiée.",
      en: "Round-trip RT-CER across 18 Lingala sentences (numbers, ɛ/ɔ vowels, health, civic phrasing) alongside planned human MOS scoring.",
    },
  },
  {
    id: "sts_agent",
    label: { fr: "Agents & Speech-to-Speech (STS)", en: "Agents & Speech-to-Speech (STS)" },
    shortLabel: { fr: "Agents · STS", en: "Agents · STS" },
    primaryMetricLabel: { fr: "Score (↑)", en: "Score (↑)" },
    lowerIsBetter: false,
    benchmarkSummary: {
      fr: "Suite de 29 cas stratifiés (QA, calcul, recherche Web, neutralité géographique, concision) + futur comparatif bout-en-bout face aux systèmes STS temps réel.",
      en: "29-case stratified suite (QA, math, Web search, geo-neutrality, conciseness) + upcoming end-to-end benchmark against realtime STS systems.",
    },
  },
];

export interface ModelBenchmarkEntry {
  id: string;
  task: ObservatoryTask;
  modelName: string;
  /** True only for the model/brick currently used in our active solution for this task */
  isOurs?: boolean;
  status: "measured" | "planned";
  access: "open" | "proprietary";
  license: string;
  /** Concise hardware footprint (e.g. "CPU · 110 Mo", "GPU 8 Go", "GPU ≥ 12 Go", "API Cloud") */
  hardwareDisplay: LocalizedText;
  /** Numeric sort rank for hardware (lower = lighter/more accessible) */
  hardwareRank: number;
  datasetScope: LocalizedText;
  primaryScore: number | null;
  primaryDisplay: string;
  barPercent: number | null;
  latencyMs: number | null;
  latencyDisplay: string;
  summaryNote: LocalizedText;
}

export const MODEL_BENCHMARKS: ModelBenchmarkEntry[] = [
  // --- LLM & REASONING ---
  {
    id: "llm-qwen25-3b",
    task: "llm",
    modelName: "Qwen2.5-3B-Instruct (Q4)",
    isOurs: true,
    status: "measured",
    access: "open",
    license: "Apache 2.0",
    hardwareDisplay: { fr: "GPU 4–8 Go (1,9 Go)", en: "4–8 GB GPU (1.9 GB)" },
    hardwareRank: 20,
    datasetScope: { fr: "Suite Agent 29 cas (QA, calcul, outils)", en: "29-case Agent suite (QA, math, tools)" },
    primaryScore: 93.1,
    primaryDisplay: "93,1 %",
    barPercent: 93,
    latencyMs: 832,
    latencyDisplay: "832 ms",
    summaryNote: {
      fr: "Égalité avec la version FP16 (93,1 %) à 2,1× la vitesse.",
      en: "Matches FP16 accuracy (93.1%) at 2.1× speed.",
    },
  },
  {
    id: "llm-qwen35-9b",
    task: "llm",
    modelName: "Qwen3.5-9B (Q4)",
    status: "measured",
    access: "open",
    license: "Apache 2.0",
    hardwareDisplay: { fr: "GPU 12–16 Go (6,6 Go)", en: "12–16 GB GPU (6.6 GB)" },
    hardwareRank: 45,
    datasetScope: { fr: "Suite Agent 29 cas (QA, calcul, outils)", en: "29-case Agent suite (QA, math, tools)" },
    primaryScore: 89.66,
    primaryDisplay: "89,7 %",
    barPercent: 90,
    latencyMs: 2434,
    latencyDisplay: "2 434 ms",
    summaryNote: {
      fr: "100 % sur le filtre de neutralité géographique et le calcul.",
      en: "100% on geographic neutrality and calculation tasks.",
    },
  },
  {
    id: "llm-gemma-llama-open",
    task: "llm",
    modelName: "Gemma 3 / Llama 3.x / Mistral (4B–12B)",
    status: "planned",
    access: "open",
    license: "Open Weights",
    hardwareDisplay: { fr: "GPU 8–16 Go", en: "8–16 GB GPU" },
    hardwareRank: 40,
    datasetScope: { fr: "MMLU-Pro · GSM8K · Suite multilingue", en: "MMLU-Pro · GSM8K · Multilingual suite" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Comparatif modèles ouverts compacts prévu sur protocole commun.",
      en: "Compact open-weights comparison scheduled under a shared harness.",
    },
  },
  {
    id: "llm-frontier",
    task: "llm",
    modelName: "Modèles Frontières (Gemini / GPT / Claude)",
    status: "planned",
    access: "proprietary",
    license: "Propriétaire",
    hardwareDisplay: { fr: "API Cloud", en: "Cloud API" },
    hardwareRank: 90,
    datasetScope: { fr: "Référence SoTA · Qualité vs coût", en: "SoTA reference · Quality vs cost" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Point de référence plafond pour situer les modèles ouverts compacts.",
      en: "Ceiling reference to benchmark compact open models fairly.",
    },
  },

  // --- VISION & MULTIMODAL ---
  {
    id: "vis-qwen-vl",
    task: "vision",
    modelName: "Qwen2.5-VL (3B / 7B Q4)",
    status: "planned",
    access: "open",
    license: "Apache 2.0",
    hardwareDisplay: { fr: "GPU 8–12 Go", en: "8–12 GB GPU" },
    hardwareRank: 35,
    datasetScope: { fr: "ChartQA · DocVQA · MMBench", en: "ChartQA · DocVQA · MMBench" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Compréhension d'images, graphiques et captures sur GPU accessible.",
      en: "Image, chart, and screenshot understanding on accessible GPUs.",
    },
  },
  {
    id: "vis-siglip-yolo",
    task: "vision",
    modelName: "SigLIP 2 / YOLO / DINOv2",
    status: "planned",
    access: "open",
    license: "Apache 2.0 / AGPL",
    hardwareDisplay: { fr: "CPU / GPU 4–8 Go", en: "CPU / 4–8 GB GPU" },
    hardwareRank: 15,
    datasetScope: { fr: "COCO · ImageNet · Classification", en: "COCO · ImageNet · Classification" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Briques atomiques rapides pour détection, recherche visuelle et embeddings.",
      en: "Fast atomic bricks for detection, visual search, and embeddings.",
    },
  },
  {
    id: "vis-frontier",
    task: "vision",
    modelName: "VLM Frontières (Gemini / GPT-4o Vision)",
    status: "planned",
    access: "proprietary",
    license: "Propriétaire",
    hardwareDisplay: { fr: "API Cloud", en: "Cloud API" },
    hardwareRank: 90,
    datasetScope: { fr: "ChartQA · DocVQA · Réf. SoTA", en: "ChartQA · DocVQA · SoTA ref." },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Référence cloud pour situer précision, latence et coût.",
      en: "Cloud reference for accuracy, latency, and cost comparison.",
    },
  },

  // --- OCR & DOCUMENTS ---
  {
    id: "ocr-paddle-doctr",
    task: "ocr",
    modelName: "PaddleOCR / DocTR (ONNX)",
    status: "planned",
    access: "open",
    license: "Apache 2.0",
    hardwareDisplay: { fr: "CPU / GPU 4 Go", en: "CPU / 4 GB GPU" },
    hardwareRank: 15,
    datasetScope: { fr: "FUNSD · SROIE · Open-Doc-OCR", en: "FUNSD · SROIE · Open-Doc-OCR" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Pipelines OCR modulaires très sobres pour scans, tableaux et formulaires.",
      en: "Lightweight modular OCR pipelines for scans, tables, and forms.",
    },
  },
  {
    id: "ocr-surya-vlm",
    task: "ocr",
    modelName: "Surya / Qwen2.5-VL OCR",
    status: "planned",
    access: "open",
    license: "Open / GPL",
    hardwareDisplay: { fr: "GPU 8–12 Go", en: "8–12 GB GPU" },
    hardwareRank: 35,
    datasetScope: { fr: "FUNSD · DocVQA · Open-Doc-OCR", en: "FUNSD · DocVQA · Open-Doc-OCR" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Mise en page complexe, tableaux imbriqués et documents multilingues.",
      en: "Complex layouts, nested tables, and multilingual documents.",
    },
  },
  {
    id: "ocr-cloud-ref",
    task: "ocr",
    modelName: "Document AI / Textract / GPT-4o Vision",
    status: "planned",
    access: "proprietary",
    license: "Propriétaire",
    hardwareDisplay: { fr: "API Cloud", en: "Cloud API" },
    hardwareRank: 90,
    datasetScope: { fr: "FUNSD · SROIE · Open-Doc-OCR", en: "FUNSD · SROIE · Open-Doc-OCR" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Références cloud pour mesurer l'écart exact en CER, Table F1 et coût/page.",
      en: "Cloud references to quantify exact CER, Table F1, and cost/page gaps.",
    },
  },

  // --- ASR ---
  {
    id: "asr-sunflower-ct2",
    task: "asr",
    modelName: "Sunbird/SunflowerASR (CT2 int8_float16)",
    isOurs: true,
    status: "measured",
    access: "open",
    license: "Open-Source",
    hardwareDisplay: { fr: "GPU 4–8 Go (~1,5 Go VRAM)", en: "4–8 GB GPU (~1.5 GB VRAM)" },
    hardwareRank: 25,
    datasetScope: { fr: "FLEURS ln_cd (N=63) · Lingala TTS (N=63)", en: "FLEURS ln_cd (N=63) · Lingala TTS (N=63)" },
    primaryScore: 11.81,
    primaryDisplay: "11,81 % (6,30 % TTS)",
    barPercent: 88,
    latencyMs: 936,
    latencyDisplay: "936 ms",
    summaryNote: {
      fr: "0 % débuts coupés (without_timestamps=True), 2,2× plus rapide que FP16.",
      en: "0% clipped starts (without_timestamps=True), 2.2× faster than FP16.",
    },
  },
  {
    id: "asr-sunflower-fp16",
    task: "asr",
    modelName: "Sunbird/SunflowerASR (Full FP16)",
    status: "measured",
    access: "open",
    license: "Open-Source",
    hardwareDisplay: { fr: "GPU 8 Go (3,75 Go VRAM)", en: "8 GB GPU (3.75 GB VRAM)" },
    hardwareRank: 35,
    datasetScope: { fr: "FLEURS ln_cd (N=63) · Lingala TTS (N=63)", en: "FLEURS ln_cd (N=63) · Lingala TTS (N=63)" },
    primaryScore: 12.17,
    primaryDisplay: "12,17 % (7,11 % TTS)",
    barPercent: 86,
    latencyMs: 2017,
    latencyDisplay: "2 017 ms",
    summaryNote: {
      fr: "Pleine précision PyTorch · CER 3,88 % sur FLEURS ln_cd.",
      en: "Full-precision PyTorch · 3.88% CER on FLEURS ln_cd.",
    },
  },
  {
    id: "asr-whisper-v3",
    task: "asr",
    modelName: "Whisper large-v3 / turbo",
    status: "planned",
    access: "open",
    license: "MIT",
    hardwareDisplay: { fr: "GPU 8–12 Go", en: "8–12 GB GPU" },
    hardwareRank: 35,
    datasetScope: { fr: "FLEURS · Common Voice", en: "FLEURS · Common Voice" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Référence ASR multilingue généraliste à évaluer sur le protocole commun.",
      en: "General-purpose multilingual ASR reference to evaluate on shared splits.",
    },
  },
  {
    id: "asr-mms-1b",
    task: "asr",
    modelName: "Meta MMS-1B-all (Wav2Vec2)",
    status: "planned",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "GPU 8 Go", en: "8 GB GPU" },
    hardwareRank: 30,
    datasetScope: { fr: "FLEURS · 1 100+ langues", en: "FLEURS · 1,100+ languages" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Adaptateurs dédiés à plus de 1 100 langues peu dotées.",
      en: "Dedicated adapters spanning 1,100+ low-resource languages.",
    },
  },
  {
    id: "asr-seamless-v2",
    task: "asr",
    modelName: "SeamlessM4T-v2 Large",
    status: "planned",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "GPU ≥ 12 Go", en: "≥ 12 GB GPU" },
    hardwareRank: 50,
    datasetScope: { fr: "FLEURS · ASR & Speech Translation", en: "FLEURS · ASR & Speech Translation" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Modèle multimodal ASR + traduction vocale directe.",
      en: "Multimodal ASR + direct speech translation model.",
    },
  },

  // --- TRANSLATION (TTT) ---
  {
    id: "ttt-nllb-lora-v1",
    task: "translation",
    modelName: "NLLB-200-600M LoRA v1 (CT2 int8)",
    isOurs: true,
    status: "measured",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "CPU / GPU 4–8 Go (~1 Go VRAM)", en: "CPU / 4–8 GB GPU (~1 GB VRAM)" },
    hardwareRank: 20,
    datasetScope: { fr: "FLORES+ (N=200×4) · Djioni · Congo (N=71×4)", en: "FLORES+ (N=200×4) · Djioni · Congo (N=71×4)" },
    primaryScore: 52.22,
    primaryDisplay: "52,22 (Congo 59,3)",
    barPercent: 86,
    latencyMs: 196,
    latencyDisplay: "180–471 ms",
    summaryNote: {
      fr: "+4,53 chrF++ moyen sur 10 couples (dataset × direction), 0 % fuites/boucles.",
      en: "+4.53 mean chrF++ across 10 (dataset × direction) splits, 0% leaks/loops.",
    },
  },
  {
    id: "ttt-nllb-base-ct2",
    task: "translation",
    modelName: "NLLB-200-600M Baseline (CT2 int8)",
    status: "measured",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "CPU / GPU 4–8 Go (~1 Go VRAM)", en: "CPU / 4–8 GB GPU (~1 GB VRAM)" },
    hardwareRank: 20,
    datasetScope: { fr: "FLORES+ (N=200×4) · Djioni · Congo (N=71×4)", en: "FLORES+ (N=200×4) · Djioni · Congo (N=71×4)" },
    primaryScore: 47.36,
    primaryDisplay: "47,36 (Congo 52,3)",
    barPercent: 75,
    latencyMs: 186,
    latencyDisplay: "157–212 ms",
    summaryNote: {
      fr: "Modèle distillé 200 langues de base avant spécialisation LoRA.",
      en: "Base 200-language distilled model prior to LoRA specialization.",
    },
  },
  {
    id: "ttt-nllb-3b",
    task: "translation",
    modelName: "Meta NLLB-200-3.3B",
    status: "planned",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "GPU ≥ 12 Go", en: "≥ 12 GB GPU" },
    hardwareRank: 55,
    datasetScope: { fr: "FLORES+ · Djioni · Congo Everyday", en: "FLORES+ · Djioni · Congo Everyday" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Version 3,3B (5,5× plus lourde) à comparer au 600M spécialisé LoRA.",
      en: "3.3B model (5.5× larger) to compare against LoRA-tuned 600M.",
    },
  },
  {
    id: "ttt-frontier-api",
    task: "translation",
    modelName: "LLMs Frontières (Gemini / GPT-4o / Claude)",
    status: "planned",
    access: "proprietary",
    license: "Propriétaire",
    hardwareDisplay: { fr: "API Cloud", en: "Cloud API" },
    hardwareRank: 90,
    datasetScope: { fr: "FLORES+ · Congo Everyday", en: "FLORES+ · Congo Everyday" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Référence cloud pour situer qualité vs coût par 1 000 requêtes.",
      en: "Cloud reference for quality vs cost per 1,000 requests.",
    },
  },

  // --- TTS ---
  {
    id: "tts-simba-onnx",
    task: "tts",
    modelName: "Simba-TTS-lin (ONNX · 0 PyTorch)",
    isOurs: true,
    status: "measured",
    access: "open",
    license: "UBC-NLP",
    hardwareDisplay: { fr: "CPU 4 threads (110 Mo)", en: "4-thread CPU (110 MB)" },
    hardwareRank: 10,
    datasetScope: { fr: "18 phrases Lingala (test aller-retour)", en: "18 Lingala sentences (round-trip)" },
    primaryScore: 3.73,
    primaryDisplay: "3,73 % RT-CER",
    barPercent: 95,
    latencyMs: 1731,
    latencyDisplay: "1 731 ms",
    summaryNote: {
      fr: "0 % clipping · RT-WER 13,6 % · léger sans dépendance PyTorch.",
      en: "0% clipping · 13.6% RT-WER · lightweight with zero PyTorch dependency.",
    },
  },
  {
    id: "tts-simba-gpu",
    task: "tts",
    modelName: "UBC-NLP Simba-TTS-lin (PyTorch GPU)",
    status: "measured",
    access: "open",
    license: "UBC-NLP",
    hardwareDisplay: { fr: "GPU 4 Go (398 Mo VRAM)", en: "4 GB GPU (398 MB VRAM)" },
    hardwareRank: 20,
    datasetScope: { fr: "18 phrases Lingala (test aller-retour)", en: "18 Lingala sentences (round-trip)" },
    primaryScore: 4.19,
    primaryDisplay: "4,19 % RT-CER",
    barPercent: 92,
    latencyMs: 133,
    latencyDisplay: "133 ms",
    summaryNote: {
      fr: "Très faible latence GPU (RTF 0,010) · 0 % clipping.",
      en: "Ultra-low GPU latency (0.010 RTF) · 0% clipping.",
    },
  },
  {
    id: "tts-mms-lin",
    task: "tts",
    modelName: "khof312/mms-tts-lin (PyTorch CPU)",
    status: "measured",
    access: "open",
    license: "CC-BY-NC 4.0",
    hardwareDisplay: { fr: "CPU", en: "CPU" },
    hardwareRank: 15,
    datasetScope: { fr: "18 phrases Lingala (test aller-retour)", en: "18 Lingala sentences (round-trip)" },
    primaryScore: 72.69,
    primaryDisplay: "72,69 % RT-CER",
    barPercent: 18,
    latencyMs: 2167,
    latencyDisplay: "2 167 ms",
    summaryNote: {
      fr: "Checkpoint MMS Lingala évalué sur le même jeu de 18 phrases (RT-WER 115,6 %).",
      en: "MMS Lingala checkpoint evaluated on the same 18-sentence set (115.6% RT-WER).",
    },
  },
  {
    id: "tts-sota-mos",
    task: "tts",
    modelName: "Références TTS SoTA & Évaluation MOS",
    status: "planned",
    access: "proprietary",
    license: "Open / Cloud",
    hardwareDisplay: { fr: "GPU / API Cloud", en: "GPU / Cloud API" },
    hardwareRank: 80,
    datasetScope: { fr: "Évaluation humaine MOS (locuteurs natifs)", en: "Human MOS scoring (native speakers)" },
    primaryScore: null,
    primaryDisplay: "À évaluer (MOS)",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Mesure humaine de naturel et prosodie sur plusieurs moteurs TTS.",
      en: "Human naturalness and prosody rating across TTS engines.",
    },
  },

  // --- AGENTS & SPEECH-TO-SPEECH ---
  {
    id: "sts-ours-qwen25",
    task: "sts_agent",
    modelName: "Pipeline STS Modulaire · Qwen2.5-3B Q4",
    isOurs: true,
    status: "measured",
    access: "open",
    license: "Open (V1 R&D)",
    hardwareDisplay: { fr: "GPU 8 Go (~5 Go VRAM)", en: "8 GB GPU (~5 GB VRAM)" },
    hardwareRank: 30,
    datasetScope: { fr: "Suite interne · 29 cas stratifiés", en: "Internal suite · 29 stratified cases" },
    primaryScore: 93.1,
    primaryDisplay: "93,1 %",
    barPercent: 93,
    latencyMs: 832,
    latencyDisplay: "832 ms (Agent)",
    summaryNote: {
      fr: "Architecture atomisée (ASR CT2 + NLLB LoRA + Qwen Q4 + TTS ONNX) orchestrée sur 8 Go.",
      en: "Atomized pipeline (CT2 ASR + LoRA NLLB + Qwen Q4 + ONNX TTS) orchestrated on 8 GB.",
    },
  },
  {
    id: "sts-ours-qwen35",
    task: "sts_agent",
    modelName: "Pipeline STS Modulaire · Qwen3.5-9B Q4",
    status: "measured",
    access: "open",
    license: "Open (V1 R&D)",
    hardwareDisplay: { fr: "GPU 16–24 Go", en: "16–24 GB GPU" },
    hardwareRank: 50,
    datasetScope: { fr: "Suite interne · 29 cas stratifiés", en: "Internal suite · 29 stratified cases" },
    primaryScore: 89.66,
    primaryDisplay: "89,7 %",
    barPercent: 90,
    latencyMs: 2434,
    latencyDisplay: "2 434 ms (Agent)",
    summaryNote: {
      fr: "100 % sur la neutralité géographique, adapté aux GPU 16 Go+.",
      en: "100% on geographic neutrality, suited for 16 GB+ GPUs.",
    },
  },
  {
    id: "sts-frontier-realtime",
    task: "sts_agent",
    modelName: "Solutions STS Temps Réel (GPT-4o Realtime / Gemini Live)",
    status: "planned",
    access: "proprietary",
    license: "Propriétaire",
    hardwareDisplay: { fr: "API Cloud", en: "Cloud API" },
    hardwareRank: 90,
    datasetScope: { fr: "Benchmark STS multilingue bout-en-bout", en: "End-to-end multilingual STS benchmark" },
    primaryScore: null,
    primaryDisplay: "À évaluer",
    barPercent: null,
    latencyMs: null,
    latencyDisplay: "—",
    summaryNote: {
      fr: "Comparatif bout-en-bout qualité, latence et coût face aux pipelines atomisés ouverts.",
      en: "End-to-end quality, latency, and cost comparison against open atomized pipelines.",
    },
  },
];

export interface DatasetCatalogEntry {
  id: string;
  task: ObservatoryTask;
  name: string;
  /** True only for datasets published/curated directly by DeepAtomize */
  isOurs?: boolean;
  sizeSummary: LocalizedText;
  sizeRank: number;
  languages: LocalizedText;
  languageCountRank: number;
  domainAndTraits: LocalizedText;
  license: string;
}

export const DATASET_CATALOG: DatasetCatalogEntry[] = [
  // --- LLM & REASONING ---
  {
    id: "ds-mmlu-pro",
    task: "llm",
    name: "MMLU-Pro",
    sizeSummary: { fr: "12 000+ questions (10 choix)", en: "12,000+ questions (10-choice)" },
    sizeRank: 85,
    languages: { fr: "Anglais (14 disciplines)", en: "English (14 disciplines)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Raisonnement avancé (maths, physique, droit, médecine, informatique) · plus exigeant que MMLU.",
      en: "Advanced reasoning (math, physics, law, medicine, CS) · stricter than MMLU.",
    },
    license: "MIT",
  },
  {
    id: "ds-gsm8k",
    task: "llm",
    name: "GSM8K",
    sizeSummary: { fr: "8 500 problèmes (1 319 test)", en: "8,500 problems (1,319 test)" },
    sizeRank: 65,
    languages: { fr: "Anglais", en: "English" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Problèmes mathématiques en plusieurs étapes · référence standard de raisonnement arithmétique.",
      en: "Multi-step grade-school math problems · standard arithmetic reasoning benchmark.",
    },
    license: "MIT",
  },

  // --- VISION & MULTIMODAL ---
  {
    id: "ds-coco",
    task: "vision",
    name: "MS COCO",
    sizeSummary: { fr: "330 000+ images (80 catégories)", en: "330,000+ images (80 classes)" },
    sizeRank: 98,
    languages: { fr: "Visuel + légendes EN", en: "Visual + EN captions" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Détection d'objets, segmentation et légendage d'images de scènes quotidiennes.",
      en: "Object detection, segmentation, and captioning of everyday scenes.",
    },
    license: "CC-BY 4.0",
  },
  {
    id: "ds-chartqa",
    task: "vision",
    name: "ChartQA",
    sizeSummary: { fr: "20 882 graphiques · 32 719 QA", en: "20,882 charts · 32,719 QA" },
    sizeRank: 75,
    languages: { fr: "Anglais (visuel + raisonnement)", en: "English (visual + reasoning)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Lecture et raisonnement logique/numérique sur graphiques, courbes et histogrammes.",
      en: "Visual and numerical reasoning over bar charts, line plots, and pie charts.",
    },
    license: "GPL-3.0",
  },

  // --- OCR & DOCUMENTS ---
  {
    id: "ds-docvqa",
    task: "ocr",
    name: "DocVQA",
    sizeSummary: { fr: "12 000+ documents · 50 000 QA", en: "12,000+ docs · 50,000 QA" },
    sizeRank: 88,
    languages: { fr: "Anglais", en: "English" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Questions-réponses sur scans réels (lettres, tableaux, formulaires, rapports).",
      en: "Question answering over scanned letters, tables, forms, and reports.",
    },
    license: "Research",
  },
  {
    id: "ds-funsd-sroie",
    task: "ocr",
    name: "FUNSD & SROIE",
    sizeSummary: { fr: "199 formulaires · 1 000 reçus", en: "199 forms · 1,000 receipts" },
    sizeRank: 50,
    languages: { fr: "Anglais (imprimé)", en: "English (printed)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Extraction clé-valeur, mise en page de formulaires bruités et factures/reçus.",
      en: "Key-value extraction, noisy form layout parsing, and receipt/invoice OCR.",
    },
    license: "Open / Research",
  },
  {
    id: "ds-da-open-ocr",
    task: "ocr",
    name: "DeepAtomize Open-Doc-OCR Bench",
    isOurs: true,
    sizeSummary: { fr: "En préparation · 4 familles", en: "In preparation · 4 families" },
    sizeRank: 15,
    languages: { fr: "Français · Anglais · Multilingue", en: "French · English · Multilingual" },
    languageCountRank: 5,
    domainAndTraits: {
      fr: "Scans dégradés, tampons, plis, cahiers scolaires et photos smartphone anonymisées.",
      en: "Degraded scans, stamps, folds, school notebooks, and anonymized mobile photos.",
    },
    license: "CC-BY 4.0",
  },

  // --- ASR ---
  {
    id: "ds-common-voice",
    task: "asr",
    name: "Mozilla Common Voice",
    sizeSummary: { fr: "30 000+ h cumulées", en: "30,000+ total hours" },
    sizeRank: 100,
    languages: { fr: "120+ langues", en: "120+ languages" },
    languageCountRank: 120,
    domainAndTraits: {
      fr: "Parole lue participative · forte variété de micros, âges et accents.",
      en: "Crowdsourced read speech · rich diversity of mics, ages, and accents.",
    },
    license: "CC0 1.0",
  },
  {
    id: "ds-fleurs",
    task: "asr",
    name: "Google FLEURS",
    sizeSummary: { fr: "~12 h / langue (~1 200 h total)", en: "~12 h / lang (~1,200 h total)" },
    sizeRank: 80,
    languages: { fr: "102 langues (dont Lingala ln_cd)", en: "102 languages (incl. Lingala ln_cd)" },
    languageCountRank: 102,
    domainAndTraits: {
      fr: "Parole lue multi-locuteurs alignée sur FLORES · standard ASR multilingue.",
      en: "Multi-speaker read speech aligned with FLORES · standard multilingual ASR benchmark.",
    },
    license: "CC-BY 4.0",
  },
  {
    id: "ds-lingala-1hr",
    task: "asr",
    name: "Lingala 1hr & Lingala TTS Eval",
    sizeSummary: { fr: "1 h+ spontané · 63 extraits test", en: "1 h+ natural · 63 test clips" },
    sizeRank: 30,
    languages: { fr: "Lingala (ln)", en: "Lingala (ln)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Voix naturelle courte + parole synthétique propre pour diagnostiquer bruit et VAD.",
      en: "Short natural speech + clean speech to diagnose noise and VAD clipping.",
    },
    license: "Open / Research",
  },
  {
    id: "ds-fang-voice",
    task: "asr",
    name: "DeepAtomize Fang Open Voice",
    isOurs: true,
    sizeSummary: { fr: "Collecte ouverte en cours", en: "Open collection in progress" },
    sizeRank: 10,
    languages: { fr: "Fang (Afrique centrale)", en: "Fang (Central Africa)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Enregistrements consentis et transcriptions quotidiennes avec split train/test strict.",
      en: "Consented voice recordings and everyday transcripts with strict train/test splits.",
    },
    license: "CC-BY 4.0",
  },

  // --- TRANSLATION ---
  {
    id: "ds-flores-plus",
    task: "translation",
    name: "OpenLanguageData FLORES+",
    sizeSummary: { fr: "~2 009 phrases / langue", en: "~2,009 sentences / lang" },
    sizeRank: 60,
    languages: { fr: "200+ langues (incl. lin, fra, eng)", en: "200+ languages (incl. lin, fra, eng)" },
    languageCountRank: 200,
    domainAndTraits: {
      fr: "Benchmark parallèle de référence mondiale · domaines variés traduits par humains.",
      en: "Global parallel MT benchmark · diverse domains translated by human experts.",
    },
    license: "CC-BY-SA 4.0",
  },
  {
    id: "ds-djioni-rdc",
    task: "translation",
    name: "Djioni Wikipédia RDC",
    sizeSummary: { fr: "2 000+ segments alignés", en: "2,000+ aligned segments" },
    sizeRank: 45,
    languages: { fr: "Lingala ↔ Français", en: "Lingala ↔ French" },
    languageCountRank: 2,
    domainAndTraits: {
      fr: "Articles encyclopédiques modernes (histoire, géographie, institutions RDC).",
      en: "Modern encyclopedic articles (DRC history, geography, public institutions).",
    },
    license: "CC-BY-SA",
  },
  {
    id: "ds-tico-tatoeba",
    task: "translation",
    name: "TICO-19 & Tatoeba",
    sizeSummary: { fr: "1 776 paires médicales/courtes", en: "1,776 medical/short pairs" },
    sizeRank: 40,
    languages: { fr: "Multilingue (35+ langues)", en: "Multilingual (35+ languages)" },
    languageCountRank: 35,
    domainAndTraits: {
      fr: "Terminologie santé publique et phrases courtes du quotidien.",
      en: "Public health terminology and concise everyday sentences.",
    },
    license: "CC0 / CC-BY",
  },
  {
    id: "ds-congo-everyday",
    task: "translation",
    name: "Congo Everyday",
    sizeSummary: { fr: "380 phrases (309 train · 71 test)", en: "380 sentences (309 train · 71 test)" },
    sizeRank: 25,
    languages: { fr: "Lingala ↔ Français / Anglais", en: "Lingala ↔ French / English" },
    languageCountRank: 3,
    domainAndTraits: {
      fr: "Expressions naturelles de la vie quotidienne au Congo.",
      en: "Natural everyday phrasing from Congolese daily life.",
    },
    license: "Open / Research",
  },

  // --- TTS ---
  {
    id: "ds-bibletts",
    task: "tts",
    name: "BibleTTS",
    sizeSummary: { fr: "80+ h audio studio (48 kHz)", en: "80+ h studio audio (48 kHz)" },
    sizeRank: 70,
    languages: { fr: "10 langues africaines (incl. Lingala)", en: "10 African languages (incl. Lingala)" },
    languageCountRank: 10,
    domainAndTraits: {
      fr: "Audio studio haute qualité aligné au niveau phrase pour entraîner/évaluer des TTS.",
      en: "Sentence-aligned studio speech for African TTS training and benchmarking.",
    },
    license: "CC-BY-SA 4.0",
  },
  {
    id: "ds-da-tts-18",
    task: "tts",
    name: "DeepAtomize Lingala TTS Eval",
    isOurs: true,
    sizeSummary: { fr: "18 phrases de stress-test", en: "18 stress-test sentences" },
    sizeRank: 15,
    languages: { fr: "Lingala (ln)", en: "Lingala (ln)" },
    languageCountRank: 1,
    domainAndTraits: {
      fr: "Voyelles ouvertes (ɛ/ɔ), tons, grands nombres, maths, santé et démarches.",
      en: "Open vowels (ɛ/ɔ), tones, large numbers, math, health, and civic text.",
    },
    license: "CC-BY 4.0",
  },

  // --- AGENTS & STS ---
  {
    id: "ds-da-agent-29",
    task: "sts_agent",
    name: "DeepAtomize Everyday Agent Suite",
    isOurs: true,
    sizeSummary: { fr: "29 cas stratifiés (6 axes)", en: "29 stratified cases (6 axes)" },
    sizeRank: 20,
    languages: { fr: "Lingala · Anglais · Français", en: "Lingala · English · French" },
    languageCountRank: 3,
    domainAndTraits: {
      fr: "QA quotidien, calcul AST, actu Web, neutralité géographique et adaptation orale.",
      en: "Everyday QA, AST math, Web search, geo-neutrality, and spoken conciseness.",
    },
    license: "Apache 2.0",
  },
];
