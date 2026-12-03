"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Brain, Cpu, MessageSquare, Search, Send, X, Zap } from "lucide-react";

/* ── Config ─────────────────────────────────────────── */

const STORAGE_KEY = "portfolio-chat-session";
const SESSION_ID_KEY = "portfolio-chat-session-id";
const MAX_MESSAGES = 10;
const MAX_CHARACTERS = 10_000;
const CONTACT_EMAIL = "ahmadrifka@gmail.com";

const STARTER_CHIPS = [
  "What's your tech stack?",
  "Tell me about your AI engineering experience",
  "What did you build at Jago?",
  "Are you open to new opportunities?",
] as const;

/* ── Types ──────────────────────────────────────────── */

type Role = "user" | "assistant" | "system";
type PipelineStep = "embedding" | "retrieving" | "building" | "streaming";

interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
  cost: number;
}

interface RetrievedChunk {
  title: string;
  section: string;
  score: number;
}

interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  tokens?: TokenUsage;
  retrievedChunks?: RetrievedChunk[];
  error?: boolean;
}

type StreamEvent = { type: "retrieval" | "token" | "done" | "error"; [key: string]: unknown };

/* ── Helpers ────────────────────────────────────────── */

const uid = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function createSessionId(): string {
  try {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return `chat_${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
  } catch {
    return `chat_${uid()}${uid()}`;
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** Parses whatever the API sends into a normalised TokenUsage, or null. */
function parseUsage(raw: unknown): TokenUsage | null {
  const src = asRecord(raw);
  if (!src) return null;

  const prompt = [src.prompt, src.promptTokens, src.prompt_tokens, src.input, src.inputTokens].find(isFiniteNumber);
  const completion = [src.completion, src.completionTokens, src.completion_tokens, src.output, src.outputTokens].find(isFiniteNumber);
  const explicitTotal = [src.total, src.totalTokens, src.total_tokens].find(isFiniteNumber);

  const p = prompt ?? 0;
  const c = completion ?? 0;
  const total = explicitTotal ?? p + c;
  const cost = [src.cost, src.totalCost, src.total_cost].find(isFiniteNumber) ?? 0;

  if (prompt === undefined && completion === undefined && explicitTotal === undefined && cost === 0) return null;
  return { prompt: p, completion: c, total, cost };
}

function parseChunks(raw: unknown): RetrievedChunk[] | null {
  if (!Array.isArray(raw)) return null;

  return raw
    .map((entry) => {
      if (typeof entry === "string") {
        return entry.trim() ? { title: entry.trim(), section: "", score: 0 } : null;
      }

      const rec = asRecord(entry);
      if (!rec) return null;

      const meta = asRecord(rec.metadata);
      const title = asString(rec.title) ?? asString(meta?.title) ?? asString(rec.id);
      if (!title) return null;

      return {
        title,
        section: asString(rec.section) ?? asString(meta?.section) ?? asString(meta?.category) ?? "",
        score: [rec.score, rec.similarity].find(isFiniteNumber) ?? 0,
      };
    })
    .filter((c): c is RetrievedChunk => c !== null);
}

const formatTokens = (n: number) => n.toLocaleString("en-US");

function formatCost(cost: number): string {
  if (!cost) return "$0.0000";
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  if (cost < 1) return `$${cost.toFixed(3)}`;
  return `$${cost.toFixed(2)}`;
}

const stripCost = (cost: number) =>
  Math.round(cost * 1_000_000) / 1_000_000; // kills float drift from summing

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Sequenced step delays; skipped instantly for users who prefer reduced motion. */
function makePacer() {
  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (ms: number) => (reduced ? Promise.resolve() : sleep(ms));
}

/* ── Persistence ────────────────────────────────────── */

interface PersistedSession {
  messages: ChatMessage[];
  sessionTokens: { total: number; cost: number };
}

function isValidMessage(value: unknown): value is ChatMessage {
  const rec = asRecord(value);
  return (
    !!rec &&
    typeof rec.id === "string" &&
    typeof rec.content === "string" &&
    (rec.role === "user" || rec.role === "assistant" || rec.role === "system")
  );
}

function loadSession(): PersistedSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = asRecord(JSON.parse(raw));
    if (!parsed) return null;

    const messages = Array.isArray(parsed.messages) ? parsed.messages.filter(isValidMessage) : [];
    const tokens = asRecord(parsed.sessionTokens);

    return {
      messages,
      sessionTokens: {
        total: tokens && isFiniteNumber(tokens.total) ? tokens.total : 0,
        cost: tokens && isFiniteNumber(tokens.cost) ? tokens.cost : 0,
      },
    };
  } catch {
    return null;
  }
}

function saveSession(session: PersistedSession | null) {
  try {
    if (!session || session.messages.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    /* storage full or disabled — chat still works for this visit */
  }
}

/* ── Pipeline definition ────────────────────────────── */

const PIPELINE_STEPS: { key: PipelineStep; label: string; Icon: typeof Zap }[] = [
  { key: "embedding", label: "Embedding query", Icon: Zap },
  { key: "retrieving", label: "Retrieving from knowledge base", Icon: Search },
  { key: "building", label: "Building context prompt", Icon: Brain },
  { key: "streaming", label: "Generating response", Icon: Cpu },
];

const stepState = (step: PipelineStep, current: PipelineStep | null): "pending" | "active" | "done" => {
  if (!current) return "pending";
  const order = PIPELINE_STEPS.map((s) => s.key);
  const stepIndex = order.indexOf(step);
  const currentIndex = order.indexOf(current);
  if (stepIndex < currentIndex) return "done";
  if (stepIndex === currentIndex) return "active";
  return "pending";
};

/* ── Component ──────────────────────────────────────── */

export default function Chat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<PipelineStep | null>(null);
  const [sessionTokens, setSessionTokens] = useState({ total: 0, cost: 0 });
  const [sessionId, setSessionId] = useState<string>("");
  const [messageCount, setMessageCount] = useState(0);
  const [liveChunks, setLiveChunks] = useState<RetrievedChunk[]>([]);
  const [isDarkBackground, setIsDarkBackground] = useState(true);

  const messagesRef = useRef<ChatMessage[]>([]);
  const sessionTokensRef = useRef({ total: 0, cost: 0 });
  const sessionIdRef = useRef("");
  const liveChunkRef = useRef<RetrievedChunk[]>([]);
  const hydratedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const messagesRemaining = Math.max(0, MAX_MESSAGES - messageCount);
  const canSend = !isLoading && input.trim().length > 0 && messagesRemaining > 0;

  /* ── Mount: hydrate session ───────────────────────── */
  useEffect(() => {
    let storedId = "";
    try {
      storedId = window.localStorage.getItem(SESSION_ID_KEY) ?? "";
    } catch {
      /* storage unavailable */
    }

    if (!storedId) {
      storedId = createSessionId();
      try {
        window.localStorage.setItem(SESSION_ID_KEY, storedId);
      } catch {
        /* ignore */
      }
    }
    sessionIdRef.current = storedId;
    setSessionId(storedId);

    const saved = loadSession();
    if (saved) {
      messagesRef.current = saved.messages;
      sessionTokensRef.current = saved.sessionTokens;
      setMessages(saved.messages);
      setSessionTokens(saved.sessionTokens);
      setMessageCount(saved.messages.filter((m) => m.role === "user").length);
    }

    hydratedRef.current = true;

    return () => abortRef.current?.abort();
  }, []);

  /* ── Persist after every exchange ─────────────────── */
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveSession({ messages, sessionTokens });
  }, [messages, sessionTokens]);

  /* ── Autoscroll ───────────────────────────────────── */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, pipelineStep, liveChunks]);

  /* ── Focus input on open ──────────────────────────── */
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 220);
    return () => clearTimeout(t);
  }, [isOpen]);

  /* ── External CTA opens the same floating chat ─────── */
  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener("portfolio-chat:open", openChat);
    return () => window.removeEventListener("portfolio-chat:open", openChat);
  }, []);

  /* ── Match chat panel to the page section behind it ── */
  useEffect(() => {
    const updateBackground = () => {
      const chatAnchorY = window.innerHeight - 48;
      const isLightSection = Array.from(
        document.querySelectorAll<HTMLElement>(".section-light"),
      ).some((section) => {
        const bounds = section.getBoundingClientRect();
        return chatAnchorY >= bounds.top && chatAnchorY < bounds.bottom;
      });
      setIsDarkBackground(!isLightSection);
    };

    updateBackground();
    window.addEventListener("scroll", updateBackground, { passive: true });
    window.addEventListener("resize", updateBackground);
    return () => {
      window.removeEventListener("scroll", updateBackground);
      window.removeEventListener("resize", updateBackground);
    };
  }, []);

  /* ── Escape closes ────────────────────────────────── */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  /* ── Message mutation helpers ─────────────────────── */

  const commitMessages = useCallback((next: ChatMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const updateAssistant = useCallback(
    (id: string, patch: (msg: ChatMessage) => ChatMessage) => {
      const next = messagesRef.current.map((m) => (m.id === id ? patch(m) : m));
      commitMessages(next);
    },
    [commitMessages],
  );

  /* ── Send flow ────────────────────────────────────── */

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || isLoading) return;
      if (messagesRef.current.filter((m) => m.role === "user").length >= MAX_MESSAGES) return;

      const userMessage: ChatMessage = { id: uid(), role: "user", content: text };
      const assistantMessage: ChatMessage = { id: uid(), role: "assistant", content: "" };

      const history = [...messagesRef.current.filter((m) => m.role !== "system"), userMessage];

      commitMessages([...messagesRef.current, userMessage, assistantMessage]);
      setMessageCount((n) => n + 1);
      setInput("");
      setIsLoading(true);
      setLiveChunks([]);
      liveChunkRef.current = [];
      setPipelineStep("embedding");

      const pace = makePacer();

      // Step animation runs alongside the request; the request is started first
      // so network latency overlaps with the visual sequence.
      const controller = new AbortController();
      abortRef.current = controller;

      let requestPromise: Promise<Response>;
      try {
        requestPromise = fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.map((m) => ({ role: m.role, content: m.content })),
            sessionId: sessionIdRef.current,
          }),
          signal: controller.signal,
        });
      } catch {
        requestPromise = Promise.reject(new Error("network"));
      }
      // Don't let an early rejection surface as unhandled while we animate.
      requestPromise.catch(() => {});

      const failWith = (content: string) => {
        updateAssistant(assistantMessage.id, (m) => ({ ...m, content, error: true }));
        setPipelineStep(null);
        setLiveChunks([]);
        setIsLoading(false);
        abortRef.current = null;
      };

      try {
        await pace(260);
        setPipelineStep("retrieving");

        const res = await requestPromise;

        if (res.status === 429) {
          await res.body?.cancel().catch(() => {});
          setMessageCount(MAX_MESSAGES);
          failWith(
            `We've hit today's message limit. If you'd like to keep the conversation going, email me at ${CONTACT_EMAIL} — I read everything.`,
          );
          return;
        }

        if (!res.ok || !res.body) {
          await res.body?.cancel().catch(() => {});
          failWith("Something went wrong on my end. Please try again in a moment.");
          return;
        }

        setPipelineStep("building");
        await pace(260);
        setPipelineStep("streaming");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let gotToken = false;

        const handleEvent = (event: StreamEvent) => {
          switch (event.type) {
            case "retrieval": {
              const chunks = parseChunks(event.chunks ?? event.results ?? event.sources);
              if (chunks && chunks.length) {
                liveChunkRef.current = chunks;
                setLiveChunks(chunks);
              }
              setPipelineStep("building");
              break;
            }
            case "token": {
              const token =
                asString(event.token) ?? asString(event.content) ?? asString(event.text) ?? "";
              if (!token) break;
              gotToken = true;
              setPipelineStep("streaming");
              updateAssistant(assistantMessage.id, (m) => ({
                ...m,
                content: m.content + token,
              }));
              break;
            }
            case "done": {
              const tokens = parseUsage(event.usage ?? event.tokens);
              const chunks = liveChunkRef.current.length ? liveChunkRef.current : undefined;
              if (tokens || chunks) {
                updateAssistant(assistantMessage.id, (m) => ({
                  ...m,
                  ...(tokens ? { tokens } : {}),
                  ...(chunks ? { retrievedChunks: chunks } : {}),
                }));
              }
              if (tokens) {
                sessionTokensRef.current = {
                  total: sessionTokensRef.current.total + tokens.total,
                  cost: stripCost(sessionTokensRef.current.cost + tokens.cost),
                };
                setSessionTokens(sessionTokensRef.current);
              }
              break;
            }
            case "error": {
              const message = asString(event.error) ?? asString(event.message) ?? "Stream error";
              throw new Error(message);
            }
            default:
              break;
          }
        };

        const drainLines = (final: boolean) => {
          const lines = buffer.split("\n");
          buffer = final ? "" : lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            let parsed: unknown;
            try {
              parsed = JSON.parse(trimmed);
            } catch {
              continue; // partial or malformed line — skip
            }
            const rec = asRecord(parsed);
            const type = rec && asString(rec.type);
            if (!rec || !type) continue;
            handleEvent(rec as StreamEvent);
          }
        };

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          drainLines(false);
        }
        buffer += decoder.decode();
        drainLines(true);

        if (!gotToken) {
          updateAssistant(assistantMessage.id, (m) =>
            m.content
              ? m
              : { ...m, content: "No response came through. Please try again.", error: true },
          );
        }

        // Retrieval is usually only meaningful once chunks actually arrived;
        // make sure the last step is marked complete rather than stuck active.
        setPipelineStep(null);
        setLiveChunks([]);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setIsLoading(false);
          return;
        }
        const aborted = controller.signal.aborted;
        if (!aborted) {
          updateAssistant(assistantMessage.id, (m) =>
            m.content
              ? m
              : {
                  ...m,
                  content:
                    "Couldn't reach the server. Check your connection and send that again — your message is still here.",
                  error: true,
                },
          );
        }
        setPipelineStep(null);
        setLiveChunks([]);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setIsLoading(false);
      }
    },
    [isLoading, commitMessages, updateAssistant],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    commitMessages([]);
    setMessageCount(0);
    const fresh = { total: 0, cost: 0 };
    sessionTokensRef.current = fresh;
    setSessionTokens(fresh);
    setLiveChunks([]);
    setPipelineStep(null);
    setIsLoading(false);
    saveSession(null);
  }, [commitMessages]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) void send(input);
    }
  };

  /* ── Render ───────────────────────────────────────── */

  const showPipeline = isLoading || pipelineStep !== null;

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="chat-bubble"
            className="chat-bubble"
            type="button"
            aria-label="Open AI chat about Ahmad"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <MessageSquare size={22} strokeWidth={1.8} aria-hidden />
          </motion.button>
        )}

        {isOpen && (
          <motion.div
            key="chat-panel"
            className={`chat-panel${isDarkBackground ? " chat-panel-light" : ""}`}
            role="dialog"
            aria-modal="false"
            aria-label="Chat with Ahmad"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            {/* Header */}
            <div className="chat-header">
              <div className="chat-header-title">
                <span className="chat-header-dot" aria-hidden />
                <span>Chat with Ahmad</span>
              </div>

              <div className="chat-header-actions">
                <span
                  className="chat-token-badge"
                  title={`${formatTokens(sessionTokens.total)} tokens used in this conversation`}
                >
                  {formatTokens(sessionTokens.total)} tok · {formatCost(sessionTokens.cost)}
                </span>
                <button
                  type="button"
                  className="chat-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            </div>

            {/* Pipeline */}
            <AnimatePresence initial={false}>
              {showPipeline && (
                <motion.div
                  className="chat-pipeline"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  {PIPELINE_STEPS.map(({ key, label, Icon }) => {
                    const state = stepState(key, pipelineStep);
                    return (
                      <motion.div
                        key={key}
                        className={`chat-pipeline-step is-${state}`}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: state === "pending" ? 0 : 0.04 }}
                      >
                        <span className={`chat-pipeline-dot ${state}`} aria-hidden>
                          {state === "done" ? "✓" : state === "active" ? <Icon size={9} strokeWidth={3} /> : null}
                        </span>
                        <span className="chat-pipeline-label">{label}...</span>
                        {state === "active" && <span className="chat-pipeline-timing" aria-hidden />}
                        {key === "retrieving" && liveChunks.length > 0 && (
                          <div className="chat-pipeline-chunks">
                            {liveChunks.slice(0, 4).map((chunk, i) => (
                              <motion.span
                                key={`${chunk.title}-${i}`}
                                className="chat-pipeline-chunk-tag"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.06 }}
                                title={chunk.section || undefined}
                              >
                                {chunk.title}
                              </motion.span>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="chat-messages" ref={scrollRef}>
              {messages.length === 0 && (
                <motion.div
                  className="chat-empty"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                >
                  <p className="chat-empty-title">Ask me anything about Ahmad&apos;s work.</p>
                  <p className="chat-empty-copy">
                    Answers are grounded in this site&apos;s content — engineering experience, projects,
                    and how he builds AI systems.
                  </p>
                </motion.div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  if (msg.role === "system") return null;
                  return (
                    <motion.div
                      key={msg.id}
                      className={`chat-msg ${msg.role === "user" ? "chat-msg-user" : "chat-msg-assistant"}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24 }}
                    >
                      <div className={`chat-msg-bubble${msg.error ? " chat-msg-error" : ""}`}>
                        {msg.content}
                      </div>

                      {msg.role === "assistant" && msg.tokens && (
                        <div className="chat-msg-tokens">
                          in {formatTokens(msg.tokens.prompt)} · out {formatTokens(msg.tokens.completion)} ·{" "}
                          {formatCost(msg.tokens.cost)}
                        </div>
                      )}

                      {msg.role === "assistant" && msg.retrievedChunks && msg.retrievedChunks.length > 0 && (
                        <div className="chat-msg-sources">
                          {msg.retrievedChunks.slice(0, 3).map((c, i) => (
                            <span key={`${c.title}-${i}`} className="chat-msg-source">
                              {c.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Typing indicator trails the last assistant bubble while loading */}
              {isLoading && (
                <div className="chat-msg chat-msg-assistant" aria-hidden={false}>
                  <div className="chat-msg-bubble chat-msg-typing">
                    <span className="chat-typing-dots" role="status" aria-label="Generating response">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                </div>
              )}

              {/* Rate-limit email CTA */}
              {messagesRemaining === 0 && (
                <div className="chat-limit">
                  <p>Message limit reached for this session.</p>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="chat-limit-cta">
                    Email Ahmad <ArrowUpRight size={12} aria-hidden />
                  </a>
                </div>
              )}
            </div>

            {/* Starter chips */}
            {messages.length === 0 && (
              <div className="chat-chips" aria-label="Suggested questions">
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="chat-chip"
                    onClick={() => void send(chip)}
                    disabled={isLoading}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="chat-input-area">
              <input
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={
                  messagesRemaining === 0 ? "Message limit reached" : "Ask about his work..."
                }
                aria-label="Message"
                maxLength={MAX_CHARACTERS}
                disabled={messagesRemaining === 0}
              />
              <button
                type="button"
                className="chat-send"
                onClick={() => void send(input)}
                disabled={!canSend}
                aria-label="Send message"
              >
                <Send size={15} aria-hidden />
              </button>
            </div>

            <div className="chat-footer">
              <span className="chat-remaining">
                {messagesRemaining} message{messagesRemaining === 1 ? "" : "s"} left
              </span>
              {messageCount > 0 && (
                <button type="button" className="chat-reset" onClick={reset} disabled={isLoading}>
                  New conversation
                </button>
              )}
              <span className="chat-session-id" title={sessionId}>
                {sessionId ? sessionId.slice(0, 11) : "—"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
