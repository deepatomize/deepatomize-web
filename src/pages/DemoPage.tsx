import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Download,
  Info,
  Loader2,
  MessageSquarePlus,
  Mic,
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
  type HealthResponse,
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

function persistSessionStorage(sessionId: string, persistToLocal: boolean): void {
  if (typeof window === "undefined") return;
  try {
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
    default:
      return locale === "fr" ? "Réponse directe" : "Direct answer";
  }
}

function friendlyStageLabel(stage: string, locale: "fr" | "en"): string {
  switch (stage) {
    case "asr":
      return locale === "fr" ? "Transcription ASR" : "ASR Transcription";
    case "ttt_fwd":
      return locale === "fr" ? "Traduction (Lingala → pivot)" : "Translation (Lingala → pivot)";
    case "qa_llm":
      return locale === "fr" ? "Raisonnement Agent (LLM)" : "Agent Reasoning (LLM)";
    case "qa_tools":
      return locale === "fr" ? "Outils externes / locaux" : "Local / Web tools";
    case "speech_reformat":
      return locale === "fr" ? "Adaptation orale" : "Spoken formatting";
    case "ttt_bwd":
      return locale === "fr" ? "Traduction orale (pivot → Lingala)" : "Spoken translation (pivot → Lingala)";
    case "ttt_bwd_display":
      return locale === "fr" ? "Traduction complète (pivot → Lingala)" : "Full translation (pivot → Lingala)";
    case "tts":
      return locale === "fr" ? "Synthèse vocale TTS" : "TTS Synthesis";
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

function sessionTurnsToMessages(turns: SessionTurn[], apiBase: string, persisted: boolean): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const turn of turns) {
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
    out.push({
      id: `hist_a_${turn.turn_index}`,
      role: "assistant",
      createdAt: ts,
      pendingStage: null,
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
      audioUrl: resolvedAudio,
      audioDownloadName: turn.audio_filename || `reponse_lingala_t${turn.turn_index}.wav`,
    });
  }
  return out;
}

