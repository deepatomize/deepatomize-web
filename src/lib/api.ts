import { SITE_CONFIG } from "../config/site.config";

export const SESSION_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

export function isValidSessionId(id: string | null | undefined): id is string {
  return typeof id === "string" && SESSION_ID_RE.test(id.trim());
}

export function generateSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sess_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;
  }
  const fallback = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}${Math.random()
    .toString(36)
    .slice(2, 10)}`;
  return `sess_${fallback.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 24)}`;
}

export interface HealthResponse {
  status: string;
  ready: boolean;
  config_name: string;
  mode: string;
  pivot_lang: string;
  sovereign_open_source: boolean;
  intranet_supported: boolean;
  multi_turn_chat?: boolean;
  opt_in_contributions?: boolean;
  rate_limit_per_hour: number;
  max_audio_mb: number;
  engines: {
    asr: string;
    translator: string;
    llm: string;
    tts: string;
  };
  hardware?: {
    cuda_available: boolean;
    gpu_count: number;
    gpus: Array<{ index: number; name: string; total_vram_mb: number }>;
  };
}

export interface TranscribeResponse {
  text: string;
  language: string;
  audio_duration_s: number;
  latency_ms: number;
  ffmpeg_ms: number;
  total_ms: number;
  rtf: number;
  segments_count: number;
  backend: string;
  audio_saved: boolean;
  contribution_id: number | null;
  wav_filename?: string | null;
  wav_rel_path?: string | null;
}

export interface ToolCallItem {
  tool: string;
  input: string;
  ok: boolean;
  latency_ms: number;
  output_preview: string;
}

export interface StageTimingItem {
  stage: string;
  latency_ms: number;
  backend: string;
  rtf?: number | null;
  extra?: Record<string, unknown>;
}

export type SessionMode =
  | "lingala_voice"
  | "awaiting_lang_confirm"
  | "text_only_fr"
  | "text_only_en";

export type SessionModeOverride = "lingala_voice" | "text_only_fr" | "text_only_en";
export type ResponseLang = "ln" | "fr" | "en";
export type DetectedInputLang = "ln" | "fr" | "en" | "unknown";

export interface ConfirmationPrompt {
  target_lang: "fr" | "en" | "fr_en";
  target_mode: "text_only_fr" | "text_only_en";
  yes_label: string;
  no_label: string;
  yes_value: string;
  no_value: string;
  alt_yes_label?: string;
  alt_yes_value?: string;
}

export interface RespondRequest {
  text: string;
  intranet_only?: boolean;
  pivot_lang?: "eng_Latn" | "fra_Latn";
  session_id?: string | null;
  consent_save_chat?: boolean;
  input_source?: "text" | "voice";
  audio_contribution_id?: number | null;
  asr_latency_ms?: number | null;
  asr_backend?: string | null;
  session_mode_override?: SessionModeOverride | null;
  asr_detected_language?: string | null;
}

export interface RespondResponse {
  session_id: string | null;
  turn_index: number;
  history_turns_used: number;
  persisted: boolean;
  mode: string;
  pivot_lang: string;
  intranet_only: boolean;
  input_text: string;
  ttt_fwd_text: string;
  qa_route: string;
  react_steps: number;
  tool_calls: ToolCallItem[];
  display_answer_pivot: string;
  display_answer_ln: string;
  speech_answer_pivot: string;
  final_ln_text: string;
  suggested_follow_up_pivot?: string;
  suggested_follow_up_ln?: string;
  source_leaks: string[];
  stages: StageTimingItem[];
  total_latency_ms: number;
  session_mode?: SessionMode;
  response_lang?: ResponseLang;
  tts_enabled?: boolean;
  voice_input_enabled?: boolean;
  detected_input_lang?: DetectedInputLang;
  confirmation_prompt?: ConfirmationPrompt | null;
}

export interface SessionTurn {
  turn_index: number;
  created_at: string;
  intranet_only: boolean;
  pivot_lang: string;
  input_source?: "text" | "voice";
  audio_contribution_id?: number | null;
  input_audio_filename?: string | null;
  input_audio_path?: string | null;
  mode?: string;
  config_name?: string;
  engines?: Record<string, string>;
  history_turns_used?: number;
  react_steps?: number;
  asr_latency_ms?: number;
  input_ln: string;
  ttt_fwd_pivot: string;
  qa_route: string;
  tool_calls: ToolCallItem[];
  display_answer_pivot: string;
  display_answer_ln: string;
  speech_answer_pivot: string;
  final_ln_text: string;
  audio_filename: string | null;
  audio_url: string | null;
  tts_audio_path?: string | null;
  tts_latency_ms?: number;
  tts_duration_s?: number;
  tts_rtf?: number;
  tts_chunks_count?: number;
  tts_backend?: string;
  stages?: StageTimingItem[];
  source_leaks: string[];
  total_latency_ms: number;
}

export interface SessionResponse {
  session_id: string;
  created_at: string;
  updated_at: string;
  pivot_lang: string;
  intranet_only: boolean;
  persisted: boolean;
  session_mode?: SessionMode;
  tts_enabled?: boolean;
  voice_input_enabled?: boolean;
  confirmation_prompt?: ConfirmationPrompt | null;
  turns: SessionTurn[];
}

export interface DeleteSessionResponse {
  session_id: string;
  deleted: boolean;
}

export interface SynthesizeResponse {
  audio_url: string | null;
  filename?: string | null;
  audio_rel_path?: string | null;
  sample_rate: number;
  audio_duration_s: number;
  latency_ms: number;
  rtf: number;
  chunks_count: number;
  backend: string;
}

export interface SubmissionPayload {
  kind:
    | "hub_dataset"
    | "hub_model"
    | "hub_project"
    | "course_request"
    | "pilot_solution"
    | "fang_community"
    | "collaboration";
  name: string;
  email: string;
  organization: string;
  language: string;
  sector: string;
  resource_url: string;
  license: string;
  message: string;
  consent: boolean;
  website_hp?: string;
}

export interface FeedbackPayload {
  rating: "comprehensible" | "approximate" | "error";
  input_text: string;
  output_ln: string;
  qa_route: string;
  comment?: string;
  session_id?: string | null;
  turn_index?: number | null;
  audio_filename?: string | null;
}

export function resolveProjectUrl(baseUrl: string, path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${baseUrl.replace(/\/$/, "")}${path}`;
}

