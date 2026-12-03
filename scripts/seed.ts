import fs from "node:fs";
import path from "node:path";
import { Pinecone } from "@pinecone-database/pinecone";
import { getPortfolioChunks, type KnowledgeChunk } from "../lib/knowledge";
import { embedTexts } from "../lib/embeddings";

// ── Env ──────────────────────────────────────────────────────────────────────
const PINECONE_API_KEY = process.env.PINECONE_API_KEY ?? "";
const INDEX_NAME = process.env.PINECONE_INDEX_NAME ?? "portfolio-chat";
const DIMENSIONS = parseInt(process.env.EMBEDDING_DIMENSIONS ?? "1536", 10);

if (!PINECONE_API_KEY) {
  console.error("❌  PINECONE_API_KEY is not set");
  process.exit(1);
}
if (!process.env.LLM_BASE_URL) {
  console.error("❌  LLM_BASE_URL is not set");
  process.exit(1);
}
if (!process.env.LLM_API_KEY) {
  console.error("❌  LLM_API_KEY is not set");
  process.exit(1);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Split a long string into ~maxLen-char chunks on sentence boundaries. */
function splitIntoChunks(text: string, maxLen = 800): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (current.length + s.length + 1 > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += (current ? " " : "") + s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length ? chunks : [text];
}

/** Read all .md and .txt files from /knowledge folder and produce chunks. */
function readKnowledgeFolder(): KnowledgeChunk[] {
  const knowledgeDir = path.resolve(process.cwd(), "knowledge");
  if (!fs.existsSync(knowledgeDir)) return [];

  const chunks: KnowledgeChunk[] = [];
  const files = fs.readdirSync(knowledgeDir).filter((f) => /\.(md|txt)$/.test(f));

  for (const file of files) {
    const content = fs.readFileSync(path.join(knowledgeDir, file), "utf-8");
    const baseName = path.basename(file, path.extname(file));
    const parts = splitIntoChunks(content);
    parts.forEach((part, idx) => {
      chunks.push({
        id: `doc-${baseName}-${idx}`,
        text: part,
        metadata: { section: "document", title: baseName, type: "document" },
      });
    });
  }

  console.log(`📂  Read ${chunks.length} chunk(s) from /knowledge folder (${files.length} file(s))`);
  return chunks;
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("🌱  Starting seed…\n");

  // 1. Collect all chunks
  const portfolioChunks = getPortfolioChunks();
  console.log(`📋  Portfolio chunks: ${portfolioChunks.length}`);
  const docChunks = readKnowledgeFolder();
  const allChunks: KnowledgeChunk[] = [...portfolioChunks, ...docChunks];
  console.log(`📦  Total chunks to embed: ${allChunks.length}\n`);

  // 2. Embed in batches
  const EMBED_BATCH = 50;
  const allEmbeddings: number[][] = [];
  for (let i = 0; i < allChunks.length; i += EMBED_BATCH) {
    const batch = allChunks.slice(i, i + EMBED_BATCH);
    process.stdout.write(`🔢  Embedding batch ${Math.floor(i / EMBED_BATCH) + 1}/${Math.ceil(allChunks.length / EMBED_BATCH)}…`);
    const embeddings = await embedTexts(batch.map((c) => c.text));
    allEmbeddings.push(...embeddings);
    console.log(" ✓");
  }
  console.log();

  // 3. Ensure Pinecone index exists
  const client = new Pinecone({ apiKey: PINECONE_API_KEY });
  const { indexes } = await client.listIndexes();
  const exists = (indexes ?? []).some((idx) => idx.name === INDEX_NAME);

  if (!exists) {
    console.log(`🏗   Creating Pinecone index "${INDEX_NAME}" (dim=${DIMENSIONS}, metric=cosine)…`);
    await client.createIndex({
      name: INDEX_NAME,
      dimension: DIMENSIONS,
      metric: "cosine",
      spec: { serverless: { cloud: "aws", region: "us-east-1" } },
    });

    // Wait for index to be ready
    console.log("⏳  Waiting for index to become ready…");
    let ready = false;
    while (!ready) {
      await new Promise((r) => setTimeout(r, 3000));
      const description = await client.describeIndex(INDEX_NAME);
      ready = description.status?.ready === true;
      process.stdout.write(".");
    }
    console.log(" ready!\n");
  } else {
    console.log(`✅  Index "${INDEX_NAME}" already exists\n`);
  }

  // 4. Upsert in batches of 100
  const index = client.index(INDEX_NAME);
  const UPSERT_BATCH = 100;
  const vectors = allChunks.map((chunk, i) => ({
    id: chunk.id,
    values: allEmbeddings[i],
    metadata: { ...chunk.metadata, text: chunk.text } as Record<string, string>,
  }));

  for (let i = 0; i < vectors.length; i += UPSERT_BATCH) {
    const batch = vectors.slice(i, i + UPSERT_BATCH);
    process.stdout.write(`📤  Upserting batch ${Math.floor(i / UPSERT_BATCH) + 1}/${Math.ceil(vectors.length / UPSERT_BATCH)}…`);
    await index.upsert(batch);
    console.log(" ✓");
  }

  console.log(`\n🎉  Done! ${vectors.length} vectors upserted to index "${INDEX_NAME}"`);
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
