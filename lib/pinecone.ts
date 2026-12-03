import { Pinecone } from "@pinecone-database/pinecone";

export type ScoredVector = {
  id: string;
  score: number;
  metadata: Record<string, string>;
};

const API_KEY = process.env.PINECONE_API_KEY ?? "";
const INDEX_NAME = process.env.PINECONE_INDEX_NAME ?? "portfolio-chat";

function getClient(): Pinecone {
  if (!API_KEY) throw new Error("PINECONE_API_KEY is not set");
  return new Pinecone({ apiKey: API_KEY });
}

export function getPineconeIndex() {
  const client = getClient();
  return client.index(INDEX_NAME);
}

export async function checkIndexExists(): Promise<boolean> {
  try {
    const client = getClient();
    const { indexes } = await client.listIndexes();
    return (indexes ?? []).some((idx) => idx.name === INDEX_NAME);
  } catch {
    return false;
  }
}

export async function querySimilar(
  embedding: number[],
  topK = 4
): Promise<ScoredVector[]> {
  const index = getPineconeIndex();
  const result = await index.query({
    vector: embedding,
    topK,
    includeMetadata: true,
  });

  return (result.matches ?? []).map((match) => ({
    id: match.id,
    score: match.score ?? 0,
    metadata: (match.metadata ?? {}) as Record<string, string>,
  }));
}

export async function upsertChunks(
  chunks: Array<{ id: string; values: number[]; metadata: Record<string, string> }>
): Promise<void> {
  const index = getPineconeIndex();
  // Pinecone recommends batches of ≤100 vectors
  const BATCH = 100;
  for (let i = 0; i < chunks.length; i += BATCH) {
    await index.upsert(chunks.slice(i, i + BATCH));
  }
}
