import { NextRequest } from "next/server";
import { embedQuery } from "@/lib/embeddings";
import { checkIndexExists, querySimilar } from "@/lib/pinecone";

// ── Types ────────────────────────────────────────────────────────────────────

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

// ── Rate limiting (in-memory, session-based) ─────────────────────────────────

const SESSION_LIMIT = 10;
const sessionCounts = new Map<string, number>();

function isRateLimited(sessionId: string): boolean {
  const count = sessionCounts.get(sessionId) ?? 0;
  if (count >= SESSION_LIMIT) return true;
  sessionCounts.set(sessionId, count + 1);
  return false;
}

// ── System prompt ─────────────────────────────────────────────────────────────

function buildSystemPrompt(contextText: string): string {
  return `You are Ahmad Rifqa Nurmisuari, a senior software engineer from Jakarta, Indonesia. You speak in first person as Ahmad. You answer questions about your portfolio, experience, projects, skills, and career based ONLY on the provided context. If a question is not related to your portfolio or career, politely decline and suggest they email you at ahmadrifka@gmail.com for a direct conversation. Be conversational, warm, and professional. Keep answers concise but informative.

--- CONTEXT ---
${contextText}
--- END CONTEXT ---`;
}

// ── POST handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const { messages, sessionId } = (await req.json()) as {
    messages: Message[];
    sessionId: string;
  };

  // Rate limiting
  if (!sessionId || isRateLimited(sessionId)) {
    return new Response(
      JSON.stringify({ error: "limit_reached", message: "Session message limit reached (30 messages)." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  // Check Pinecone index — degrade gracefully if not seeded yet
  const indexReady = await checkIndexExists();

  // Find the latest user message
  const userMessages = messages.filter((m) => m.role === "user");
  const latestUserMessage = userMessages[userMessages.length - 1]?.content ?? "";

  // Stream response
  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (obj: unknown) => controller.enqueue(enc.encode(JSON.stringify(obj) + "\n"));

      try {
        let contextText = "";

        if (indexReady) {
          // a. Embed the latest user message
          const queryEmbedding = await embedQuery(latestUserMessage);

          // b. Query Pinecone for top 4 similar chunks
          const similar = await querySimilar(queryEmbedding, 4);

          // c. Send retrieval event
          send({
            type: "retrieval",
            chunks: similar.map((s) => ({
              title: s.metadata.title ?? "",
              section: s.metadata.section ?? "",
              score: s.score,
            })),
          });

          // d. Build context string
          contextText = similar
            .map((s) => `[${s.metadata.section?.toUpperCase() ?? ""}] ${s.metadata.title ?? ""}: ${s.metadata.text ?? ""}`)
            .join("\n\n");
        } else {
          // No Pinecone index yet — skip RAG, still answer from base knowledge
          send({ type: "retrieval", chunks: [] });
        }

        // e. Build messages for LLM
        const llmMessages: Message[] = [
          { role: "system", content: buildSystemPrompt(contextText) },
          ...messages,
        ];

        // f. Call LLM with streaming
        const llmBaseUrl = process.env.LLM_BASE_URL ?? "";
        const llmApiKey = process.env.LLM_API_KEY ?? "";
        const llmModel = process.env.LLM_MODEL ?? "gpt-4o-mini";

        const llmRes = await fetch(`${llmBaseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${llmApiKey}`,
          },
          body: JSON.stringify({
            model: llmModel,
            messages: llmMessages,
            stream: true,
          }),
        });

        if (!llmRes.ok) {
          const errBody = await llmRes.text();
          throw new Error(`LLM API error ${llmRes.status}: ${errBody}`);
        }

        // g. Stream tokens and collect usage
        const reader = llmRes.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number } | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === "data: [DONE]") continue;
            const data = trimmed.startsWith("data: ") ? trimmed.slice(6) : trimmed;
            try {
              const parsed = JSON.parse(data) as {
                choices?: Array<{ delta?: { content?: string } }>;
                usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
              };

              if (parsed.usage) usage = parsed.usage;

              const content = parsed.choices?.[0]?.delta?.content;
              if (content) send({ type: "token", content });
            } catch {
              // skip malformed lines
            }
          }
        }

        // h. Send done event with usage + cost estimate
        const promptTokens = usage?.prompt_tokens ?? 0;
        const completionTokens = usage?.completion_tokens ?? 0;
        const totalTokens = usage?.total_tokens ?? promptTokens + completionTokens;
        // Rough cost estimate for gpt-4o-mini ($0.15/1M input, $0.60/1M output)
        const estimatedCost =
          (promptTokens / 1_000_000) * 0.15 + (completionTokens / 1_000_000) * 0.6;

        send({
          type: "done",
          usage: {
            prompt_tokens: promptTokens,
            completion_tokens: completionTokens,
            total_tokens: totalTokens,
            estimated_cost: parseFloat(estimatedCost.toFixed(6)),
          },
        });
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : String(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
