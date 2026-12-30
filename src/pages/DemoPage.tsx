import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Download,
  Info,
  Languages,
  Loader2,
  MessageSquarePlus,
  Mic,
  MicOff,
  Pause,
  Pencil,
  Play,
  Plug,
  RefreshCw,
  RotateCcw,
  Send,
  Settings2,
  Shield,
  Sparkles,
  Square,
  Trash2,
  User,
  Volume2,
  Wrench,
} from "lucide-react";
import { AssistantAvatar } from "../components/AssistantAvatar";
import { SITE_CONFIG } from "../config/site.config";
import { DEMO_PRESETS, type DemoPreset } from "../content/demoPresets";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";
import {
  deleteSession,
  fetchHealth,
  fetchSession,
  generateSessionId,
  isValidSessionId,
  resolveApiUrl,
  respondText,
  sendFeedback,
  synthesizeText,
  transcribeAudio,
  type ConfirmationPrompt,
  type HealthResponse,
  type ResponseLang,
  type SessionMode,
  type SessionModeOverride,
  type SessionTurn,
  type StageTimingItem,
  type ToolCallItem,
} from "../lib/api";
import { fetchProjectsRegistry, probeProjectManifest, type LiveProjectManifest } from "../lib/registry";

const SS_SESSION_KEY = "da_lingala_chat_session_id";
const LS_SESSION_KEY = "da_lingala_persisted_session_id";
const MAX_RECORD_SECONDS = 15;

type FeedbackRating = "comprehensible" | "approximate" | "error";
type ActiveStage = "asr" | "agent" | "tts" | null;

interface UserChatMessage {
  id: string;
  role: "user";
  text: string;
  createdAt: string;
  fromVoice?: boolean;
  asrMs?: number;
  audioSaved?: boolean;
  contributionId?: number | null;
}

interface AssistantChatMessage {
  id: string;
  role: "assistant";
  createdAt: string;
  pendingStage?: ActiveStage;
  startedFromVoice?: boolean;
  textOnlyMode?: boolean;
  error?: string | null;
  mainTextLn: string;
  finalLnText: string;
  inputTextLn: string;
  tttFwdText: string;
  displayAnswerPivot: string;
  qaRoute: string;
  toolCalls: ToolCallItem[];
  toolSummary?: string;
  stages: StageTimingItem[];
  totalLatencyMs: number;
  asrLatencyMs?: number;
  ttsLatencyMs?: number;
  turnIndex?: number;
  historyTurnsUsed?: number;
  persisted?: boolean;
  intranetOnly?: boolean;
  pivotLang?: string;
  responseLang?: ResponseLang;
  ttsEnabled?: boolean;
  confirmationPrompt?: ConfirmationPrompt | null;
  suggestedFollowUpLn?: string;
  suggestedFollowUpPivot?: string;
  audioUrl: string | null;
  audioDownloadName?: string;
  isPresetSample?: boolean;
  feedbackSent?: FeedbackRating | null;
  feedbackSending?: boolean;
}

type ChatMessage = UserChatMessage | AssistantChatMessage;

function makeMessageId(prefix: "u" | "a"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function readInitialSessionState(): { sessionId: string; hadPersisted: boolean } {
  if (typeof window === "undefined") {
    return { sessionId: generateSessionId(), hadPersisted: false };
  }
  try {
    const persisted = window.localStorage.getItem(LS_SESSION_KEY);
    if (isValidSessionId(persisted)) {
      window.sessionStorage.setItem(SS_SESSION_KEY, persisted);
      return { sessionId: persisted, hadPersisted: true };
    }
    const ephemeral = window.sessionStorage.getItem(SS_SESSION_KEY);
    if (isValidSessionId(ephemeral)) {
      return { sessionId: ephemeral, hadPersisted: false };
    }
  } catch {
    // storage unavailable
  }
  const fresh = generateSessionId();
  try {
    window.sessionStorage.setItem(SS_SESSION_KEY, fresh);
  } catch {
    // ignore
  }
  return { sessionId: fresh, hadPersisted: false };
}

function normalizeSessionMode(mode: unknown): SessionMode {
  if (
    mode === "lingala_voice" ||
    mode === "awaiting_lang_confirm" ||
    mode === "text_only_fr" ||
    mode === "text_only_en"
  ) {
    return mode;
  }
  return "lingala_voice";
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function persistSessionStorage(sessionId: string, persistToLocal: boolean, privateMode = false): void {
  if (typeof window === "undefined") return;
  try {
    if (privateMode) {
      window.localStorage.removeItem(LS_SESSION_KEY);
      return;
    }
    window.sessionStorage.setItem(SS_SESSION_KEY, sessionId);
    if (persistToLocal) {
      window.localStorage.setItem(LS_SESSION_KEY, sessionId);
    } else {
      window.localStorage.removeItem(LS_SESSION_KEY);
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

function friendlyRouteLabel(route: string, locale: "fr" | "en"): string {
  switch (route) {
    case "fast_calc":
    case "react_calc":
      return locale === "fr" ? "Calcul local" : "Local calculator";
    case "react_web":
    case "fast_qa_web_fallback":
      return locale === "fr" ? "Recherche Web" : "Web search";
    case "fast_time":
      return locale === "fr" ? "Date & Heure" : "Date & Time";
    case "lang_confirm_prompt":
      return locale === "fr" ? "Confirmation de langue" : "Language confirmation";
    case "lang_switch_confirmed":
      return locale === "fr" ? "Mode texte activé" : "Text-only mode enabled";
    case "lang_switch_cancelled":
    case "lang_switch_declined":
      return locale === "fr" ? "Maintien vocal Lingala" : "Staying in Lingala voice";
    case "lang_switch_lingala":
    case "return_to_lingala":
      return locale === "fr" ? "Retour vocal Lingala" : "Back to Lingala voice";
    case "direct_text_fr":
      return locale === "fr" ? "Réponse écrite · Français" : "Text answer · French";
    case "direct_text_en":
      return locale === "fr" ? "Réponse écrite · Anglais" : "Text answer · English";
    default:
      return locale === "fr" ? "Réponse directe" : "Direct answer";
  }
}

function friendlyStageLabel(stage: string, locale: "fr" | "en"): string {
  switch (stage) {
    case "asr":
      return locale === "fr" ? "Transcription" : "Transcription";
    case "ttt_fwd":
      return locale === "fr" ? "Traduction (Lingala → pivot)" : "Translation (Lingala → pivot)";
    case "qa_llm":
      return locale === "fr" ? "Réponse (agent)" : "Agent reasoning";
    case "qa_tools":
      return locale === "fr" ? "Outils externes / locaux" : "Local / Web tools";
    case "speech_reformat":
      return locale === "fr" ? "Adaptation orale" : "Spoken formatting";
    case "ttt_bwd":
      return locale === "fr" ? "Traduction orale (pivot → Lingala)" : "Spoken translation (pivot → Lingala)";
    case "ttt_bwd_display":
      return locale === "fr" ? "Traduction complète (pivot → Lingala)" : "Full translation (pivot → Lingala)";
    case "tts":
      return locale === "fr" ? "Génération audio" : "Audio generation";
    default:
      return stage;
  }
}

function formatDurationMs(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.min(MAX_RECORD_SECONDS, seconds));
  return `0:${s.toString().padStart(2, "0")}`;
}

function inferConfirmationPromptFromTurn(turn: SessionTurn): ConfirmationPrompt {
  const sample = `${turn.display_answer_ln || ""} ${turn.display_answer_pivot || ""}`.toLowerCase();
  const hasFr =
    sample.includes("en français") ||
    sample.includes("français") ||
    sample.includes("souhaitez-vous") ||
    sample.includes("répondez **oui**");
  const hasEn =
    sample.includes("in english") ||
    sample.includes("english text") ||
    sample.includes("text-only") ||
    sample.includes("would you like");
  if (hasFr && hasEn) {
    return {
      target_lang: "fr_en",
      target_mode: "text_only_fr",
      yes_label: "Continuer en français (écrit)",
      alt_yes_label: "Continue in English (text)",
      no_label: "Rester en vocal Lingala",
      yes_value: "Français",
      alt_yes_value: "English",
      no_value: "Non",
    };
  }
  if (hasFr) {
    return {
      target_lang: "fr",
      target_mode: "text_only_fr",
      yes_label: "Continuer en français (écrit)",
      no_label: "Rester en vocal Lingala",
      yes_value: "Oui",
      no_value: "Non",
    };
  }
  return {
    target_lang: "en",
    target_mode: "text_only_en",
    yes_label: "Continue in English (text)",
    no_label: "Stay in Lingala voice",
    yes_value: "Yes",
    no_value: "No",
  };
}

function sessionTurnsToMessages(
  turns: SessionTurn[],
  apiBase: string,
  persisted: boolean,
  restoredMode: SessionMode = "lingala_voice",
  sessionConfirmationPrompt: ConfirmationPrompt | null = null
): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (let idx = 0; idx < turns.length; idx += 1) {
    const turn = turns[idx];
    const ts = turn.created_at || new Date().toISOString();
    out.push({
      id: `hist_u_${turn.turn_index}`,
      role: "user",
      text: turn.input_ln,
      createdAt: ts,
      fromVoice: turn.input_source === "voice",
      asrMs: turn.asr_latency_ms && turn.asr_latency_ms > 0 ? turn.asr_latency_ms : undefined,
      audioSaved: Boolean(turn.audio_contribution_id || turn.input_audio_filename),
      contributionId: turn.audio_contribution_id ?? null,
    });
    const resolvedAudio = turn.audio_url ? resolveApiUrl(turn.audio_url, apiBase) : null;
    const isLastTurn = idx === turns.length - 1;
    const isAwaitingConfirm = isLastTurn && restoredMode === "awaiting_lang_confirm";
    const isTextOnlyTurn =
      turn.qa_route === "direct_text_fr" ||
      turn.qa_route === "direct_text_en" ||
      turn.qa_route === "lang_switch_confirmed" ||
      turn.qa_route === "lang_confirm_prompt";
    out.push({
      id: `hist_a_${turn.turn_index}`,
      role: "assistant",
      createdAt: ts,
      pendingStage: null,
      textOnlyMode: isTextOnlyTurn,
      mainTextLn: turn.display_answer_ln || turn.final_ln_text || "",
      finalLnText: turn.final_ln_text || "",
      inputTextLn: turn.input_ln,
      tttFwdText: turn.ttt_fwd_pivot || "",
      displayAnswerPivot: turn.display_answer_pivot || "",
      qaRoute: turn.qa_route || "fast_qa",
      toolCalls: Array.isArray(turn.tool_calls) ? turn.tool_calls : [],
      stages: Array.isArray(turn.stages) ? turn.stages : [],
      totalLatencyMs: Number(turn.total_latency_ms || 0),
      asrLatencyMs: turn.asr_latency_ms && turn.asr_latency_ms > 0 ? turn.asr_latency_ms : undefined,
      ttsLatencyMs: turn.tts_latency_ms && turn.tts_latency_ms > 0 ? turn.tts_latency_ms : undefined,
      turnIndex: turn.turn_index,
      historyTurnsUsed: typeof turn.history_turns_used === "number" ? turn.history_turns_used : undefined,
      persisted,
      intranetOnly: Boolean(turn.intranet_only),
      pivotLang: turn.pivot_lang,
      ttsEnabled: isTextOnlyTurn ? false : Boolean((turn.final_ln_text || "").trim() || resolvedAudio),
      confirmationPrompt: isAwaitingConfirm
        ? sessionConfirmationPrompt ?? inferConfirmationPromptFromTurn(turn)
        : null,
      audioUrl: resolvedAudio,
      audioDownloadName: turn.audio_filename || `reponse_lingala_t${turn.turn_index}.wav`,
    });
  }
  return out;
}

const ChatAudioPlayer: React.FC<{
  src: string;
  isPresetSample?: boolean;
  locale: "fr" | "en";
  onRegenerate?: () => void;
  regenerating?: boolean;
}> = ({ src, isPresetSample, locale, onRegenerate, regenerating }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setLoadFailed(false);
    setIsPlaying(false);
    setHasEnded(false);
  }, [src]);

  if (loadFailed) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-line bg-canvas px-3 py-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-muted" />
          <span>
            {locale === "fr"
              ? "Audio expiré (session précédente)."
              : "Audio expired (previous session)."}
          </span>
        </span>
        {onRegenerate && (
          <button
            type="button"
            disabled={regenerating}
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/45 bg-surface px-3 py-1 font-semibold text-forest transition-colors hover:bg-forest/10 disabled:opacity-50"
          >
            {regenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>{locale === "fr" ? "Régénérer l'audio" : "Regenerate audio"}</span>
          </button>
        )}
      </div>
    );
  }

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      if (el.ended || hasEnded) {
        el.currentTime = 0;
        setHasEnded(false);
      }
      void el.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      el.pause();
    }
  };

  const replay = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setHasEnded(false);
    void el.play().catch(() => {
      setIsPlaying(false);
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-canvas px-3 py-2 sm:flex-nowrap">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            isPlaying
              ? locale === "fr"
                ? "Mettre en pause"
                : "Pause audio"
              : locale === "fr"
              ? "Écouter la réponse"
              : "Play audio"
          }
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-white shadow-sm transition-transform hover:scale-105"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={replay}
          title={locale === "fr" ? "Réécouter depuis le début" : "Replay from start"}
          aria-label={locale === "fr" ? "Réécouter" : "Replay"}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-forest hover:text-forest"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <audio
          ref={audioRef}
          controls
          preload="metadata"
          src={src}
          onPlay={() => {
            setIsPlaying(true);
            setHasEnded(false);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setHasEnded(true);
          }}
          onError={() => {
            setIsPlaying(false);
            setLoadFailed(true);
          }}
          className="h-8 w-full min-w-0 basis-full sm:w-auto sm:min-w-[160px] sm:basis-auto sm:flex-1"
        />
      </div>

      {isPresetSample && (
        <div className="flex items-center gap-1.5 pl-1 text-[11px] text-muted">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-tealbrand" />
          <span>
            {locale === "fr"
              ? "Audio pré-généré par notre modèle vocal open-source (mode exemples)."
              : "Pre-generated audio from our open-source voice model (example mode)."}
          </span>
        </div>
      )}
    </div>
  );
};

