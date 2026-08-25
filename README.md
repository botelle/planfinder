# PlanFinder

Natural-language search over house plans. Type the way people actually describe
a house — *"modern farmhouse, 3 beds, under 2,200 sqft, main-floor primary,
side-load garage, sloped lot"* — and get correctly filtered, semantically ranked
plans that show their work.

**This is a weekend demo, not a product.** It runs against a synthetic
250-plan sample. Nothing here is scraped, and it is not affiliated with any
house-plan marketplace.

## Why it exists

House-plan marketplaces make the shopper do the translation: read your own
sentence, find the matching checkboxes, apply them one at a time, discover that
"main-floor primary" is a facet called *First Floor Master* three panels down.
The sentence already contained the query. This demo takes the sentence.

One LLM call turns the sentence into a typed `ParsedQuery` — hard constraints
that filter, soft preferences that rank, and an honest `unmapped` list for
whatever it couldn't map. Filtering and ranking are pure functions over a static
JSON dataset with precomputed embeddings. Every result card shows the
constraints it satisfied, and a drawer shows the raw parse.

## Quickstart

```bash
pnpm install
cp .env.example .env.local     # add ANTHROPIC_API_KEY for live parsing
pnpm generate                  # build data/plans.json + data/embeddings.json
pnpm dev                       # http://localhost:3000
```

Tests need no API key — they replay recorded parses:

```bash
pnpm test                      # unit + parse-contract (MOCK_LLM=1)
pnpm e2e                       # Playwright, MOCK_LLM=1
```

## Architecture

```
app/
  page.tsx                 search box + results grid; state lives in ?q=
  api/search/route.ts      POST { query } -> SearchResponse
lib/
  parse.ts                 one LLM call: sentence -> ParsedQuery (zod-validated)
  filter.ts                pure: hard constraints over Plan[]
  rank.ts                  pure: soft prefs + embedding sim -> scored results
  explain.ts               pure: per-plan constraint checkmarks
  embeddings.ts            cosine similarity over precomputed vectors
types/
  plan.ts  query.ts  search.ts
data/
  plans.json  embeddings.json      generated, no database
scripts/
  generate-plans.ts  embed.ts
tests/
  parse / filter / rank (vitest) + e2e.spec.ts (Playwright)
```

No database, no vector store. Embeddings are computed at build time and shipped
as static JSON; search state lives in the URL.

## What this demonstrates

- A natural-language layer over faceted search that degrades honestly — bad
  parse falls back to keyword search and says so; zero hard matches returns the
  closest plans and says so.
- Typed boundaries between parse, filter, rank, and explain, so the fiddly part
  (the LLM call) is the only part that can be non-deterministic.
- Tests as the contract: filter and rank are pure and table-tested; the parse
  layer is pinned by golden files that replay without an API key.
- A readable PR trail — one PR per module, each stating the contract it
  implements and the tests that gate it.

## What it deliberately omits

Checkout, licensing, accounts, full-catalog ingestion, a chat UI (this is
search, not chat), and design polish past clean-and-credible.

## Cost

Build cost and elapsed time are recorded at the bottom of this file as the work
lands.

---

Demo by Justin Botelle — [botelle.net](https://botelle.net).
