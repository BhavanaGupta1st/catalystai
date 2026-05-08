# ScoutFlow — AI-Powered Talent Scouting & Engagement Agent

> **Deccan AI · Catalyst Challenge Submission**
> A modular hybrid AI recruiter workflow that transforms a raw job description into a ranked, reasoned candidate shortlist with personalized outreach and interest simulation.

---

## Overview

ScoutFlow is a **recruiter-facing web application** built as a **modular hybrid agent workflow**. It accepts a raw job description, runs a 6-step AI-powered pipeline, and delivers a top-5 candidate shortlist with:

- Match Score (5-dimension breakdown)
- Interest Score (simulated candidate response)
- Final Score (70% Match + 30% Interest)
- Fit reasons and risk flags
- Personalized outreach draft
- Simulated candidate reply
- Recruiter-ready next action

---

## Why This Is a Real Agent (Not a Dashboard)

ScoutFlow behaves like an agent because it:

1. **Plans** — Reads a raw JD and infers hiring intent, seniority, skill priorities, location preferences, and ranking criteria
2. **Retrieves** — Fetches a relevant candidate pool using multi-signal matching (not just a keyword search)
3. **Evaluates with reasoning** — Scores each candidate across 5 dimensions and explains *why*
4. **Acts** — Generates personalized outreach for each candidate
5. **Simulates and interprets** — Predicts candidate responses and classifies interest
6. **Updates ranking** — Combines match + interest into a final ranked shortlist with next-action recommendations
7. **Explains decisions** — Every score, flag, and recommendation has a human-readable justification

---

## Why NOT Multi-Agent

The spec wisely cautions against unnecessary multi-agent complexity. ScoutFlow uses a **single orchestrator** (`/api/scout`) that drives 6 focused modules sequentially. Multi-agent systems (multiple autonomous LLMs talking to each other) would:

- Compound hallucinations across agent boundaries
- Add latency and cost on free-tier APIs
- Create debugging nightmares in a demo setting
- Add no real value — the reasoning chain is linear, not parallel or negotiative

The value is in **reasoning quality per step**, not agent autonomy.

---

## Architecture

```
Single Orchestrator (/api/scout)
│
├── 1. Planner         [LLM / Fallback] — JD → structured plan
├── 2. Retrieval       [Deterministic]  — plan → candidate pool
├── 3. Match Evaluator [LLM / Fallback] — candidate + plan → scored evaluation
├── 4. Outreach        [LLM / Fallback] — candidate + eval → personalized message
├── 5. Simulator       [LLM / Fallback] — candidate + outreach → interest classification
└── 6. Ranker          [Deterministic]  — all evaluations → top-5 shortlist
```

---

## What Is Agentic vs Deterministic

| Component | Type | Reason |
|-----------|------|--------|
| Planner | 🤖 Agentic | Free-form JD → structured plan requires LLM reasoning |
| Retrieval | ⚙️ Deterministic | Keyword/title/domain overlap — no LLM needed, faster, reliable |
| Match Evaluator | 🤖 Agentic | Per-candidate reasoning about nuanced fit |
| Outreach Generator | 🤖 Agentic | Personalization requires language generation |
| Response Simulator | 🤖 Agentic | Plausible reply simulation requires language model |
| Score Formula | ⚙️ Deterministic | Math: 70% match + 30% interest — transparent, auditable |
| Zod Validation | ⚙️ Deterministic | Schema validation for all LLM outputs |

---

## Free-Tier Strategy

Provider priority (tried at runtime in order):

1. **Groq** (`GROQ_API_KEY`) — `llama-3.3-70b-versatile`, free tier, very fast (<2s per call)
2. **Gemini** (`GEMINI_API_KEY`) — `gemini-2.0-flash`, Google AI Studio free tier
3. **Fallback** — No key needed. Deterministic heuristics produce a complete, working result.

All free-tier. No credit card required to demo in fallback mode.

---

## Vercel AI SDK Usage

- `generateObject()` with Zod schemas for all structured outputs (plan, evaluation, interest)
- `generateText()` for free-form outreach drafts and response simulation
- Provider-agnostic wrappers via `@ai-sdk/groq` and `@ai-sdk/google`

---

## Route Handlers

- `POST /api/scout` — Main orchestrator. Accepts `{ jd: string }`, returns `ScoutResponse`
- `GET /api/candidates` — Returns full candidate dataset for archive view

---

## Tech Stack

- **Framework**: Next.js 15 App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom CSS design system
- **AI**: Vercel AI SDK (`ai`, `@ai-sdk/groq`, `@ai-sdk/google`)
- **Validation**: Zod
- **Icons**: Lucide React
- **Dataset**: Local JSON (35 candidates, no database needed)

---

## Setup

### 1. Clone & install

```bash
git clone <your-repo>
cd catalystai
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local and add your keys
```

```env
GROQ_API_KEY=your_groq_key_here       # Recommended — free, fast
GEMINI_API_KEY=your_gemini_key_here   # Optional fallback
```

> **No key?** The app works in fallback mode with deterministic heuristics. All screens are functional.

### 3. Run locally

```bash
npm run dev
# Open http://localhost:3000
```

---

## Vercel Deployment

```bash
# Push to GitHub, then:
vercel deploy

# Or connect GitHub repo to Vercel dashboard
# Add environment variables in Vercel project settings:
#   GROQ_API_KEY
#   GEMINI_API_KEY
```

The app is fully Vercel-compatible (Next.js App Router, route handlers, no database).

---

## Trade-offs

| Decision | Rationale |
|----------|-----------|
| Local JSON dataset | Demo-stable, no DB latency, easily expandable |
| Single orchestrator | Simple, debuggable, demo-stable vs. multi-agent complexity |
| Sequential pipeline | Easier to show progress, fallback per step, cheaper on free tier |
| Deterministic retrieval | Fast, predictable, no LLM cost for filtering |
| Fallback mode | Ensures demo never breaks regardless of API key availability |

---

## Future Improvements

- Streaming progress (SSE) so users see each step complete in real time
- ATS integration (Greenhouse, Lever) for real candidate sourcing
- Recruiter feedback loop (thumbs up/down) to improve ranking
- Vector-based semantic retrieval (pgvector or Pinecone)
- Multi-JD batch processing
- Candidate engagement tracking

---

## Honest Description

ScoutFlow is accurately described as a **modular hybrid AI recruiter workflow with deterministic guardrails**. It is not fully autonomous — it requires a job description as input and a human recruiter to act on the output. It is not a simple dashboard — every score has AI-generated or algorithmically-derived reasoning behind it.
