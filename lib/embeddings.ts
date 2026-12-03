const BASE_URL = process.env.LLM_BASE_URL ?? "";
const API_KEY = process.env.LLM_API_KEY ?? "";
const MODEL = process.env.EMBEDDING_MODEL ?? "text-embedding-3-small";
const DIMENSIONS = parseInt(process.env.EMBEDDING_DIMENSIONS ?? "1536", 10);

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (!BASE_URL) throw new Error("LLM_BASE_URL is not set");
  if (!API_KEY) throw new Error("LLM_API_KEY is not set");

  const res = await fetch(`${BASE_URL}/embeddings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      input: texts,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Embedding API error ${res.status}: ${body}`);
  }

  const json = (await res.json()) as {
    data: Array<{ embedding: number[]; index: number }>;
  };

  // Sort by index to preserve input order
  const sorted = json.data.slice().sort((a, b) => a.index - b.index);
  return sorted.map((d) => d.embedding);
}

export async function embedQuery(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);
  return embedding;
}