const PipelineProgressStepper: React.FC<{
  activeStage: ActiveStage;
  startedFromVoice?: boolean;
  textOnlyMode?: boolean;
  locale: "fr" | "en";
}> = ({ activeStage, startedFromVoice, textOnlyMode, locale }) => {
  const { t } = useI18n();
  if (!activeStage) return null;

  if (textOnlyMode) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/50 bg-forest/10 px-2.5 py-1 font-medium text-forest">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>{t(UI_TEXT.demo.stageAgent)}</span>
        </span>
      </div>
    );
  }

  const order: Array<"asr" | "agent" | "tts"> = ["asr", "agent", "tts"];
  const activeIdx = order.indexOf(activeStage);

  const steps: Array<{ id: "asr" | "agent" | "tts"; label: string }> = [
    { id: "asr", label: t(UI_TEXT.demo.stageAsr) },
    { id: "agent", label: t(UI_TEXT.demo.stageAgent) },
    { id: "tts", label: t(UI_TEXT.demo.stageTts) },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {steps.map((step, idx) => {
        const isSkippedTextAsr = step.id === "asr" && !startedFromVoice;
        const isDone = idx < activeIdx || isSkippedTextAsr;
        const isCurrent = idx === activeIdx && !isSkippedTextAsr;

        return (
          <React.Fragment key={step.id}>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
                isCurrent
                  ? "border-forest/50 bg-forest/10 text-forest"
                  : isDone
                  ? "border-tealbrand/35 bg-tealbrand/10 text-tealbrand"
                  : "border-line bg-canvas text-muted opacity-75"
              }`}
            >
              {isCurrent ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isDone ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-muted/40" />
              )}
              <span>
                {isSkippedTextAsr
                  ? locale === "fr"
                    ? "Texte direct"
                    : "Direct text"
                  : step.label}
              </span>
            </span>
            {idx < steps.length - 1 && <span className="text-muted/60">→</span>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const DemoPage: React.FC = () => {
  const { locale, t } = useI18n();

  const initialSessionRef = useRef<{ sessionId: string; hadPersisted: boolean } | null>(null);
  if (initialSessionRef.current === null) {
    initialSessionRef.current = readInitialSessionState();
  }

  const [sessionId, setSessionId] = useState<string>(initialSessionRef.current.sessionId);
  const sessionIdRef = useRef<string>(sessionId);
  sessionIdRef.current = sessionId;
  const [sessionMode, setSessionMode] = useState<SessionMode>("lingala_voice");
  const sessionModeRef = useRef<SessionMode>("lingala_voice");
  const [voiceInputEnabled, setVoiceInputEnabled] = useState<boolean>(true);
  const voiceInputEnabledRef = useRef<boolean>(true);
  const isTextOnlyMode = sessionMode === "text_only_fr" || sessionMode === "text_only_en";

  const updateSessionMode = (next: SessionMode) => {
    sessionModeRef.current = next;
    setSessionMode(next);
  };

  const updateVoiceInputEnabled = (next: boolean) => {
    voiceInputEnabledRef.current = next;
    setVoiceInputEnabled(next);
  };

  const [projectApiUrl, setProjectApiUrl] = useState<string>(SITE_CONFIG.lingalaApiUrl);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [manifest, setManifest] = useState<LiveProjectManifest | null>(null);
  const [backendLive, setBackendLive] = useState<boolean>(false);
  const [checkingHealth, setCheckingHealth] = useState<boolean>(true);
  const [restoringSession, setRestoringSession] = useState<boolean>(false);

  // Pivot language (controlled inside collapsible "Options avancées & serveur")
  const [pivotLang, setPivotLang] = useState<"eng_Latn" | "fra_Latn">("eng_Latn");

  // Two clear sharing preferences:
  // - Anonymized text exchanges: ON by default (prominently highlighted, 1-click opt-out)
  // - Raw voice audio: OFF by default (explicit opt-in + zero-cloning guarantee)
  const [consentSaveAudio, setConsentSaveAudio] = useState<boolean>(false);
  const [consentSaveChat, setConsentSaveChat] = useState<boolean>(true);
  const [showConsentDetails, setShowConsentDetails] = useState<boolean>(false);

  // Collapsible quick scenario ideas once a conversation has started
  const [showQuickIdeas, setShowQuickIdeas] = useState<boolean>(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const busyRef = useRef<boolean>(false);
  const [regeneratingAudioId, setRegeneratingAudioId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Voice recording state + live timer + synchronous concurrency guards
  const [recording, setRecording] = useState<boolean>(false);
  const recordingRef = useRef<boolean>(false);
  const stoppingRef = useRef<boolean>(false);
  const startingRecRef = useRef<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordTickRef = useRef<number | null>(null);
  const discardNextRecordingRef = useRef<boolean>(false);

  const updateBusy = (next: boolean) => {
    busyRef.current = next;
    setBusy(next);
  };

  const updateRecording = (next: boolean) => {
    recordingRef.current = next;
    setRecording(next);
  };

  // Refs for smooth auto-scroll & safe concurrency
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;
  const conversationVersionRef = useRef<number>(0);

  // Smooth auto-scroll on new messages (keep top visible when empty)
  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    if (messages.length === 0) {
      container.scrollTop = 0;
      return;
    }
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const clearRecordTimers = () => {
    if (recordTimerRef.current !== null) {
      window.clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recordTickRef.current !== null) {
      window.clearInterval(recordTickRef.current);
      recordTickRef.current = null;
    }
    setRecordSeconds(0);
  };

  // Cleanup recorder on unmount
  useEffect(() => {
    return () => {
      clearRecordTimers();
      if (mediaRecRef.current && mediaRecRef.current.state === "recording") {
        discardNextRecordingRef.current = true;
        mediaRecRef.current.stop();
      }
    };
  }, []);

  const checkBackend = async (
    urlToCheck = projectApiUrl,
    options?: { restoreSessionId?: string; hadPersisted?: boolean }
  ) => {
    const targetUrl = (urlToCheck || "").trim().replace(/\/$/, "");
    if (!targetUrl) {
      setHealth(null);
      setManifest(null);
      setBackendLive(false);
      setCheckingHealth(false);
      return;
    }
    setCheckingHealth(true);
    try {
      // 45s timeout so scale-to-zero GPU backends (Cloud Run L4) have time to wake up cleanly
      const [h, m] = await Promise.all([
        fetchHealth(45000, targetUrl),
        probeProjectManifest(targetUrl, "/api/manifest", 45000),
      ]);
      const isLive = Boolean(h.ready || h.status === "ok");
      setHealth(h);
      setManifest(m);
      setBackendLive(isLive);

      if (isLive && options?.restoreSessionId && messagesRef.current.length === 0) {
        setRestoringSession(true);
        try {
          const sess = await fetchSession(options.restoreSessionId, targetUrl);
          if (sess && sess.turns.length > 0 && messagesRef.current.length === 0) {
            const restoredMode = normalizeSessionMode(sess.session_mode);
            const hydrated = sessionTurnsToMessages(
              sess.turns,
              targetUrl,
              sess.persisted,
              restoredMode,
              sess.confirmation_prompt ?? null
            );
            setMessages(hydrated);
            updateSessionMode(restoredMode);
            updateVoiceInputEnabled(
              typeof sess.voice_input_enabled === "boolean"
                ? sess.voice_input_enabled
                : restoredMode !== "text_only_fr" && restoredMode !== "text_only_en"
            );
            if (
              restoredMode === "lingala_voice" &&
              (sess.pivot_lang === "eng_Latn" || sess.pivot_lang === "fra_Latn")
            ) {
              setPivotLang(sess.pivot_lang);
            } else {
              setPivotLang("eng_Latn");
            }
            if (sess.persisted) {
              setConsentSaveChat(true);
              persistSessionStorage(options.restoreSessionId, true);
            } else {
              setConsentSaveChat(false);
              persistSessionStorage(options.restoreSessionId, false);
            }
          } else if (!sess && options.hadPersisted) {
            persistSessionStorage(options.restoreSessionId, false);
          }
        } catch {
          // ignore restore failure (404 / network)
        } finally {
          setRestoringSession(false);
        }
      }
    } catch {
      setHealth(null);
      setManifest(null);
      setBackendLive(false);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      let resolvedUrl = (SITE_CONFIG.lingalaApiUrl || "").trim().replace(/\/$/, "");
      if (!resolvedUrl) {
        try {
          const projects = await fetchProjectsRegistry();
          const voiceProj = projects.find((p) => p.id === "lingala-sts-pipeline");
          if (voiceProj?.apiUrl) {
            resolvedUrl = voiceProj.apiUrl.trim().replace(/\/$/, "");
          }
        } catch {
          // ignore registry lookup failure
        }
      }
      if (!active) return;
      if (resolvedUrl && resolvedUrl !== projectApiUrl) {
        setProjectApiUrl(resolvedUrl);
      }
      await checkBackend(resolvedUrl, {
        restoreSessionId: initialSessionRef.current?.sessionId,
        hadPersisted: initialSessionRef.current?.hadPersisted,
      });
    };
    void init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateAssistantMessage = (
    assistantId: string,
    version: number,
    updater: (prev: AssistantChatMessage) => AssistantChatMessage
  ) => {
    if (conversationVersionRef.current !== version) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === assistantId && m.role === "assistant" ? updater(m) : m))
    );
  };

  const appendPresetExchange = (preset: DemoPreset) => {
    const now = new Date().toISOString();
    const userMsg: UserChatMessage = {
      id: makeMessageId("u"),
      role: "user",
      text: preset.inputLn,
      createdAt: now,
    };
    const presetStages: StageTimingItem[] = [
      ...(preset.measuredLatencies.asrMs > 0
        ? [{ stage: "asr", latency_ms: preset.measuredLatencies.asrMs, backend: "faster_whisper (sample)" }]
        : []),
      { stage: "qa_llm", latency_ms: preset.measuredLatencies.respondMs, backend: "open-source (sample)" },
      { stage: "tts", latency_ms: preset.measuredLatencies.ttsOnnxCpuMs, backend: "simba-tts-onnx (sample)" },
    ];
    const assistantMsg: AssistantChatMessage = {
      id: makeMessageId("a"),
      role: "assistant",
      createdAt: now,
      pendingStage: null,
      mainTextLn: preset.finalLn,
      finalLnText: preset.finalLn,
      inputTextLn: preset.inputLn,
      tttFwdText: preset.tttFwdEn,
      displayAnswerPivot: preset.displayAnswerEn,
      qaRoute: preset.qaRoute,
      toolCalls: [],
      toolSummary: preset.toolSummary,
      stages: presetStages,
      totalLatencyMs: preset.measuredLatencies.respondMs,
      asrLatencyMs: preset.measuredLatencies.asrMs || undefined,
      ttsLatencyMs: preset.measuredLatencies.ttsOnnxCpuMs,
      audioUrl: preset.sampleAudioUrl,
      audioDownloadName: `${preset.id}-lingala.mp3`,
      isPresetSample: true,
    };
    setErrorMsg(null);
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
  };

  const executeAgentAndTts = async (
    cleanText: string,
    assistantId: string,
    version: number,
    voiceMeta?: {
      asrLatencyMs?: number;
      asrBackend?: string;
      asrDetectedLanguage?: string | null;
      contributionId?: number | null;
    },
    extraOptions?: {
      sessionModeOverride?: SessionModeOverride | null;
    }
  ) => {
    const currentSid = sessionIdRef.current;
    const saveChat = consentSaveChat;
    const isVoice = Boolean(voiceMeta);

    try {
      const r = await respondText(cleanText, {
        intranetOnly: false,
        pivotLang,
        sessionId: currentSid,
        consentSaveChat: saveChat,
        inputSource: isVoice ? "voice" : "text",
        audioContributionId: voiceMeta?.contributionId ?? null,
        asrLatencyMs: voiceMeta?.asrLatencyMs ?? null,
        asrBackend: voiceMeta?.asrBackend ?? null,
        asrDetectedLanguage: voiceMeta?.asrDetectedLanguage ?? null,
        sessionModeOverride: extraOptions?.sessionModeOverride ?? null,
        apiBase: projectApiUrl,
      });

      if (conversationVersionRef.current !== version) return;

      // Always keep the active session_id in React RAM (even when consent_save_chat=false or private mode)
      // so multi-turn Yes/No language confirmations work reliably without writing to localStorage.
      const activeSid = r.session_id && isValidSessionId(r.session_id) ? r.session_id : currentSid;
      sessionIdRef.current = activeSid;
      if (activeSid !== sessionId) {
        setSessionId(activeSid);
      }
      persistSessionStorage(
        activeSid,
        Boolean(r.persisted) && !Boolean(r.intranet_only),
        Boolean(r.intranet_only)
      );

      const nextMode = normalizeSessionMode(r.session_mode);
      updateSessionMode(nextMode);
      updateVoiceInputEnabled(
        typeof r.voice_input_enabled === "boolean"
          ? r.voice_input_enabled
          : nextMode !== "text_only_fr" && nextMode !== "text_only_en"
      );

      const mainLn = (r.display_answer_ln || r.final_ln_text || "").trim();
      const finalLnTrimmed = (r.final_ln_text ?? "").trim();
      const isLegacyApi = r.tts_enabled === undefined;
      const spokenLn = isLegacyApi
        ? (r.final_ln_text || r.display_answer_ln || "").trim()
        : finalLnTrimmed;
      const shouldSynthesize = isLegacyApi
        ? Boolean(spokenLn)
        : Boolean(spokenLn) && r.tts_enabled !== false && finalLnTrimmed.length > 0;

      const respStages = Array.isArray(r.stages) ? r.stages : [];
      const hasBackendAsrStage = respStages.some((st) => st.stage === "asr");
      const mergedStages: StageTimingItem[] = [
        ...(voiceMeta?.asrLatencyMs && !hasBackendAsrStage
          ? [{ stage: "asr", latency_ms: voiceMeta.asrLatencyMs, backend: voiceMeta.asrBackend || "faster_whisper" }]
          : []),
        ...respStages,
      ];

      updateAssistantMessage(assistantId, version, (prev) => ({
        ...prev,
        pendingStage: shouldSynthesize ? "tts" : null,
        textOnlyMode: nextMode === "text_only_fr" || nextMode === "text_only_en",
        mainTextLn: mainLn,
        finalLnText: spokenLn,
        inputTextLn: cleanText,
        tttFwdText: r.ttt_fwd_text || "",
        displayAnswerPivot: r.display_answer_pivot || "",
        qaRoute: r.qa_route || "fast_qa",
        toolCalls: Array.isArray(r.tool_calls) ? r.tool_calls : [],
        stages: mergedStages,
        totalLatencyMs: r.total_latency_ms || 0,
        asrLatencyMs: voiceMeta?.asrLatencyMs,
        turnIndex: r.turn_index,
        historyTurnsUsed: r.history_turns_used,
        persisted: r.persisted,
        intranetOnly: r.intranet_only,
        pivotLang: r.pivot_lang,
        responseLang: r.response_lang,
        ttsEnabled: r.tts_enabled,
        confirmationPrompt: r.confirmation_prompt ?? null,
        suggestedFollowUpLn: (r.suggested_follow_up_ln || "").trim() || undefined,
        suggestedFollowUpPivot: (r.suggested_follow_up_pivot || "").trim() || undefined,
      }));

      if (shouldSynthesize) {
        try {
          const s = await synthesizeText(spokenLn, {
            sessionId: activeSid,
            turnIndex: r.turn_index,
            apiBase: projectApiUrl,
          });
          if (conversationVersionRef.current !== version) return;

          updateAssistantMessage(assistantId, version, (prev) => ({
            ...prev,
            pendingStage: null,
            audioUrl: s.audio_url ? resolveApiUrl(s.audio_url, projectApiUrl) : null,
            audioDownloadName: s.filename || "reponse_lingala.wav",
            ttsLatencyMs: s.latency_ms,
            stages: [
              ...prev.stages,
              { stage: "tts", latency_ms: s.latency_ms, backend: s.backend || "tts" },
            ],
          }));
        } catch (ttsErr) {
          if (conversationVersionRef.current !== version) return;
          const msg = ttsErr instanceof Error ? ttsErr.message : String(ttsErr);
          updateAssistantMessage(assistantId, version, (prev) => ({
            ...prev,
            pendingStage: null,
            error:
              locale === "fr"
                ? `Génération audio indisponible : ${msg}`
                : `Audio generation unavailable: ${msg}`,
          }));
        }
      }
    } catch (err) {
      if (conversationVersionRef.current !== version) return;
      const msg = err instanceof Error ? err.message : String(err);
      updateAssistantMessage(assistantId, version, (prev) => ({
        ...prev,
        pendingStage: null,
        error: msg,
      }));
    }
  };

  const handleSendText = async (
    rawText: string,
    options?: { sessionModeOverride?: SessionModeOverride | null }
  ) => {
    const clean = rawText.trim();
    if (!clean || busyRef.current || recordingRef.current || stoppingRef.current) return;

    setErrorMsg(null);
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    if (!backendLive) {
      const matched = DEMO_PRESETS.find((p) => p.inputLn.toLowerCase() === clean.toLowerCase());
      if (matched) {
        appendPresetExchange(matched);
      } else {
        setErrorMsg(
          locale === "fr"
            ? "Le serveur vocal est en veille pour une question libre : choisissez un exemple pré-enregistré ci-dessous ou démarrez l'API locale."
            : "The live voice server is offline for free-form queries: select a pre-recorded example below or start the local API."
        );
      }
      return;
    }

    // Synchronous lock before any state batching or network await
    updateBusy(true);
    const version = conversationVersionRef.current;
    const now = new Date().toISOString();
    const userMsg: UserChatMessage = {
      id: makeMessageId("u"),
      role: "user",
      text: clean,
      createdAt: now,
    };
    const assistantId = makeMessageId("a");
    const activeTextOnly =
      sessionModeRef.current === "text_only_fr" || sessionModeRef.current === "text_only_en";
    const placeholderAssistant: AssistantChatMessage = {
      id: assistantId,
      role: "assistant",
      createdAt: now,
      pendingStage: "agent",
      startedFromVoice: false,
      textOnlyMode: activeTextOnly && options?.sessionModeOverride !== "lingala_voice",
      mainTextLn: "",
      finalLnText: "",
      inputTextLn: clean,
      tttFwdText: "",
      displayAnswerPivot: "",
      qaRoute: "",
      toolCalls: [],
      stages: [],
      totalLatencyMs: 0,
      audioUrl: null,
    };

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    try {
      await executeAgentAndTts(clean, assistantId, version, undefined, options);
    } finally {
      if (conversationVersionRef.current === version) {
        updateBusy(false);
      }
    }
  };

  const handleReturnToLingala = async () => {
    if (busyRef.current || recordingRef.current || stoppingRef.current) return;
    if (!backendLive) {
      updateSessionMode("lingala_voice");
      updateVoiceInputEnabled(true);
      return;
    }
    const triggerPhrase =
      sessionModeRef.current === "text_only_en" ? "Back to lingala" : "Retour en lingala";
    await handleSendText(triggerPhrase);
  };

  const handleAudioBlob = async (blob: Blob, options?: { alreadyLocked?: boolean }) => {
    if (!options?.alreadyLocked) {
      if (busyRef.current) return;
      updateBusy(true);
    }
    stoppingRef.current = false;

    const version = conversationVersionRef.current;
    let assistantId: string | null = null;

    try {
      setErrorMsg(null);
      if (!voiceInputEnabledRef.current) {
        return;
      }
      if (!backendLive) {
        setErrorMsg(
          locale === "fr"
            ? "Le serveur vocal est en veille : sélectionnez un exemple ci-dessous ou connectez l'API locale pour utiliser le micro."
            : "The voice server is sleeping: pick an example below or connect the local API to use the microphone."
        );
        return;
      }

      const now = new Date().toISOString();
      assistantId = makeMessageId("a");
      const placeholderAssistant: AssistantChatMessage = {
        id: assistantId,
        role: "assistant",
        createdAt: now,
        pendingStage: "asr",
        startedFromVoice: true,
        mainTextLn: "",
        finalLnText: "",
        inputTextLn: "",
        tttFwdText: "",
        displayAnswerPivot: "",
        qaRoute: "",
        toolCalls: [],
        stages: [],
        totalLatencyMs: 0,
        audioUrl: null,
      };

      setMessages((prev) => [...prev, placeholderAssistant]);

      const tRes = await transcribeAudio(blob, {
        filename: "mic_recording.webm",
        consentSaveAudio,
        sessionId: sessionIdRef.current,
        apiBase: projectApiUrl,
      });

      if (conversationVersionRef.current !== version) return;

      const transcribed = (tRes.text || "").trim();
      if (!transcribed) {
        const idToRemove = assistantId;
        setMessages((prev) => prev.filter((m) => m.id !== idToRemove));
        setErrorMsg(
          locale === "fr"
            ? "Aucune parole reconnue dans l'enregistrement. Réessayez plus près du micro ou écrivez votre question."
            : "No speech recognized in the recording. Try again closer to the mic or type your question."
        );
        return;
      }

      const userMsg: UserChatMessage = {
        id: makeMessageId("u"),
        role: "user",
        text: transcribed,
        createdAt: new Date().toISOString(),
        fromVoice: true,
        asrMs: tRes.total_ms,
        audioSaved: Boolean(tRes.audio_saved),
        contributionId: tRes.contribution_id ?? null,
      };

      const targetId = assistantId;
      setMessages((prev) => {
        const next: ChatMessage[] = [];
        for (const item of prev) {
          if (item.id === targetId && item.role === "assistant") {
            next.push(userMsg);
            next.push({
              ...item,
              pendingStage: "agent",
              inputTextLn: transcribed,
              asrLatencyMs: tRes.total_ms,
            });
          } else {
            next.push(item);
          }
        }
        return next;
      });

      await executeAgentAndTts(transcribed, assistantId, version, {
        asrLatencyMs: tRes.total_ms,
        asrBackend: tRes.backend,
        asrDetectedLanguage: tRes.language,
        contributionId: tRes.contribution_id ?? null,
      });
    } catch (err) {
      if (conversationVersionRef.current !== version) return;
      const msg = err instanceof Error ? err.message : String(err);
      if (assistantId) {
        updateAssistantMessage(assistantId, version, (prev) => ({
          ...prev,
          pendingStage: null,
          error: msg,
        }));
      } else {
        setErrorMsg(msg);
      }
    } finally {
      if (conversationVersionRef.current === version) {
        updateBusy(false);
      }
    }
  };

  const stopActiveRecording = () => {
    if (stoppingRef.current) return;
    const rec = mediaRecRef.current;
    if (!rec || rec.state !== "recording") {
      clearRecordTimers();
      updateRecording(false);
      return;
    }
    stoppingRef.current = true;
    // Lock synchronously as soon as recording stops so no concurrent text/preset click
    // can slip in before MediaRecorder.onstop finishes producing the audio blob.
    updateBusy(true);
    updateRecording(false);
    clearRecordTimers();
    rec.stop();
  };

  const toggleRecording = async () => {
    if (recordingRef.current) {
      stopActiveRecording();
      return;
    }

    if (
      busyRef.current ||
      stoppingRef.current ||
      startingRecRef.current ||
      !voiceInputEnabledRef.current
    ) {
      return;
    }

    if (!backendLive) {
      setErrorMsg(
        locale === "fr"
          ? "Le serveur vocal est en veille : sélectionnez un exemple ci-dessous ou connectez l'API locale pour utiliser le micro."
          : "The voice server is sleeping: pick an example below or connect the local API to use the microphone."
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        locale === "fr"
          ? "Enregistrement micro indisponible dans ce navigateur. Utilisez la saisie texte."
          : "Microphone recording is unavailable in this browser. Use text input."
      );
      return;
    }

    startingRecRef.current = true;
    const startVersion = conversationVersionRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (
        conversationVersionRef.current !== startVersion ||
        busyRef.current ||
        !voiceInputEnabledRef.current
      ) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      const rec = new MediaRecorder(stream);
      discardNextRecordingRef.current = false;
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        clearRecordTimers();
        if (mediaRecRef.current === rec) {
          mediaRecRef.current = null;
        }
        const wasDiscarded =
          discardNextRecordingRef.current || conversationVersionRef.current !== startVersion;
        discardNextRecordingRef.current = false;
        updateRecording(false);
        if (wasDiscarded) {
          stoppingRef.current = false;
          return;
        }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 0) {
          void handleAudioBlob(blob, { alreadyLocked: stoppingRef.current });
        } else {
          stoppingRef.current = false;
          if (conversationVersionRef.current === startVersion) {
            updateBusy(false);
          }
        }
      };
      mediaRecRef.current = rec;
      rec.start();
      updateRecording(true);
      setRecordSeconds(0);
      setErrorMsg(null);
      recordTickRef.current = window.setInterval(() => {
        setRecordSeconds((s) => Math.min(MAX_RECORD_SECONDS, s + 1));
      }, 1000);
      recordTimerRef.current = window.setTimeout(() => {
        if (rec.state === "recording") {
          stopActiveRecording();
        }
      }, MAX_RECORD_SECONDS * 1000);
    } catch (err) {
      setErrorMsg(
        locale === "fr"
          ? `Accès micro refusé : ${err instanceof Error ? err.message : String(err)}`
          : `Microphone permission denied: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      startingRecRef.current = false;
    }
  };

  const resetChatView = () => {
    conversationVersionRef.current += 1;

    if (
      recordingRef.current ||
      stoppingRef.current ||
      (mediaRecRef.current && mediaRecRef.current.state === "recording")
    ) {
      clearRecordTimers();
      discardNextRecordingRef.current = true;
      if (mediaRecRef.current && mediaRecRef.current.state === "recording") {
        mediaRecRef.current.stop();
      }
      updateRecording(false);
    }
    stoppingRef.current = false;
    updateBusy(false);

    const freshSid = generateSessionId();
    sessionIdRef.current = freshSid;
    setMessages([]);
    setErrorMsg(null);
    setInputText("");
    setShowQuickIdeas(false);
    setSessionId(freshSid);
    setPivotLang("eng_Latn");
    updateSessionMode("lingala_voice");
    updateVoiceInputEnabled(true);
    persistSessionStorage(freshSid, false);
  };

  // Démarre une nouvelle conversation sans effacer l'ancienne session de la base
  const handleNewConversation = () => {
    resetChatView();
  };

  // Supprime explicitement la session courante (RAM + SQLite) et repart sur une nouvelle session
  const handleDeleteConversation = async () => {
    const oldSessionId = sessionId;
    resetChatView();

    if (backendLive && oldSessionId) {
      void deleteSession(oldSessionId, projectApiUrl).catch(() => undefined);
    }
  };

  const handleSelectPreset = (preset: DemoPreset) => {
    if (busyRef.current || recordingRef.current || stoppingRef.current) return;
    if (backendLive) {
      void handleSendText(preset.inputLn);
    } else {
      appendPresetExchange(preset);
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleRegenerateAudio = async (msg: AssistantChatMessage) => {
    if (msg.ttsEnabled === false) return;
    const textToSpeak = (msg.finalLnText || (msg.ttsEnabled === undefined ? msg.mainTextLn : "") || "").trim();
    if (!textToSpeak || !backendLive || regeneratingAudioId) return;
    setRegeneratingAudioId(msg.id);
    const version = conversationVersionRef.current;
    try {
      const s = await synthesizeText(textToSpeak, {
        sessionId: sessionIdRef.current,
        turnIndex: msg.turnIndex,
        apiBase: projectApiUrl,
      });
      if (conversationVersionRef.current !== version) return;
      updateAssistantMessage(msg.id, version, (prev) => ({
        ...prev,
        audioUrl: s.audio_url ? resolveApiUrl(s.audio_url, projectApiUrl) : prev.audioUrl,
        audioDownloadName: s.filename || prev.audioDownloadName || "reponse_lingala.wav",
        ttsLatencyMs: s.latency_ms,
      }));
    } catch {
      // ignore regeneration errors cleanly
    } finally {
      setRegeneratingAudioId(null);
    }
  };

  const handleFeedback = async (msg: AssistantChatMessage, rating: FeedbackRating) => {
    if (msg.feedbackSent || msg.feedbackSending) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id && m.role === "assistant"
          ? { ...m, feedbackSending: true }
          : m
      )
    );

    if (backendLive) {
      try {
        await sendFeedback(
          {
            rating,
            input_text: msg.inputTextLn,
            output_ln: msg.mainTextLn || msg.finalLnText,
            qa_route: msg.qaRoute || "preset",
            session_id: isValidSessionId(sessionId) ? sessionId : null,
            turn_index: msg.turnIndex ?? null,
            audio_filename: msg.audioDownloadName ?? null,
          },
          projectApiUrl
        );
      } catch {
        // ignore offline feedback errors
      }
    }

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id && m.role === "assistant"
          ? { ...m, feedbackSent: rating, feedbackSending: false }
          : m
      )
    );
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleSendText(inputText);
    }
  };

  const userTurnsCount = messages.filter((m) => m.role === "user").length;
  const lastAssistantId = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant") return messages[i].id;
    }
    return null;
  })();
  const latestFollowUp = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (m.role === "assistant" && !m.pendingStage && m.suggestedFollowUpLn) {
        return { ln: m.suggestedFollowUpLn, pivot: m.suggestedFollowUpPivot };
      }
      if (m.role === "assistant") break;
    }
    return null;
  })();

  const composerPlaceholder = recording
    ? locale === "fr"
      ? `Enregistrement (${formatTimer(recordSeconds)} / 0:${MAX_RECORD_SECONDS})... cliquez sur Stop`
      : `Recording (${formatTimer(recordSeconds)} / 0:${MAX_RECORD_SECONDS})... click Stop`
    : sessionMode === "text_only_fr"
    ? t(UI_TEXT.demo.inputPlaceholderFr)
    : sessionMode === "text_only_en"
    ? t(UI_TEXT.demo.inputPlaceholderEn)
    : sessionMode === "awaiting_lang_confirm"
    ? t(UI_TEXT.demo.inputPlaceholderConfirm)
    : t(UI_TEXT.demo.inputPlaceholder);

  return (
    <div className="mx-auto max-w-4xl space-y-4 animate-fade-up">
      {/* Compact Sober Hero Banner */}
      <div className="band-sovereign bg-dot-grid-hero relative overflow-hidden rounded-2xl px-4 py-3.5 text-white shadow-md sm:rounded-3xl sm:px-6 sm:py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold">
              <span className="rounded-full bg-[#3B82F6]/25 px-2.5 py-0.5 text-[#93C5FD] ring-1 ring-[#3B82F6]/45">
                Sprint 1 · Lingala V1.4
              </span>
            </div>
            <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              {t(UI_TEXT.demo.title)}
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
              {t(UI_TEXT.demo.subtitle)}
            </p>
          </div>

          {/* Single Status Pill + Refresh */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                backendLive
                  ? "border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#A5F3FC]"
                  : "border-[#FBBF24]/45 bg-[#FBBF24]/15 text-[#FDE68A]"
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  checkingHealth
                    ? "animate-pulse bg-white/60"
                    : backendLive
                    ? "bg-[#22D3EE]"
                    : "bg-[#FBBF24]"
                }`}
              />
              <span>
                {checkingHealth
                  ? locale === "fr"
                    ? "Connexion..."
                    : "Connecting..."
                  : backendLive
                  ? `${t(UI_TEXT.demo.liveBadge)}${manifest ? ` · v${manifest.version}` : ""}`
                  : t(UI_TEXT.demo.offlineBadge)}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                void checkBackend(projectApiUrl, {
                  restoreSessionId: sessionId,
                  hadPersisted: consentSaveChat,
                })
              }
              title={locale === "fr" ? "Actualiser la connexion" : "Refresh connection"}
              aria-label={locale === "fr" ? "Actualiser" : "Refresh"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingHealth ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Offline Banner when backend is sleeping */}
      {!backendLive && !checkingHealth && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-ochre/40 bg-ochre/5 px-4 py-2.5 text-xs sm:text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
          <p className="text-muted">{t(UI_TEXT.demo.offlineHint)}</p>
        </div>
      )}

      {/* Focused Single-Column Multi-Turn Chat Shell */}
      <div className="card-atom flex min-w-0 flex-col overflow-hidden">
        {/* Compact Chat Toolbar */}
        <div className="border-b border-line bg-surface px-4 py-2.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Branded Identity + Subtle Turn Count */}
            <div className="flex items-center gap-2.5">
              <AssistantAvatar size="sm" active={busy || recording} />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-bold">
                  <span className="text-forest">Deep</span>
                  <span className="text-tealbrand">Atomize</span>{" "}
                  <span className="text-ink">Lingala</span>
                </span>
                {restoringSession ? (
                  <span className="text-[11px] text-muted">
                    {locale === "fr" ? "Reprise..." : "Restoring..."}
                  </span>
                ) : userTurnsCount > 0 ? (
                  <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-muted">
                    {userTurnsCount}{" "}
                    {locale === "fr"
                      ? userTurnsCount > 1
                        ? "tours"
                        : "tour"
                      : userTurnsCount > 1
                      ? "turns"
                      : "turn"}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Right: New Conversation + Delete */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNewConversation}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-forest/50 hover:text-forest"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.demo.newChat)}</span>
              </button>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleDeleteConversation()}
                  title={t(UI_TEXT.demo.deleteChatTooltip)}
                  aria-label={t(UI_TEXT.demo.deleteChat)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-500/50 hover:bg-red-500/5 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t(UI_TEXT.demo.deleteChat)}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Chat Thread */}
        <div
          ref={chatScrollRef}
          className="h-[56vh] min-h-[340px] max-h-[540px] space-y-4 overflow-y-auto bg-canvas/70 px-3.5 py-4 sm:h-[520px] sm:max-h-none sm:px-6 sm:py-5 xl:h-[560px]"
        >
          {messages.length === 0 ? (
            /* Clean Centered Empty State — Branded Avatar + Compact 1-Click Scenario Chips (title only) */
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center space-y-5 py-3 text-center">
              <div className="flex flex-col items-center space-y-2.5">
                <AssistantAvatar size="lg" active />
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {locale === "fr"
                    ? "Mbote ! Parlons ou écrivons en Lingala"
                    : "Mbote! Let's speak or write in Lingala"}
                </h2>
                <p className="mx-auto max-w-lg text-xs leading-relaxed text-muted sm:text-sm">
                  {locale === "fr"
                    ? "Cliquez sur Parler, écrivez votre question ci-dessous ou essayez un exemple en 1 clic."
                    : "Click Speak, type your question below, or try a 1-click example."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {DEMO_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy || recording}
                    onClick={() => handleSelectPreset(p)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>{t(p.label)}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Conversation Messages */
            messages.map((msg) => {
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end animate-fade-up">
                    <div className="flex max-w-[94%] min-w-0 items-end gap-2 sm:max-w-[78%] sm:gap-2.5">
                      <div className="min-w-0 space-y-1.5">
                        <div className="rounded-2xl rounded-br-md bg-forest px-4 py-3 text-sm leading-relaxed text-white shadow-sm selection:bg-white selection:text-slate-900 sm:text-base">
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-2 pr-1 text-[11px] text-muted">
                          {msg.fromVoice && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Mic className="h-3 w-3 text-forest" />
                              <span>
                                {locale === "fr" ? "Voix" : "Voice"}
                                {msg.asrMs ? ` · ${formatDurationMs(msg.asrMs)}` : ""}
                              </span>
                            </span>
                          )}
                          {msg.audioSaved && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-tealbrand/35 bg-tealbrand/10 px-2 py-0.5 font-medium text-tealbrand">
                              <Database className="h-3 w-3" />
                              <span>{t(UI_TEXT.demo.audioSavedBadge)}</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setInputText(msg.text);
                              textareaRef.current?.focus();
                            }}
                            title={locale === "fr" ? "Réutiliser / modifier dans la zone de saisie" : "Edit in input box"}
                            className="inline-flex items-center gap-1 text-muted transition-colors hover:text-forest"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>{locale === "fr" ? "Modifier" : "Edit"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-forest/30 bg-forest/10 text-forest">
                        <User className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                );
              }

              // Assistant Bubble with DeepAtomize Branded Avatar
              const hasDrawerContent = Boolean(
                msg.tttFwdText ||
                  msg.displayAnswerPivot ||
                  msg.toolCalls.length > 0 ||
                  msg.toolSummary ||
                  msg.stages.length > 0 ||
                  msg.mainTextLn
              );

              return (
                <div key={msg.id} className="flex justify-start animate-fade-up">
                  <div className="flex w-full max-w-full min-w-0 items-start gap-2 sm:max-w-[88%] sm:gap-2.5">
                    <AssistantAvatar size="sm" active={Boolean(msg.pendingStage)} className="mt-0.5 hidden sm:inline-flex" />

                    <div className="min-w-0 flex-1 space-y-2.5 rounded-2xl rounded-tl-md border border-line bg-surface p-3.5 shadow-sm sm:p-4">
                      {/* Minimal Assistant Header Row */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-display font-bold">
                          <span className="text-forest">Deep</span>
                          <span className="text-tealbrand">Atomize</span>
                        </span>
                        {msg.mainTextLn && !msg.pendingStage && (
                          <button
                            type="button"
                            onClick={() => void handleCopyText(msg.id, msg.mainTextLn)}
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted transition-colors hover:bg-canvas hover:text-forest"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-forest" />
                                <span className="text-forest">{locale === "fr" ? "Copié" : "Copied"}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>{locale === "fr" ? "Copier" : "Copy"}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Live Progression Stepper */}
                      {msg.pendingStage && (
                        <PipelineProgressStepper
                          activeStage={msg.pendingStage}
                          startedFromVoice={msg.startedFromVoice}
                          textOnlyMode={msg.textOnlyMode}
                          locale={locale}
                        />
                      )}

                      {/* Main Answer */}
                      {msg.mainTextLn ? (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">
                          {renderInlineBold(msg.mainTextLn)}
                        </p>
                      ) : !msg.pendingStage && !msg.error ? (
                        <p className="text-sm italic text-muted">—</p>
                      ) : null}

                      {/* Highlighted Language Mode Confirmation Callout (last assistant message only) */}
                      {msg.id === lastAssistantId &&
                        !busy &&
                        !recording &&
                        !msg.pendingStage &&
                        msg.confirmationPrompt && (
                          <div className="mt-3 rounded-xl border-2 border-forest/35 bg-forest/5 p-3.5 dark:bg-forest/10">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                              <Languages className="h-4 w-4 shrink-0" />
                              <span>{t(UI_TEXT.demo.chooseModeHeading)}</span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                disabled={busy || recording}
                                onClick={() =>
                                  void handleSendText(msg.confirmationPrompt!.yes_value)
                                }
                                className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                              >
                                <span>{msg.confirmationPrompt.yes_label}</span>
                                <ArrowRight className="h-4 w-4 shrink-0" />
                              </button>
                              {msg.confirmationPrompt.alt_yes_label &&
                                msg.confirmationPrompt.alt_yes_value && (
                                  <button
                                    type="button"
                                    disabled={busy || recording}
                                    onClick={() =>
                                      void handleSendText(msg.confirmationPrompt!.alt_yes_value!)
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-tealbrand px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-tealbrand/90 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-950 sm:text-sm"
                                  >
                                    <span>{msg.confirmationPrompt.alt_yes_label}</span>
                                    <ArrowRight className="h-4 w-4 shrink-0" />
                                  </button>
                                )}
                              <button
                                type="button"
                                disabled={busy || recording}
                                onClick={() =>
                                  void handleSendText(msg.confirmationPrompt!.no_value)
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-tealbrand hover:text-tealbrand disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                              >
                                <Mic className="h-3.5 w-3.5 shrink-0 text-tealbrand" />
                                <span>{msg.confirmationPrompt.no_label}</span>
                              </button>
                            </div>
                          </div>
                        )}

                      {/* Inline Error */}
                      {msg.error && (
                        <div className="flex items-start gap-2 rounded-xl border border-ochre/45 bg-ochre/10 px-3 py-2 text-xs text-ochre">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{msg.error}</span>
                        </div>
                      )}

                      {/* Clean Integrated Audio Player (download moved into Details) */}
                      {msg.audioUrl ? (
                        <ChatAudioPlayer
                          key={msg.audioUrl}
                          src={msg.audioUrl}
                          isPresetSample={msg.isPresetSample}
                          locale={locale}
                          onRegenerate={
                            backendLive && !msg.isPresetSample
                              ? () => void handleRegenerateAudio(msg)
                              : undefined
                          }
                          regenerating={regeneratingAudioId === msg.id}
                        />
                      ) : msg.pendingStage === "tts" && msg.ttsEnabled !== false ? (
                        <div className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-canvas px-3 py-2 text-xs text-muted">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-tealbrand" />
                          <span>{t(UI_TEXT.demo.generatingAudio)}</span>
                        </div>
                      ) : null}

                      {/* Single Discrete Bottom Line: Collapsible "Détails" + Subtle Latency */}
                      {!msg.pendingStage && hasDrawerContent && (
                        <details className="group pt-0.5 text-xs">
                          <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[11px] font-medium text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                            <span className="inline-flex items-center gap-1">
                              <span>{t(UI_TEXT.demo.detailsShort)}</span>
                              <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
                            </span>
                            {msg.totalLatencyMs > 0 && (
                              <>
                                <span className="text-muted/45">·</span>
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted/85">
                                  <Clock className="h-3 w-3 text-tealbrand/80" />
                                  <span>{formatDurationMs(msg.totalLatencyMs)}</span>
                                </span>
                              </>
                            )}
                          </summary>

                          <div className="mt-2 space-y-3 rounded-xl border border-line bg-canvas/85 p-3">
                            {/* Technical Metadata Badges & Audio Download (moved inside Details) */}
                            {(msg.turnIndex ||
                              msg.qaRoute ||
                              (typeof msg.historyTurnsUsed === "number" && msg.historyTurnsUsed > 0) ||
                              msg.persisted ||
                              msg.audioUrl) && (
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                                {msg.turnIndex && (
                                  <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-muted">
                                    {locale === "fr" ? `Tour ${msg.turnIndex}` : `Turn ${msg.turnIndex}`}
                                  </span>
                                )}
                                {msg.qaRoute && (
                                  <span
                                    title={msg.qaRoute}
                                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 font-medium text-ink"
                                  >
                                    <span>{friendlyRouteLabel(msg.qaRoute, locale)}</span>
                                  </span>
                                )}
                                {typeof msg.historyTurnsUsed === "number" && msg.historyTurnsUsed > 0 && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-forest/30 bg-forest/10 px-2 py-0.5 font-mono text-forest">
                                    <span>
                                      {locale === "fr"
                                        ? `Contexte : ${msg.historyTurnsUsed} ${msg.historyTurnsUsed > 1 ? "tours" : "tour"}`
                                        : `Context: ${msg.historyTurnsUsed} ${msg.historyTurnsUsed > 1 ? "turns" : "turn"}`}
                                    </span>
                                  </span>
                                )}
                                {msg.persisted && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-tealbrand/35 bg-tealbrand/10 px-2 py-0.5 font-medium text-tealbrand">
                                    <Database className="h-3 w-3" />
                                    <span>{locale === "fr" ? "Conservé" : "Saved"}</span>
                                  </span>
                                )}
                                {msg.audioUrl && (
                                  <a
                                    href={msg.audioUrl}
                                    download={msg.audioDownloadName || "reponse_lingala.wav"}
                                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
                                  >
                                    <Download className="h-3 w-3" />
                                    <span>{msg.isPresetSample ? "MP3" : "WAV"}</span>
                                  </a>
                                )}
                              </div>
                            )}

                            {(msg.tttFwdText ||
                              (msg.displayAnswerPivot && msg.displayAnswerPivot !== msg.mainTextLn)) && (
                              <div className="space-y-2">
                                {msg.tttFwdText && (
                                  <div>
                                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                                      {locale === "fr" ? "Question traduite (pivot)" : "Translated question (pivot)"}
                                    </div>
                                    <p className="mt-0.5 italic text-ink">{msg.tttFwdText}</p>
                                  </div>
                                )}
                                {msg.displayAnswerPivot && msg.displayAnswerPivot !== msg.mainTextLn && (
                                  <div>
                                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                                      {locale === "fr" ? "Réponse détaillée (pivot)" : "Detailed answer (pivot)"}
                                    </div>
                                    <p className="mt-0.5 whitespace-pre-line text-muted">{msg.displayAnswerPivot}</p>
                                  </div>
                                )}
                                {msg.finalLnText && msg.finalLnText !== msg.mainTextLn && (
                                  <div>
                                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                                      {locale === "fr" ? "Version orale synthétisée (Lingala)" : "Spoken summary (Lingala)"}
                                    </div>
                                    <p className="mt-0.5 text-ink">{msg.finalLnText}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {(msg.toolCalls.length > 0 || msg.toolSummary) && (
                              <div className="space-y-1.5">
                                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-tealbrand">
                                  {locale === "fr" ? "Outils appelés" : "Tools invoked"}
                                </div>
                                {msg.toolCalls.length > 0 ? (
                                  <div className="space-y-1.5">
                                    {msg.toolCalls.map((tc, idx) => (
                                      <div
                                        key={`${tc.tool}_${idx}`}
                                        className="rounded-lg border border-tealbrand/25 bg-surface px-2.5 py-1.5"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                                          <span className="inline-flex items-center gap-1 font-semibold text-tealbrand">
                                            <Wrench className="h-3 w-3" />
                                            <span>{tc.tool}</span>
                                            <span className="font-normal text-ink">(« {tc.input} »)</span>
                                          </span>
                                          <span className="text-muted">
                                            {formatDurationMs(tc.latency_ms)} · {tc.ok ? "OK" : "ERR"}
                                          </span>
                                        </div>
                                        {tc.output_preview && (
                                          <p className="mt-1 line-clamp-2 text-[11px] text-muted">{tc.output_preview}</p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-tealbrand/25 bg-surface px-2.5 py-1.5 text-tealbrand">
                                    <Wrench className="h-3 w-3 shrink-0" />
                                    <span>{msg.toolSummary}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {msg.stages.length > 0 && (
                              <div className="space-y-1.5">
                                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                                  {locale === "fr" ? "Latences par étape" : "Per-stage latencies"}
                                </div>
                                <div className="grid gap-1.5 sm:grid-cols-2">
                                  {msg.stages.map((st, idx) => (
                                    <div
                                      key={`${st.stage}_${idx}`}
                                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px]"
                                    >
                                      <span className="truncate text-ink">
                                        {friendlyStageLabel(st.stage, locale)}
                                      </span>
                                      <span className="shrink-0 font-semibold text-forest">
                                        {formatDurationMs(st.latency_ms)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                              <span className="font-medium text-muted">{t(UI_TEXT.demo.feedbackPrompt)}</span>
                              {msg.feedbackSent ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-forest">
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>{t(UI_TEXT.demo.fbThanks)}</span>
                                </span>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    disabled={msg.feedbackSending}
                                    onClick={() => void handleFeedback(msg, "comprehensible")}
                                    className="rounded-full border border-line bg-surface px-3 py-1 font-semibold text-ink transition-colors hover:border-forest hover:text-forest disabled:opacity-50"
                                  >
                                    {t(UI_TEXT.demo.fbGood)}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={msg.feedbackSending}
                                    onClick={() => void handleFeedback(msg, "approximate")}
                                    className="rounded-full border border-line bg-surface px-3 py-1 font-semibold text-ink transition-colors hover:border-ochre hover:text-ochre disabled:opacity-50"
                                  >
                                    {t(UI_TEXT.demo.fbApprox)}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={msg.feedbackSending}
                                    onClick={() => void handleFeedback(msg, "error")}
                                    className="rounded-full border border-line bg-surface px-3 py-1 font-semibold text-ink transition-colors hover:border-red-500 hover:text-red-500 disabled:opacity-50"
                                  >
                                    {t(UI_TEXT.demo.fbErr)}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </details>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Single Context-Aware Follow-Up Chip Generated by the Agent */}
        {backendLive && latestFollowUp && !busy && !recording && (
          <div className="border-t border-line bg-canvas/70 px-3 py-1.5 sm:px-6">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wide text-muted">
                {locale === "fr" ? "Relance :" : "Follow up:"}
              </span>
              <button
                type="button"
                disabled={busy || recording}
                title={latestFollowUp.pivot || latestFollowUp.ln}
                onClick={() => void handleSendText(latestFollowUp.ln)}
                className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-forest/35 bg-surface px-3 py-1 text-left font-medium text-ink transition-colors hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3 shrink-0 text-tealbrand" />
                <span className="truncate">{latestFollowUp.ln}</span>
              </button>
            </div>
          </div>
        )}

        {/* Global Error Banner above composer */}
        {errorMsg && (
          <div className="flex items-start justify-between gap-2 border-t border-ochre/30 bg-ochre/10 px-4 py-2.5 text-xs text-ochre sm:px-6">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="shrink-0 font-semibold underline hover:no-underline"
            >
              {locale === "fr" ? "Fermer" : "Dismiss"}
            </button>
          </div>
        )}

        {/* Bottom Composer + Text-Only Bar + Compact 1-Line Privacy & Quick Ideas */}
        <div className="border-t border-line bg-surface px-3 py-3 sm:px-5 sm:py-3.5">
          {isTextOnlyMode && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-tealbrand/35 bg-tealbrand/10 px-3 py-1.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-tealbrand">
                <MicOff className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {sessionMode === "text_only_fr"
                    ? t(UI_TEXT.demo.textOnlyFrPill)
                    : t(UI_TEXT.demo.textOnlyEnPill)}
                </span>
              </span>
              <button
                type="button"
                disabled={busy || recording}
                onClick={() => void handleReturnToLingala()}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/45 bg-surface px-3 py-1 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Mic className="h-3.5 w-3.5 shrink-0" />
                <span>{t(UI_TEXT.demo.returnToLingala)}</span>
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendText(inputText);
            }}
            className="flex items-end gap-2 sm:gap-2.5"
          >
            {/* Clear Voice Button with Live Timer — wrapped in <span> so tooltip works when disabled */}
            <span
              className="inline-flex shrink-0"
              title={
                !voiceInputEnabled
                  ? t(UI_TEXT.demo.micDisabledTextOnly)
                  : recording
                  ? locale === "fr"
                    ? "Arrêter l'enregistrement"
                    : "Stop recording"
                  : locale === "fr"
                  ? "Enregistrer votre voix en Lingala (max 15 s)"
                  : "Record your voice in Lingala (max 15 s)"
              }
            >
              <button
                type="button"
                onClick={() => void toggleRecording()}
                disabled={busy || !voiceInputEnabled}
                aria-label={
                  !voiceInputEnabled
                    ? t(UI_TEXT.demo.micDisabledTextOnly)
                    : recording
                    ? t(UI_TEXT.demo.recordStop)
                    : t(UI_TEXT.demo.recordStart)
                }
                className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all sm:h-11 sm:gap-2 sm:px-4 sm:text-sm ${
                  !voiceInputEnabled
                    ? "cursor-not-allowed border border-tealbrand/35 bg-tealbrand/10 text-tealbrand opacity-80 shadow-none"
                    : recording
                    ? "bg-ochre text-white shadow-md ring-4 ring-ochre/30"
                    : "bg-gradient-to-br from-forest to-tealbrand text-white shadow-md hover:brightness-105 disabled:opacity-50"
                } ${!backendLive && voiceInputEnabled ? "opacity-75" : ""}`}
              >
                {!voiceInputEnabled ? (
                  <MicOff className="h-4 w-4 shrink-0" />
                ) : recording ? (
                  <Square className="h-4 w-4 shrink-0" />
                ) : (
                  <Mic className="h-4 w-4 shrink-0" />
                )}
                <span className={recording ? "inline font-mono text-xs" : "hidden sm:inline"}>
                  {!voiceInputEnabled
                    ? t(UI_TEXT.demo.micTextOnlyShort)
                    : recording
                    ? formatTimer(recordSeconds)
                    : t(UI_TEXT.demo.recordStart)}
                </span>
              </button>
            </span>

            {/* Elevated Textarea Input */}
            <div className="relative min-w-0 flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={handleTextareaChange}
                onKeyDown={handleTextareaKeyDown}
                disabled={busy || recording}
                placeholder={composerPlaceholder}
                className="block max-h-32 w-full resize-none rounded-2xl border border-line bg-canvas px-3.5 py-2 text-sm leading-relaxed text-ink placeholder:text-muted/80 transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:opacity-60 sm:px-4 sm:py-2.5 sm:text-base"
              />
              {recording && (
                <div
                  className="pointer-events-none absolute right-3 top-1/2 flex h-4 -translate-y-1/2 items-end gap-1"
                  aria-label="Recording"
                >
                  {[0, 120, 240, 80, 180].map((delay, i) => (
                    <span
                      key={i}
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-4 w-1 rounded-full bg-ochre animate-wave-bar"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Send Button */}
            <button
              type="submit"
              disabled={busy || recording || !inputText.trim()}
              aria-label={t(UI_TEXT.demo.sendBtn)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-3.5 text-sm font-semibold text-white shadow-md shadow-forest/20 transition-all hover:bg-forest/90 disabled:opacity-45 sm:h-11 sm:px-5"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="hidden sm:inline">{t(UI_TEXT.demo.sendBtn)}</span>
            </button>
          </form>

          {/* Compact 1-Line Privacy Consents + Collapsible Question Ideas (once conversation started) */}
          <div className="mt-2.5 space-y-2 border-t border-line/70 pt-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors select-none ${
                    consentSaveChat
                      ? "border-forest/45 bg-forest/10 text-forest"
                      : "border-line bg-canvas text-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={consentSaveChat}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setConsentSaveChat(next);
                      persistSessionStorage(sessionId, next && messages.length > 0);
                    }}
                    className="h-3.5 w-3.5 rounded accent-forest"
                  />
                  <span>{t(UI_TEXT.demo.consentChat)}</span>
                </label>

                <label
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors select-none ${
                    consentSaveAudio
                      ? "border-tealbrand/45 bg-tealbrand/10 text-tealbrand"
                      : "border-line bg-canvas text-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={consentSaveAudio}
                    onChange={(e) => setConsentSaveAudio(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-tealbrand"
                  />
                  <span>{t(UI_TEXT.demo.consentAudio)}</span>
                </label>

                <button
                  type="button"
                  aria-expanded={showConsentDetails}
                  onClick={() => setShowConsentDetails((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted transition-colors hover:text-forest"
                >
                  <Shield className="h-3 w-3 text-tealbrand" />
                  <span>{t(UI_TEXT.demo.privacyDetails)}</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${showConsentDetails ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  aria-expanded={showQuickIdeas}
                  onClick={() => setShowQuickIdeas((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    showQuickIdeas
                      ? "border-forest/45 bg-forest/10 text-forest"
                      : "border-line bg-canvas text-muted hover:border-forest/40 hover:text-ink"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-tealbrand" />
                  <span>{t(UI_TEXT.demo.questionIdeas)}</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${showQuickIdeas ? "rotate-180" : ""}`}
                  />
                </button>
              )}
            </div>

            {/* Collapsible Compact Scenario Chips once conversation has started */}
            {messages.length > 0 && showQuickIdeas && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-canvas/85 p-2.5 animate-fade-up">
                {DEMO_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy || recording}
                    onClick={() => {
                      setShowQuickIdeas(false);
                      handleSelectPreset(p);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>{t(p.label)}</span>
                    <ArrowUpRight className="h-3 w-3 text-muted" />
                  </button>
                ))}
              </div>
            )}

            {/* Collapsible Privacy Details */}
            {showConsentDetails && (
              <div className="space-y-2 rounded-xl border border-line bg-canvas/85 p-3 text-[11px] leading-relaxed text-muted animate-fade-up">
                <p>
                  <span className="font-semibold text-ink">{t(UI_TEXT.demo.consentChat)} :</span>{" "}
                  {t(UI_TEXT.demo.consentChatHint)}
                </p>
                <p className="flex items-start gap-1.5">
                  <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tealbrand" />
                  <span>
                    <span className="font-semibold text-ink">{t(UI_TEXT.demo.consentAudio)} :</span>{" "}
                    {t(UI_TEXT.demo.consentAudioNoClone)}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Options & Server Panel (closed by default) */}
      <details className="card-atom group text-xs">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-semibold text-muted transition-colors hover:text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-tealbrand" />
            <span>{t(UI_TEXT.demo.advancedServerTitle)}</span>
          </span>
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-4 border-t border-line px-4 py-4 sm:px-5">
          {/* Pivot Language + Session ID */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="pivot-lang-advanced" className="block font-semibold text-muted">
                {locale === "fr" ? "Langue pivot (détails techniques)" : "Pivot language (technical details)"}
              </label>
              <select
                id="pivot-lang-advanced"
                value={pivotLang}
                onChange={(e) => setPivotLang(e.target.value as "eng_Latn" | "fra_Latn")}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink focus:border-forest focus:outline-none"
              >
                <option value="eng_Latn">
                  {locale === "fr" ? "Anglais (eng_Latn · recommandé)" : "English (eng_Latn · recommended)"}
                </option>
                <option value="fra_Latn">
                  {locale === "fr" ? "Français (fra_Latn)" : "French (fra_Latn)"}
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-muted">
                {locale === "fr" ? "Identifiant de session" : "Session identifier"}
              </div>
              <div
                title={sessionId}
                className="flex h-[34px] items-center rounded-xl border border-line bg-canvas px-3 font-mono text-[11px] text-muted"
              >
                #{sessionId}
              </div>
            </div>
          </div>

          {/* Server Endpoint + Active Engines */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-line bg-canvas p-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-forest">
                <Plug className="h-3.5 w-3.5" />
                <span>{locale === "fr" ? "Adresse du serveur" : "Server endpoint"}</span>
              </div>
              <input
                type="url"
                value={projectApiUrl}
                onChange={(e) => setProjectApiUrl(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink focus:border-forest focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  void checkBackend(projectApiUrl, {
                    restoreSessionId: sessionId,
                    hadPersisted: consentSaveChat,
                  })
                }
                className="w-full rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest/90"
              >
                {locale === "fr" ? "Connecter" : "Connect"}
              </button>
            </div>

            <div className="space-y-1.5">
              {[
                [locale === "fr" ? "Transcription" : "Transcription", health?.engines.asr || "Open-Source Vocal"],
                [locale === "fr" ? "Traduction" : "Translation", health?.engines.translator || "NLLB LoRA CT2"],
                [locale === "fr" ? "Réponse" : "Answer", health?.engines.llm || "Qwen Q4"],
                [locale === "fr" ? "Génération audio" : "Audio generation", health?.engines.tts || "Simba ONNX"],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-2.5 py-1.5"
                >
                  <span className="font-semibold text-muted">{label}</span>
                  <span className="truncate font-mono text-[11px] font-semibold text-ink">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {health && (
            <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-muted">
              <span className="rounded-full border border-line bg-canvas px-2 py-0.5">
                multi_turn: {String(Boolean(health.multi_turn_chat))}
              </span>
              <span className="rounded-full border border-line bg-canvas px-2 py-0.5">
                {health.config_name}
              </span>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-muted">
            {locale === "fr"
              ? "Prototype R&D non commercial, indépendant du site. Les échanges anonymisés aident à corriger le pipeline et sont désactivables en 1 clic ; l'audio reste strictement opt-in (0 clonage)."
              : "Non-commercial R&D prototype, decoupled from the site. Anonymized exchanges help improve the pipeline (1-click opt-out); raw audio stays strictly opt-in (0 cloning)."}
          </p>
        </div>
      </details>
    </div>
  );
};
