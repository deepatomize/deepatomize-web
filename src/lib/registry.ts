import { SITE_CONFIG } from "../config/site.config";
import type { LocalizedText } from "../i18n/translations";

export interface RegistryProject {
  id: string;
  sprint: string;
  category: "voice" | "ocr" | "rag" | "vision" | "data";
  status: "live" | "upcoming" | "beta";
  version: string;
  modalities: string[];
  repoUrl: string;
  apiUrl: string;
  manifestEndpoint: string;
  demoRoute: "demo" | "publications" | "submit";
  title: LocalizedText;
  summary: LocalizedText;
  metrics: Record<string, string | number>;
}

export interface LiveProjectManifest {
  id: string;
  version: string;
  git_commit?: string;
  ready?: boolean;
  config_name?: string;
  engines?: Record<string, string>;
  metrics?: Record<string, string | number>;
}

export interface PluggedProjectState {
  project: RegistryProject;
  resolvedApiUrl: string;
  online: boolean;
  liveManifest: LiveProjectManifest | null;
}

interface RegistryFile {
  schema_version: string;
  updated_at: string;
  projects: RegistryProject[];
}

const FALLBACK_PROJECTS: RegistryProject[] = [
  {
    id: "lingala-sts-pipeline",
    sprint: "Sprint 1",
    category: "voice",
    status: "live",
    version: "1.3.0",
    modalities: ["voice", "text"],
    repoUrl: "https://github.com/deepatomize/lingala-speech-to-speech",
    apiUrl: SITE_CONFIG.lingalaApiUrl,
    manifestEndpoint: "/api/manifest",
    demoRoute: "demo",
    title: {
      fr: "Assistant Vocal Multi-tour en Lingala (prochaine langue : Fang)",
      en: "Multi-Turn Lingala Voice Assistant (Next Language: Fang)",
    },
    summary: {
      fr: "Projet IA autonome branché par API : ASR faster-whisper CT2 + NLLB fine-tuné LoRA v1 + Agent Qwen multi-tour + TTS local.",
      en: "Standalone AI project plugged in via API: faster-whisper CT2 ASR + LoRA v1 fine-tuned NLLB + multi-turn Qwen Agent + local TTS.",
    },
    metrics: {
      asr_wer_fleurs_tts: "6.3–11.8%",
      ttt_lora_flores_congo: "+4.53 chrF++",
      agent_29cases: "93.1%",
    },
  },
  {
    id: "local-doc-ocr",
    sprint: "Sprint 2",
    category: "ocr",
    status: "upcoming",
    version: "0.1.0-alpha",
    modalities: ["image", "document", "text"],
    repoUrl: "https://github.com/deepatomize",
    apiUrl: SITE_CONFIG.ocrApiUrl,
    manifestEndpoint: "/api/manifest",
    demoRoute: "publications",
    title: {
      fr: "OCR Local & Numérisation Documentaire",
      en: "Local OCR & Document Digitization",
    },
    summary: {
      fr: "Pipeline open-source et privé pour numériser archives, factures, dossiers scolaires, médicaux et administratifs.",
      en: "Private open-source pipeline to digitize archives, invoices, school, medical, and civic files.",
    },
    metrics: { target_metrics: "CER · WER · Table F1", runtime: "ONNX CPU / Local GPU" },
  },
];

function overrideApiUrl(project: RegistryProject): string {
  if (project.id === "lingala-sts-pipeline" && SITE_CONFIG.lingalaApiUrl) {
    return SITE_CONFIG.lingalaApiUrl;
  }
  if (project.id === "local-doc-ocr" && SITE_CONFIG.ocrApiUrl) {
    return SITE_CONFIG.ocrApiUrl;
  }
  return (project.apiUrl || "").replace(/\/$/, "");
}

export async function fetchProjectsRegistry(): Promise<RegistryProject[]> {
  try {
    const res = await fetch(SITE_CONFIG.projectsRegistryUrl, { cache: "no-store" });
    if (!res.ok) return FALLBACK_PROJECTS;
    const data = (await res.json()) as RegistryFile;
    if (!Array.isArray(data.projects) || data.projects.length === 0) return FALLBACK_PROJECTS;
    return data.projects;
  } catch {
    return FALLBACK_PROJECTS;
  }
}

export async function probeProjectManifest(
  apiUrl: string,
  manifestEndpoint = "/api/manifest",
  timeoutMs = 2500
): Promise<LiveProjectManifest | null> {
  const cleanUrl = apiUrl.replace(/\/$/, "");
  if (!cleanUrl) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${cleanUrl}${manifestEndpoint}`, { signal: ctrl.signal });
    if (!res.ok) return null;
    return (await res.json()) as LiveProjectManifest;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadPluggedProjects(): Promise<PluggedProjectState[]> {
  const projects = await fetchProjectsRegistry();
  return Promise.all(
    projects.map(async (project) => {
      const resolvedApiUrl = overrideApiUrl(project);
      const liveManifest = await probeProjectManifest(resolvedApiUrl, project.manifestEndpoint);
      return {
        project,
        resolvedApiUrl,
        online: Boolean(liveManifest),
        liveManifest,
      };
    })
  );
}
