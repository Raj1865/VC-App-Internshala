## VC Intelligence Interface + Live Enrichment

Precision AI scout for VCs, built as a take‑home for the **“VC Intelligence Interface + Live Enrichment”** assignment.

The app turns a fund’s thesis into a usable sourcing workflow:

- **Discover** companies via rich search, faceted filters, and a sortable table.
- **Open a profile** to see structured signals, context, and thesis‑aligned scores.
- **Enrich with AI** to pull and summarize public website content on demand.
- **Take action** with lists, notes, and saved searches that persist in the browser.

---

### Screens & Workflows

- **App shell**
  - Sidebar navigation with sections for `Companies`, `Lists`, and `Saved searches`.
  - Dark, “terminal‑adjacent” UI with typography and spacing tuned for dense information.

- **`/companies` – Discovery**
  - Seeded with a curated set of mock companies (stage, sector, geography, score, tags, raw signals).
  - Global search across name, description, and tags.
  - Filters for **sector**, **stage**, and **country**.
  - Sortable table (score, name, raised) with pagination and subtle hover states.

- **`/companies/[id]` – Company profile**
  - Hero card with company basics (HQ, founded year, employees, raised, sector, stage, score).
  - Raw signals panel showing recent “thesis‑relevant” events.
  - **AI Enrich** panel:
    - Summary (1–2 sentences).
    - “What they do” bullets.
    - Positive / neutral / negative AI signals with color‑coded pills.
    - Keywords.
    - Thesis fit blurb.
    - Sources with outbound links and fetched‑at timestamp.
  - Local **notes** area, with timestamped notes stored per company.
  - “Add to list” with badges that show which lists already contain the company.

- **`/lists` – Portfolio lists**
  - Create named lists (e.g. “AI infra Q2”, “Climate – EU pre‑seed”).
  - Add/remove companies from lists directly from the profile.
  - Export list contents to JSON for sharing or further analysis.

- **`/saved` – Saved searches**
  - Save a search (query + filters) with a friendly name.
  - Re‑run saved searches later to recreate thesis screens.

All list and saved‑search state is **persisted in `localStorage`**, so the experience survives refreshes without any backend.

---

### Architecture Overview

The project is split into:

- **Frontend** – `founder-compass-x`
  - **Stack**: Vite, React 18, TypeScript, Tailwind CSS, shadcn‑ui, React Router.
  - SPA with routes:
    - `/companies`
    - `/companies/:id`
    - `/lists`
    - `/saved`
  - Uses a local mock dataset for company metadata and signals.
  - Calls `POST /api/enrich` from the company detail page for live enrichment.

- **Local enrichment server** – `server/enrich-server.mjs`
  - Lightweight **Express** server exposing `POST /api/enrich` on port `4000`.
  - Uses the **Groq** API (`llama-3.3-70b-specdec`) to:
    - Take the company’s public attributes (name, website, description, sector, stage, HQ).
    - Prompt for a strict JSON response containing:
      - `summary`
      - `what_they_do[]`
      - `keywords[]`
      - `signals[]` (label, detail, type)
      - `thesis_fit`
      - `sources[]`
      - `fetched_at`
    - Strip any accidental ```json fences and parse into the `EnrichResult` type used in the UI.

- **Vite dev server proxy**
  - `vite.config.ts` proxies `/api/*` to the local enrich server:

    ```ts
    server: {
      host: "::",
      port: 8080,
      hmr: { overlay: false },
      proxy: {
        "/api": {
          target: "http://localhost:4000",
          changeOrigin: true,
        },
      },
    }
    ```

This keeps the frontend code clean (`fetch("/api/enrich")`) while ensuring all AI calls and keys stay server‑side.

---

### Local Development

#### Prerequisites

- Node.js 18+ and npm.
- A **Groq API key** (`GROQ_API_KEY`) with access to `llama-3.3-70b-specdec`.

#### 1. Install dependencies

From the `founder-compass-x` directory:

```bash
cd founder-compass-x
npm install
```

#### 2. Configure environment variables

Create `.env.local` in `founder-compass-x`:

```bash
GROQ_API_KEY=your_groq_key_here
```

> This file is git‑ignored and should **never** be committed.

#### 3. Run the local enrichment server

```bash
cd founder-compass-x
npm run dev:enrich-server
```

You should see:

```text
Enrich server listening on http://localhost:4000
```

#### 4. Run the frontend (Vite dev server)

In a separate terminal:

```bash
cd founder-compass-x
npm run dev
```

Then open:

```text
http://localhost:8080
```

- Navigate to **Companies**.
- Click into a company.
- Hit **AI Enrich** to trigger a real Groq‑powered enrichment.

---

### Production / Deployment Notes

- Original assignment target is **Vercel** (serverless route at `/api/enrich`).
- This repo uses a **separate local Express server + Vite proxy** for easier local iteration.
- To deploy to Vercel:
  - Move the enrich logic back into `api/enrich.js` (Node/Edge function).
  - Use `process.env.GROQ_API_KEY` on the serverless side.
  - Ensure the Vercel project has the same env var configured.

---

### Assignment Fit & Trade‑offs

- **Matches the brief**
  - App shell, discovery table, company profiles, lists, and saved searches implemented.
  - Live enrichment wired end‑to‑end via a server‑side call to Groq, with proper loading/error states.
  - Keys are kept **server‑side** and loaded via `.env.local`.
  - Sources and timestamps are surfaced in the UI for explainability.

- **Intentional trade‑offs**
  - Single enrichment path (website‑focused) rather than a full multi‑source pipeline.
  - Local JSON + client persistence instead of a hosted DB, which is sufficient for the assignment scope.

The goal is to feel like a realistic “Scout alpha” that a VC team could actually poke at in a browser, while keeping the stack simple, safe, and easy to iterate on.
