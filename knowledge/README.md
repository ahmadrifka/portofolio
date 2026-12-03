# Knowledge folder

Place additional `.md` or `.txt` files here to extend the AI chat's knowledge base.

## How it works

The seed script reads every `.md` and `.txt` file in this folder, splits each into semantic chunks, embeds them, and upserts them into the Pinecone index alongside the portfolio data already defined in `lib/knowledge.ts`.

## Adding documents

1. Drop a `.md` or `.txt` file in this folder.  
   Examples: `resume.md`, `faq.txt`, `tech-stack.md`.

2. Run the seed command from the project root:

   ```bash
   npm run seed
   ```

3. The script will:
   - Re-embed **all** portfolio chunks from `lib/knowledge.ts`
   - Embed your new document(s)
   - Upsert everything to Pinecone (existing vectors with the same ID are overwritten)

## Tips

- Keep individual sections short (under ~800 characters) so the retriever can surface precise context.
- Use plain prose rather than nested markdown — the embedder ignores formatting.
- File name becomes the chunk title in metadata (`section: "document"`, `type: "document"`).

## Required env vars

Make sure `.env.local` is populated before running the seed:

```
LLM_BASE_URL=...
LLM_API_KEY=...
EMBEDDING_MODEL=text-embedding-3-small
EMBEDDING_DIMENSIONS=1536
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=portfolio-chat
```

See `.env.local.example` at the project root for the full template.