export function resolveApiUrl(path: string, overrideBase?: string): string {
  return resolveProjectUrl(overrideBase ?? SITE_CONFIG.lingalaApiUrl, path);
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) msg = String(data.detail);
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(timeoutMs = 3500, apiBase?: string): Promise<HealthResponse> {
  const effectiveBase = (apiBase ?? SITE_CONFIG.lingalaApiUrl).replace(/\/$/, "");
  if (!effectiveBase) {
    throw new Error("No project API URL configured");
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(resolveApiUrl("/api/health", effectiveBase), { signal: ctrl.signal });
    return await parseJsonOrThrow<HealthResponse>(res);
  } finally {
    clearTimeout(timer);
  }
}

export interface TranscribeOptions {
  filename?: string;
  consentSaveAudio?: boolean;
  sessionId?: string | null;
  apiBase?: string;
}

const RETRYABLE_COLD_START_STATUSES = new Set([500, 502, 503, 504]);

async function fetchWithColdStartRetry(
  url: string,
  makeInit: () => RequestInit,
  retries = 1,
  delayMs = 2500
): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, makeInit());
      if (RETRYABLE_COLD_START_STATUSES.has(res.status) && attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Cold-start network error");
}

export async function transcribeAudio(
  blob: Blob,
  options: TranscribeOptions = {}
): Promise<TranscribeResponse> {
  const res = await fetchWithColdStartRetry(resolveApiUrl("/api/transcribe", options.apiBase), () => {
    const fd = new FormData();
    fd.append("file", blob, options.filename ?? "recording.webm");
    fd.append("consent_save_audio", options.consentSaveAudio ? "true" : "false");
    if (options.sessionId && isValidSessionId(options.sessionId)) {
      fd.append("session_id", options.sessionId);
    }
    return { method: "POST", body: fd };
  });
  return parseJsonOrThrow<TranscribeResponse>(res);
}

export interface RespondOptions {
  intranetOnly?: boolean;
  pivotLang?: "eng_Latn" | "fra_Latn";
  sessionId?: string | null;
  consentSaveChat?: boolean;
  inputSource?: "text" | "voice";
  audioContributionId?: number | null;
  asrLatencyMs?: number | null;
  asrBackend?: string | null;
  sessionModeOverride?: SessionModeOverride | null;
  asrDetectedLanguage?: string | null;
  apiBase?: string;
}

export async function respondText(
  text: string,
  options: RespondOptions = {}
): Promise<RespondResponse> {
  const intranetOnly = Boolean(options.intranetOnly);
  const consentSaveChat = intranetOnly ? false : Boolean(options.consentSaveChat);
  const body: Record<string, unknown> = {
    text,
    intranet_only: intranetOnly,
    pivot_lang: options.pivotLang ?? "eng_Latn",
    consent_save_chat: consentSaveChat,
    input_source: options.inputSource ?? "text",
  };
  if (options.sessionId && isValidSessionId(options.sessionId)) {
    body.session_id = options.sessionId;
  }
  if (typeof options.audioContributionId === "number" && options.audioContributionId >= 1) {
    body.audio_contribution_id = options.audioContributionId;
  }
  if (typeof options.asrLatencyMs === "number" && options.asrLatencyMs >= 0) {
    body.asr_latency_ms = options.asrLatencyMs;
  }
  if (options.asrBackend) {
    body.asr_backend = options.asrBackend;
  }
  if (
    options.sessionModeOverride === "lingala_voice" ||
    options.sessionModeOverride === "text_only_fr" ||
    options.sessionModeOverride === "text_only_en"
  ) {
    body.session_mode_override = options.sessionModeOverride;
  }
  if (typeof options.asrDetectedLanguage === "string" && options.asrDetectedLanguage.trim()) {
    body.asr_detected_language = options.asrDetectedLanguage.trim();
  }
  const serialized = JSON.stringify(body);
  const res = await fetchWithColdStartRetry(resolveApiUrl("/api/respond", options.apiBase), () => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: serialized,
  }));
  return parseJsonOrThrow<RespondResponse>(res);
}