const ChatAudioPlayer: React.FC<{
  src: string;
  downloadName: string;
  isPresetSample?: boolean;
  locale: "fr" | "en";
  onRegenerate?: () => void;
  regenerating?: boolean;
}> = ({ src, downloadName, isPresetSample, locale, onRegenerate, regenerating }) => {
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

        <a
          href={src}
          download={downloadName}
          title={locale === "fr" ? "Télécharger l'audio" : "Download audio"}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-forest hover:text-forest"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{isPresetSample ? "MP3" : "WAV"}</span>
        </a>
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
  locale: "fr" | "en";
}> = ({ activeStage, startedFromVoice, locale }) => {
  const { t } = useI18n();
  if (!activeStage) return null;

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
  const [projectApiUrl, setProjectApiUrl] = useState<string>(SITE_CONFIG.lingalaApiUrl);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [manifest, setManifest] = useState<LiveProjectManifest | null>(null);
  const [backendLive, setBackendLive] = useState<boolean>(false);
  const [checkingHealth, setCheckingHealth] = useState<boolean>(true);
  const [restoringSession, setRestoringSession] = useState<boolean>(false);

  // Advanced options bar (pivot language)
  const [showAdvancedOpts, setShowAdvancedOpts] = useState<boolean>(false);
  const [pivotLang, setPivotLang] = useState<"eng_Latn" | "fra_Latn">("eng_Latn");

  // Two clear sharing preferences:
  // - Anonymized text exchanges: ON by default (prominently highlighted, 1-click opt-out)
  // - Raw voice audio: OFF by default (explicit opt-in + zero-cloning guarantee)
  const [consentSaveAudio, setConsentSaveAudio] = useState<boolean>(false);
  const [consentSaveChat, setConsentSaveChat] = useState<boolean>(true);
  const [showMobileConsentDetails, setShowMobileConsentDetails] = useState<boolean>(false);

  // Empty-state example dropdown
  const [showAllPresets, setShowAllPresets] = useState<boolean>(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [regeneratingAudioId, setRegeneratingAudioId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Voice recording state + live timer
  const [recording, setRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordTickRef = useRef<number | null>(null);
  const discardNextRecordingRef = useRef<boolean>(false);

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
            const hydrated = sessionTurnsToMessages(sess.turns, targetUrl, sess.persisted);
            setMessages(hydrated);
            if (sess.pivot_lang === "eng_Latn" || sess.pivot_lang === "fra_Latn") {
              setPivotLang(sess.pivot_lang);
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
      contributionId?: number | null;
    }
  ) => {
    const currentSid = sessionId;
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
        apiBase: projectApiUrl,
      });

      if (conversationVersionRef.current !== version) return;

      const activeSid = r.session_id && isValidSessionId(r.session_id) ? r.session_id : currentSid;
      if (activeSid !== sessionId) {
        setSessionId(activeSid);
      }
      persistSessionStorage(activeSid, Boolean(r.persisted));

      const mainLn = (r.display_answer_ln || r.final_ln_text || "").trim();
      const spokenLn = (r.final_ln_text || r.display_answer_ln || "").trim();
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
        pendingStage: spokenLn ? "tts" : null,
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
        suggestedFollowUpLn: (r.suggested_follow_up_ln || "").trim() || undefined,
        suggestedFollowUpPivot: (r.suggested_follow_up_pivot || "").trim() || undefined,
      }));

      if (spokenLn) {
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
                ? `Synthèse vocale indisponible : ${msg}`
                : `Voice synthesis unavailable: ${msg}`,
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

  const handleSendText = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || busy) return;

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

    const version = conversationVersionRef.current;
    const now = new Date().toISOString();
    const userMsg: UserChatMessage = {
      id: makeMessageId("u"),
      role: "user",
      text: clean,
      createdAt: now,
    };
    const assistantId = makeMessageId("a");
    const placeholderAssistant: AssistantChatMessage = {
      id: assistantId,
      role: "assistant",
      createdAt: now,
      pendingStage: "agent",
      startedFromVoice: false,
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
    setBusy(true);
    try {
      await executeAgentAndTts(clean, assistantId, version);
    } finally {
      if (conversationVersionRef.current === version) {
        setBusy(false);
      }
    }
  };

  const handleAudioBlob = async (blob: Blob) => {
    setErrorMsg(null);
    if (!backendLive) {
      setErrorMsg(
        locale === "fr"
          ? "Le serveur vocal est en veille : sélectionnez un exemple ci-dessous ou connectez l'API locale pour utiliser le micro."
          : "The voice server is sleeping: pick an example below or connect the local API to use the microphone."
      );
      return;
    }

    const version = conversationVersionRef.current;
    const now = new Date().toISOString();
    const assistantId = makeMessageId("a");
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
    setBusy(true);

    try {
      const tRes = await transcribeAudio(blob, {
        filename: "mic_recording.webm",
        consentSaveAudio,
        sessionId,
        apiBase: projectApiUrl,
      });

      if (conversationVersionRef.current !== version) return;

      const transcribed = (tRes.text || "").trim();
      if (!transcribed) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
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

      setMessages((prev) => {
        const next: ChatMessage[] = [];
        for (const item of prev) {
          if (item.id === assistantId && item.role === "assistant") {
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
        contributionId: tRes.contribution_id ?? null,
      });
    } catch (err) {
      if (conversationVersionRef.current !== version) return;
      const msg = err instanceof Error ? err.message : String(err);
      updateAssistantMessage(assistantId, version, (prev) => ({
        ...prev,
        pendingStage: null,
        error: msg,
      }));
    } finally {
      if (conversationVersionRef.current === version) {
        setBusy(false);
      }
    }
  };

  const toggleRecording = async () => {
    if (recording) {
      clearRecordTimers();
      mediaRecRef.current?.stop();
      setRecording(false);
      return;
    }

    if (busy) return;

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

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      discardNextRecordingRef.current = false;
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        clearRecordTimers();
        if (discardNextRecordingRef.current) {
          discardNextRecordingRef.current = false;
          return;
        }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 0) {
          void handleAudioBlob(blob);
        }
      };
      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
      setRecordSeconds(0);
      setErrorMsg(null);
      recordTickRef.current = window.setInterval(() => {
        setRecordSeconds((s) => Math.min(MAX_RECORD_SECONDS, s + 1));
      }, 1000);
      recordTimerRef.current = window.setTimeout(() => {
        if (rec.state === "recording") {
          rec.stop();
          setRecording(false);
        }
      }, MAX_RECORD_SECONDS * 1000);
    } catch (err) {
      setErrorMsg(
        locale === "fr"
          ? `Accès micro refusé : ${err instanceof Error ? err.message : String(err)}`
          : `Microphone permission denied: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  };

  const resetChatView = () => {
    conversationVersionRef.current += 1;

    if (recording) {
      clearRecordTimers();
      discardNextRecordingRef.current = true;
      mediaRecRef.current?.stop();
      setRecording(false);
    }

    const freshSid = generateSessionId();
    setMessages([]);
    setErrorMsg(null);
    setInputText("");
    setBusy(false);
    setSessionId(freshSid);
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
    if (busy) return;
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
    const textToSpeak = (msg.finalLnText || msg.mainTextLn || "").trim();
    if (!textToSpeak || !backendLive || regeneratingAudioId) return;
    setRegeneratingAudioId(msg.id);
    const version = conversationVersionRef.current;
    try {
      const s = await synthesizeText(textToSpeak, {
        sessionId,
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

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Compact Atmospheric Hero Banner */}
      <div className="band-sovereign bg-dot-grid-hero relative overflow-hidden rounded-3xl p-4 text-white shadow-lg sm:px-6 sm:py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <AssistantAvatar size="md" active={busy || recording} className="mt-0.5 hidden sm:inline-flex" />
            <div className="space-y-1.5">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
                <span className="rounded-full bg-[#3B82F6]/25 px-3 py-0.5 text-[#93C5FD] ring-1 ring-[#3B82F6]/45">
                  Sprint 1 · Lingala V1.3
                </span>
                <span className="rounded-full bg-[#FBBF24]/15 px-3 py-0.5 text-[#FDE68A] ring-1 ring-[#FBBF24]/40">
                  {locale === "fr" ? "Prochaine étape : Fang V2" : "Next step: Fang V2"}
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                {t(UI_TEXT.demo.title)}
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-base">
                {t(UI_TEXT.demo.subtitle)}
              </p>
            </div>
          </div>

          {/* Live Status Pill + Refresh */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:shrink-0 lg:self-center">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                backendLive
                  ? "border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#A5F3FC]"
                  : "border-[#FBBF24]/45 bg-[#FBBF24]/15 text-[#FDE68A]"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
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
                    ? "Connexion / réveil GPU..."
                    : "Connecting / waking GPU..."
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingHealth ? "animate-spin" : ""}`} />
              <span>{locale === "fr" ? "Actualiser" : "Refresh"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Offline Banner when backend is sleeping */}
      {!backendLive && !checkingHealth && (
        <div className="flex items-start gap-3 rounded-2xl border border-ochre/40 bg-ochre/5 px-4 py-3 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
          <p className="text-muted">{t(UI_TEXT.demo.offlineHint)}</p>
        </div>
      )}

      {/* 2-Column Modern Chat Workspace (Wide Chat Left + Sticky Rail Right on lg+) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Main Multi-Turn Chat Shell */}
        <div className="card-atom flex min-w-0 flex-col overflow-hidden lg:col-span-8 xl:col-span-9">
        {/* Chat Toolbar */}
        <div className="border-b border-line bg-surface px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Branded Assistant Identity + Turn Count */}
            <div className="flex flex-wrap items-center gap-2.5">
              <AssistantAvatar size="sm" active={busy} />
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold">
                    <span className="text-forest">Deep</span>
                    <span className="text-tealbrand">Atomize</span>{" "}
                    <span className="text-ink">Lingala</span>
                  </span>
                  {userTurnsCount > 0 && (
                    <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] font-medium text-muted">
                      {userTurnsCount}{" "}
                      {locale === "fr"
                        ? userTurnsCount > 1
                          ? "tours"
                          : "tour"
                        : userTurnsCount > 1
                        ? "turns"
                        : "turn"}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-muted">
                  {restoringSession
                    ? locale === "fr"
                      ? "Reprise de la session..."
                      : "Restoring session..."
                    : busy
                    ? locale === "fr"
                      ? "Traitement en cours..."
                      : "Processing..."
                    : locale === "fr"
                    ? "Voix & Texte · Conversation continue"
                    : "Voice & Text · Continuous thread"}
                </div>
              </div>
            </div>

            {/* Right: Mobile Options + New Conversation + Delete */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAdvancedOpts((v) => !v)}
                aria-expanded={showAdvancedOpts}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors lg:hidden ${
                  showAdvancedOpts
                    ? "border-forest/50 bg-forest/10 text-forest"
                    : "border-line bg-canvas text-muted hover:border-forest/40 hover:text-ink"
                }`}
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{locale === "fr" ? "Options" : "Options"}</span>
              </button>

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

          {showAdvancedOpts && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs lg:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="pivot-lang-select" className="font-semibold text-muted">
                  {locale === "fr" ? "Langue pivot (explication technique) :" : "Pivot language (technical explanation):"}
                </label>
                <select
                  id="pivot-lang-select"
                  value={pivotLang}
                  onChange={(e) => setPivotLang(e.target.value as "eng_Latn" | "fra_Latn")}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink focus:border-forest focus:outline-none"
                >
                  <option value="eng_Latn">
                    {locale === "fr" ? "Anglais (eng_Latn · recommandé)" : "English (eng_Latn · recommended)"}
                  </option>
                  <option value="fra_Latn">
                    {locale === "fr" ? "Français (fra_Latn)" : "French (fra_Latn)"}
                  </option>
                </select>
              </div>
              <span className="font-mono text-[11px] text-muted">
                session: {sessionId.slice(0, 14)}…
              </span>
            </div>
          )}
        </div>

        {/* Scrollable Chat Thread */}
        <div
          ref={chatScrollRef}
          className="h-[58vh] min-h-[360px] max-h-[540px] space-y-5 overflow-y-auto bg-canvas/70 px-3.5 py-4 sm:h-[520px] sm:max-h-none sm:px-6 sm:py-5 xl:h-[580px]"
        >
          {messages.length === 0 ? (
            /* Clean Centered Empty State — Branded Avatar Always Visible + Compact Preset Dropdown */
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-start space-y-4 py-2 text-center sm:justify-center sm:space-y-5">
              <div className="flex flex-col items-center space-y-3">
                <AssistantAvatar size="lg" active />
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                    {locale === "fr"
                      ? "Mbote ! Parlons ou écrivons en Lingala"
                      : "Mbote! Let's speak or write in Lingala"}
                  </h2>
                  <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted">
                    {locale === "fr"
                      ? "Cliquez sur Parler, écrivez votre question ci-dessous ou choisissez un exemple. L'assistant garde le fil pour vos relances."
                      : "Click Speak, type your question below, or pick an example. The assistant keeps context for follow-ups."}
                  </p>
                </div>
              </div>

              {/* Simplified Starter Row: 3 compact pills + Collapsible Dropdown for all 7 scenarios */}
              <div className="w-full space-y-2.5">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {DEMO_PRESETS.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={busy}
                      onClick={() => handleSelectPreset(p)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-forest hover:text-forest disabled:opacity-50 sm:text-sm"
                    >
                      <span>{t(p.label)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-expanded={showAllPresets}
                    onClick={() => setShowAllPresets((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      showAllPresets
                        ? "border-forest/50 bg-forest/10 text-forest"
                        : "border-line bg-canvas text-muted hover:border-forest/50 hover:text-ink"
                    }`}
                  >
                    <span>
                      {locale === "fr"
                        ? `Tous les scénarios (${DEMO_PRESETS.length})`
                        : `All scenarios (${DEMO_PRESETS.length})`}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showAllPresets ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>

                {showAllPresets && (
                  <div className="mx-auto max-w-xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface text-left shadow-md animate-fade-up">
                    {DEMO_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setShowAllPresets(false);
                          handleSelectPreset(p);
                        }}
                        className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-canvas disabled:opacity-50"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-ink group-hover:text-forest sm:text-sm">
                              {t(p.label)}
                            </span>
                            <span className="font-mono text-[10px] font-medium text-tealbrand">
                              {t(p.personaTag)}
                            </span>
                          </div>
                          <p className="truncate text-xs italic text-muted">« {p.inputLn} »</p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted group-hover:text-forest" />
                      </button>
                    ))}
                  </div>
                )}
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

                    <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-md border border-line bg-surface p-3.5 shadow-sm sm:p-4">
                      {/* Assistant Header Row */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold">
                            <span className="text-forest">Deep</span>
                            <span className="text-tealbrand">Atomize</span>
                          </span>
                          {msg.turnIndex && (
                            <span className="rounded-full bg-canvas px-2 py-0.5 font-mono text-[10px] font-medium text-muted">
                              {locale === "fr" ? `Tour ${msg.turnIndex}` : `Turn ${msg.turnIndex}`}
                            </span>
                          )}
                        </div>
                        {msg.mainTextLn && !msg.pendingStage && (
                          <button
                            type="button"
                            onClick={() => void handleCopyText(msg.id, msg.mainTextLn)}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-muted transition-colors hover:border-forest/50 hover:text-forest"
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
                          locale={locale}
                        />
                      )}

                      {/* Main Lingala Answer */}
                      {msg.mainTextLn ? (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">
                          {msg.mainTextLn}
                        </p>
                      ) : !msg.pendingStage && !msg.error ? (
                        <p className="text-sm italic text-muted">—</p>
                      ) : null}

                      {/* Inline Error */}
                      {msg.error && (
                        <div className="flex items-start gap-2 rounded-xl border border-ochre/45 bg-ochre/10 px-3 py-2 text-xs text-ochre">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{msg.error}</span>
                        </div>
                      )}

                      {/* Integrated Audio Player */}
                      {msg.audioUrl ? (
                        <ChatAudioPlayer
                          key={msg.audioUrl}
                          src={msg.audioUrl}
                          downloadName={msg.audioDownloadName || "reponse_lingala.wav"}
                          isPresetSample={msg.isPresetSample}
                          locale={locale}
                          onRegenerate={
                            backendLive && !msg.isPresetSample
                              ? () => void handleRegenerateAudio(msg)
                              : undefined
                          }
                          regenerating={regeneratingAudioId === msg.id}
                        />
                      ) : msg.pendingStage === "tts" ? (
                        <div className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-canvas px-3 py-2 text-xs text-muted">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-tealbrand" />
                          <span>
                            {locale === "fr"
                              ? "Génération de l'audio Lingala en cours..."
                              : "Generating Lingala audio..."}
                          </span>
                        </div>
                      ) : null}

                      {/* Discrete Metadata Badges */}
                      {!msg.pendingStage && (msg.qaRoute || msg.totalLatencyMs > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] text-muted">
                          {msg.qaRoute && (
                            <span
                              title={friendlyRouteLabel(msg.qaRoute, locale)}
                              className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2.5 py-0.5 font-mono font-medium text-ink"
                            >
                              <span>{friendlyRouteLabel(msg.qaRoute, locale)}</span>
                              <span className="text-muted">({msg.qaRoute})</span>
                            </span>
                          )}

                          {msg.totalLatencyMs > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2 py-0.5 font-mono">
                              <Clock className="h-3 w-3 text-tealbrand" />
                              <span>{formatDurationMs(msg.totalLatencyMs)}</span>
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
                        </div>
                      )}

                      {/* Collapsible Technical Details Drawer */}
                      {!msg.pendingStage && hasDrawerContent && (
                        <details className="group rounded-xl border border-line bg-canvas/85 text-xs">
                          <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 font-semibold text-muted transition-colors hover:text-ink">
                            <span className="inline-flex items-center gap-1.5">
                              <Activity className="h-3.5 w-3.5 text-tealbrand" />
                              <span>{t(UI_TEXT.demo.techDetails)}</span>
                            </span>
                            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                          </summary>

                          <div className="space-y-3 border-t border-line px-3 py-3">
                            {(msg.tttFwdText || msg.displayAnswerPivot) && (
                              <div className="space-y-2">
                                {msg.tttFwdText && (
                                  <div>
                                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                                      {locale === "fr" ? "Question traduite (pivot)" : "Translated question (pivot)"}
                                    </div>
                                    <p className="mt-0.5 italic text-ink">{msg.tttFwdText}</p>
                                  </div>
                                )}
                                {msg.displayAnswerPivot && (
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
                title={latestFollowUp.pivot || latestFollowUp.ln}
                onClick={() => void handleSendText(latestFollowUp.ln)}
                className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-forest/35 bg-surface px-3 py-1 text-left font-medium text-ink transition-colors hover:border-forest hover:text-forest"
              >
                <Sparkles className="h-3 w-3 shrink-0 text-tealbrand" />
                <span className="truncate">{latestFollowUp.ln}</span>
              </button>
            </div>
          </div>
        )}

        {/* Offline Quick Examples Strip (compact single scrollable row when offline) */}
        {!backendLive && messages.length > 0 && (
          <div className="border-t border-line bg-canvas/70 px-3 py-1.5 sm:px-6">
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[11px]">
              <span className="shrink-0 font-semibold text-muted">
                {locale === "fr" ? "Exemples :" : "Examples:"}
              </span>
              {DEMO_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 font-medium text-ink transition-colors hover:border-forest hover:text-forest"
                >
                  {t(p.label)}
                </button>
              ))}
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

        {/* Bottom Composer + Compact 2-Column Option A Privacy Panel */}
        <div className="border-t border-line bg-surface px-3 py-3 sm:px-6 sm:py-3.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendText(inputText);
            }}
            className="flex items-end gap-2 sm:gap-2.5"
          >
            {/* Clear Voice Button with Live Timer */}
            <button
              type="button"
              onClick={() => void toggleRecording()}
              disabled={busy}
              aria-label={recording ? t(UI_TEXT.demo.recordStop) : t(UI_TEXT.demo.recordStart)}
              title={
                recording
                  ? locale === "fr"
                    ? "Arrêter l'enregistrement"
                    : "Stop recording"
                  : locale === "fr"
                  ? "Enregistrer votre voix en Lingala (max 15 s)"
                  : "Record your voice in Lingala (max 15 s)"
              }
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white shadow-md transition-all disabled:opacity-50 sm:h-11 sm:gap-2 sm:px-4 sm:text-sm ${
                recording
                  ? "bg-ochre ring-4 ring-ochre/30"
                  : "bg-gradient-to-br from-forest to-tealbrand hover:brightness-105"
              } ${!backendLive ? "opacity-75" : ""}`}
            >
              {recording ? <Square className="h-4 w-4 shrink-0" /> : <Mic className="h-4 w-4 shrink-0" />}
              <span className={recording ? "inline font-mono text-xs" : "hidden sm:inline"}>
                {recording ? formatTimer(recordSeconds) : t(UI_TEXT.demo.recordStart)}
              </span>
            </button>

            {/* Elevated Textarea Input */}
            <div className="relative min-w-0 flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={handleTextareaChange}
                onKeyDown={handleTextareaKeyDown}
                disabled={busy || recording}
                placeholder={
                  recording
                    ? locale === "fr"
                      ? `Enregistrement (${formatTimer(recordSeconds)} / 0:${MAX_RECORD_SECONDS})... cliquez sur Stop`
                      : `Recording (${formatTimer(recordSeconds)} / 0:${MAX_RECORD_SECONDS})... click Stop`
                    : t(UI_TEXT.demo.inputPlaceholder)
                }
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

          {/* Ultra-Compact Sharing Preferences Strip (Mobile / Tablet only — Laptop/Desktop uses Sticky Right Rail with full details) */}
          <div className="mt-2.5 space-y-2 border-t border-line/70 pt-2.5 text-xs lg:hidden">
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
              </div>

              <button
                type="button"
                aria-expanded={showMobileConsentDetails}
                onClick={() => setShowMobileConsentDetails((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-muted transition-colors hover:text-forest"
              >
                <span>{locale === "fr" ? "Détails" : "Details"}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showMobileConsentDetails ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            {showMobileConsentDetails && (
              <div className="space-y-2 rounded-2xl border border-line bg-canvas/85 p-3 text-[11px] leading-relaxed text-muted animate-fade-up">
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

        {/* ===================================================================
            STICKY RIGHT CONTROL & SCENARIOS RAIL (Desktop lg+ · Stacked on Mobile)
        =================================================================== */}
        <aside className="rail-scroll w-full min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-4 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-1 xl:col-span-3">
          {/* 1. Privacy & Sharing Preferences (Highlighted for Desktop Visibility) */}
          <div className="card-atom hidden space-y-3 p-4 lg:block">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                <Shield className="h-3.5 w-3.5 text-tealbrand" />
                <span>{locale === "fr" ? "Confidentialité" : "Privacy & Sharing"}</span>
              </div>
              <span className="font-mono text-[10px] text-muted" title={sessionId}>
                #{sessionId.slice(0, 10)}
              </span>
            </div>

            {/* Anonymized chat exchanges — ON by default */}
            <div
              className={`rounded-2xl border p-3 transition-colors ${
                consentSaveChat ? "border-forest/45 bg-forest/5" : "border-line bg-canvas/80"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-2.5 text-xs select-none">
                <input
                  type="checkbox"
                  checked={consentSaveChat}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setConsentSaveChat(next);
                    persistSessionStorage(sessionId, next && messages.length > 0);
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-line accent-forest"
                />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-ink">{t(UI_TEXT.demo.consentChat)}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        consentSaveChat
                          ? "border-forest/40 bg-forest/15 text-forest"
                          : "border-line bg-surface text-muted"
                      }`}
                    >
                      {consentSaveChat
                        ? t(UI_TEXT.demo.consentChatActiveBadge)
                        : t(UI_TEXT.demo.consentChatOffBadge)}
                    </span>
                  </span>
                  <span className="block text-[11px] leading-relaxed text-muted">
                    {t(UI_TEXT.demo.consentChatHint)}
                  </span>
                </span>
              </label>
            </div>

            {/* Raw voice audio — OFF by default */}
            <div
              className={`rounded-2xl border p-3 transition-colors ${
                consentSaveAudio ? "border-tealbrand/45 bg-tealbrand/5" : "border-line bg-canvas/60"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-2.5 text-xs select-none">
                <input
                  type="checkbox"
                  checked={consentSaveAudio}
                  onChange={(e) => setConsentSaveAudio(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-line accent-tealbrand"
                />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-medium text-ink">{t(UI_TEXT.demo.consentAudio)}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        consentSaveAudio
                          ? "border-tealbrand/40 bg-tealbrand/15 text-tealbrand"
                          : "border-line bg-surface text-muted"
                      }`}
                    >
                      {consentSaveAudio
                        ? t(UI_TEXT.demo.consentChatActiveBadge)
                        : t(UI_TEXT.demo.consentChatOffBadge)}
                    </span>
                  </span>
                  <span className="block text-[11px] leading-relaxed text-muted">
                    {t(UI_TEXT.demo.consentAudioNoClone)}
                  </span>
                </span>
              </label>
            </div>

            {/* Pivot Language Control */}
            <div className="space-y-1 border-t border-line pt-2.5 text-xs">
              <label htmlFor="pivot-lang-desktop" className="block font-semibold text-muted">
                {locale === "fr" ? "Langue pivot (détails techniques)" : "Pivot language (tech details)"}
              </label>
              <select
                id="pivot-lang-desktop"
                value={pivotLang}
                onChange={(e) => setPivotLang(e.target.value as "eng_Latn" | "fra_Latn")}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink focus:border-forest focus:outline-none"
              >
                <option value="eng_Latn">
                  {locale === "fr" ? "Anglais (eng_Latn · recommandé)" : "English (eng_Latn · recommended)"}
                </option>
                <option value="fra_Latn">
                  {locale === "fr" ? "Français (fra_Latn)" : "French (fra_Latn)"}
                </option>
              </select>
            </div>
          </div>

          {/* 2. Always-Accessible Quick Scenarios */}
          <div className="card-atom space-y-2.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                <Sparkles className="h-3.5 w-3.5 text-forest" />
                <span>
                  {locale === "fr"
                    ? `Scénarios rapides (${DEMO_PRESETS.length})`
                    : `Quick scenarios (${DEMO_PRESETS.length})`}
                </span>
              </div>
              <span className="font-mono text-[10px] text-tealbrand">1-clic</span>
            </div>

            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
              {DEMO_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleSelectPreset(p)}
                  className="group flex w-full items-start justify-between gap-2 rounded-xl border border-line bg-canvas/75 px-3 py-2 text-left transition-all hover:border-forest/50 hover:bg-surface disabled:opacity-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-ink group-hover:text-forest">
                        {t(p.label)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] italic text-muted">« {p.inputLn} »</p>
                  </div>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted group-hover:text-forest" />
                </button>
              ))}
            </div>
          </div>

          {/* 3. Collapsible Server, Active Engines & Transparency */}
          <details className="card-atom p-4 text-xs">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-tealbrand" />
                <span>{t(UI_TEXT.demo.obsTitle)}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </summary>

            <div className="mt-3.5 space-y-3">
              <div className="space-y-1.5 rounded-xl border border-line bg-canvas p-3">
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
                  className="w-full rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest/90"
                >
                  {locale === "fr" ? "Connecter" : "Connect"}
                </button>
              </div>

              <div className="space-y-1.5">
                {[
                  [locale === "fr" ? "ASR" : "ASR", health?.engines.asr || "Open-Source Vocal"],
                  [locale === "fr" ? "Traduction" : "Translation", health?.engines.translator || "NLLB LoRA CT2"],
                  [locale === "fr" ? "Agent" : "Agent", health?.engines.llm || "Qwen Q4"],
                  [locale === "fr" ? "TTS" : "TTS", health?.engines.tts || "Simba ONNX"],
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
        </aside>
      </div>
    </div>
  );
};
