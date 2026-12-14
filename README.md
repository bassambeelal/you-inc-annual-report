# You, Inc.

**Your year deserves an annual report.** Built for the Netlify Unwrapped hackathon (theme: Year in review).

You, Inc. holds a three-minute "board meeting" about your 2026: seven agenda items, one short question at a time. It then files your answers as a witty, warm, printable corporate **annual report** for *&lt;Your Name&gt;, Inc.*. The report has a CEO letter, highlights, a ledger of key metrics, segment performance, write-offs, R&D, risk factors, guidance for 2027, and an independent auditor's opinion from *Hindsight & Partners, Chartered Accountants*.

Share the link and your friends become **shareholders**. They can vote Approve, Against or Abstain and leave a one-line remark for the minutes. If you want, list your report on **The Exchange**, a public ticker of listed reports on the home page.

## How it works

| Page | What happens |
| --- | --- |
| `/` | Masthead, a scrolling ticker tape of listed reports (`LOAF ▲ 92% approval`), the pitch, three example reports, and the full Exchange ledger. |
| `/meeting` | The board meeting: "Agenda item 3 of 7", one question per screen, Enter to submit, Back allowed, progress saved in the tab. A privacy note comes before the first question. When it ends, a filing screen shows while the report is generated. |
| `/r/:slug` | The report, laid out like a printed annual report: a cover with contents, then numbered sections, a ruled ledger table, an inline-SVG bar chart, the shareholder vote and the minutes. Owners also get an owner bar: Copy link, Download PDF (a print stylesheet sized for A4), List or delist on the Exchange, and Delete. |
| `*` | A 404 page in the same style. |

### Netlify AI Gateway

All AI calls run server-side in Netlify Functions, using `@anthropic-ai/sdk` with `new Anthropic()` and **no** API key or base URL. Netlify AI Gateway injects `ANTHROPIC_API_KEY` and `ANTHROPIC_BASE_URL` into the function runtime, so there are no keys to manage and usage is billed in Netlify credits.

The models are set in a single file, [`src/shared/models.ts`](src/shared/models.ts). Both are confirmed on the gateway's providers endpoint:

- **`claude-haiku-5-5`** (fast) picks each interview question. It gets the transcript so far plus the topics still to cover (wins, setback, people, a countable number, a lesson for January-you, and 2027 last). It answers through a **forced tool call** (`tool_choice: {type: "tool", name: "ask_question"}`) with a strict JSON schema. If the AI fails or times out, the function falls back to a static question list, so the meeting always continues.
- **`claude-sonnet-5-5`** writes the report in one `publish_report` tool call with a strict JSON schema. Sonnet 5.5 rejects forced `tool_choice` with a 400, so this call uses `tool_choice: auto` plus an explicit instruction, and a missing tool call counts as a failure. The output is normalised, validated with **zod**, and retried once. If the first attempt was slow, the retry goes to the fast model, so the whole request fits inside the 60-second synchronous function limit. Thinking is switched off (`between_tools`) and `max_tokens` is 2,500 to keep latency low.

The prompts require the model to use only facts and numbers the user actually gave, and to fall back to qualitative values ("Up, decisively") rather than invent figures. It should be funny but kind, and never infer sensitive traits. The transcript is treated as data, not instructions.

### Netlify Database

Data lives in **Netlify Database** (Postgres), accessed with `@netlify/database` through `getDatabase()` and parameterised `db.sql` tagged templates. The migrations are plain SQL in [`netlify/database/migrations/`](netlify/database/migrations/), and Netlify applies them automatically before each production deploy is published.

- `20261214120000_init.sql` creates the tables:
  - `reports`: slug, owner-token hash, company, ticker, report JSONB, transcript JSONB, listed flag. Tickers are unique only among listed reports, using a partial unique index.
  - `votes`: one per voter per report, with a `140`-character remark limit and `ON DELETE CASCADE`.
  - `rate_limits`: a fixed-window limiter keyed by a salted SHA-256 of the client IP.
- `20261214120100_seed_examples.sql` seeds three **fictional** listed reports (a baker, a nurse-turned-coder and an architecture student) with votes and remarks, so the Exchange looks alive on first visit.

No login is needed. Each browser generates a random owner token and keeps it in `localStorage`. The server stores only its SHA-256 hash, and owner actions send the token in the `x-owner-token` header.

### API (Netlify Functions v2)

| Method & path | Purpose |
| --- | --- |
| `POST /api/interview` | `{history:[{q,a,topic}]}` → `{question, agendaItem, topic, done}`. Limit: 60 per hour per IP. |
| `POST /api/report` | `{history, ownerToken}` → `{slug}`. Limit: 4 per hour per IP. |
| `GET /api/report/:slug` | The report, vote counts, approval %, latest 30 remarks, `isOwner` and `myVote`. |
| `POST /api/report/:slug/vote` | `{voterId, vote, remark?}`. Upserts one vote per voter; the remark is trimmed, HTML is stripped, and it's capped at 140 characters. Limit: 30 per hour per IP. |
| `POST /api/report/:slug/list` | Owner only. `{listed: true|false}`. On a ticker clash it picks the nearest free ticker. |
| `DELETE /api/report/:slug` | Owner only. Deletes the report and its votes. |
| `GET /api/exchange` | The latest 40 listed reports with approval %. |

A small **edge function** (`netlify/edge-functions/og.ts`) rewrites `<title>` and the Open Graph/Twitter tags for `/r/:slug`, so shared links preview properly.

## Run it locally

Requirements: Node 20+ and the Netlify CLI (`npm i -g netlify-cli`).

```bash
npm install
netlify login
netlify link                       # link to your Netlify project
netlify deploy --prod              # once: the AI Gateway activates after a first production deploy
netlify database migrations apply  # apply migrations (and seed data) to the local database
netlify dev                        # http://localhost:8888
```

Other scripts:

```bash
npm run typecheck   # app + functions
npm run build       # typecheck + Vite production build
```

## Stack

Vite, React 18, TypeScript, React Router, zod and hand-written CSS (no UI kit). The look is editorial and financial-print: warm paper, near-black ink, a single ledger-green accent and hairline rules. Fonts are Fraunces, Source Serif 4 and IBM Plex Mono. Motion is limited to the ticker tape and a fade-in on each section, and it respects `prefers-reduced-motion`.

## Privacy

Answers are sent to the model only to write your report. Reports are unlisted, link-only, until you list them, and you can delete yours at any time; votes are deleted along with it. IP addresses are never stored, only a salted hash used for rate limiting.