export interface SynthesizeOptions {
  sessionId?: string | null;
  turnIndex?: number | null;
  apiBase?: string;
}

export async function synthesizeText(
  text: string,
  options: SynthesizeOptions = {}
): Promise<SynthesizeResponse> {
  const body: Record<string, unknown> = { text };
  if (options.sessionId && isValidSessionId(options.sessionId)) {
    body.session_id = options.sessionId;
  }
  if (typeof options.turnIndex === "number" && options.turnIndex >= 1) {
    body.turn_index = options.turnIndex;
  }
  const res = await fetch(resolveApiUrl("/api/synthesize", options.apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJsonOrThrow<SynthesizeResponse>(res);
}

export async function fetchSession(
  sessionId: string,
  apiBase?: string,
  timeoutMs = 4000
): Promise<SessionResponse | null> {
  if (!isValidSessionId(sessionId)) return null;
  const effectiveBase = (apiBase ?? SITE_CONFIG.lingalaApiUrl).replace(/\/$/, "");
  if (!effectiveBase) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(
      resolveApiUrl(`/api/sessions/${encodeURIComponent(sessionId)}`, effectiveBase),
      { signal: ctrl.signal }
    );
    if (res.status === 404) return null;
    return await parseJsonOrThrow<SessionResponse>(res);
  } finally {
    clearTimeout(timer);
  }
}

export async function deleteSession(
  sessionId: string,
  apiBase?: string
): Promise<DeleteSessionResponse | null> {
  if (!isValidSessionId(sessionId)) return null;
  const effectiveBase = (apiBase ?? SITE_CONFIG.lingalaApiUrl).replace(/\/$/, "");
  if (!effectiveBase) return null;
  const res = await fetch(
    resolveApiUrl(`/api/sessions/${encodeURIComponent(sessionId)}`, effectiveBase),
    { method: "DELETE" }
  );
  if (res.status === 404) {
    return { session_id: sessionId, deleted: false };
  }
  return parseJsonOrThrow<DeleteSessionResponse>(res);
}

export async function submitRequest(payload: SubmissionPayload): Promise<{ id?: number; status: string; channel: string }> {
  // Piège anti-spam silencieux (honeypot) : si rempli par un bot, ne rien envoyer.
  if (payload.website_hp && payload.website_hp.trim().length > 0) {
    return { status: "accepted", channel: "honeypot" };
  }

  const sendViaFormspree = async () => {
    const { website_hp: _hp, ...cleanPayload } = payload;
    const fsRes = await fetch(SITE_CONFIG.formspreeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...cleanPayload,
        _subject: `[DeepAtomize] ${cleanPayload.kind} — ${cleanPayload.name}`,
        _replyto: cleanPayload.email,
      }),
    });
    if (!fsRes.ok) {
      throw new Error(`Formspree HTTP ${fsRes.status}`);
    }
    return { status: "sent_via_formspree", channel: "formspree" };
  };

  const sendViaApi = async (baseUrl: string) => {
    const res = await fetch(resolveProjectUrl(baseUrl, "/api/submissions"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonOrThrow<{ id: number; status: string }>(res);
    return { ...data, channel: "api" };
  };

  // 1. Endpoint formulaires explicitement dédié (ex. Worker / API CPU)
  if (SITE_CONFIG.formsApiUrl) {
    try {
      return await sendViaApi(SITE_CONFIG.formsApiUrl);
    } catch (err) {
      if (SITE_CONFIG.formspreeUrl) {
        return sendViaFormspree();
      }
      throw err;
    }
  }

  // 2. Formspree en priorité quand configuré (notification email immédiate + zéro réveil du GPU)
  if (SITE_CONFIG.formspreeUrl) {
    try {
      return await sendViaFormspree();
    } catch (err) {
      if (SITE_CONFIG.lingalaApiUrl) {
        return sendViaApi(SITE_CONFIG.lingalaApiUrl);
      }
      throw err;
    }
  }

  // 3. Repli sur le backend principal (dev local ou déploiement sans Formspree)
  if (SITE_CONFIG.lingalaApiUrl) {
    return sendViaApi(SITE_CONFIG.lingalaApiUrl);
  }

  throw new Error("Aucun canal de soumission configuré (VITE_FORMSPREE_URL ou VITE_FORMS_API_URL).");
}

export async function sendFeedback(payload: FeedbackPayload, apiBase?: string): Promise<{ id: number; status: string }> {
  const res = await fetch(resolveApiUrl("/api/feedback", apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ id: number; status: string }>(res);
}
