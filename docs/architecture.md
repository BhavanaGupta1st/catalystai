# ScoutFlow — Architecture Document

## System Description

**ScoutFlow** is a modular hybrid AI recruiter workflow implemented as a Next.js App Router application. It is honestly described as a **single-orchestrator pipeline** with 6 focused modules, each with LLM-powered logic and deterministic fallbacks.

---

## Pipeline Architecture

```
Client (Browser)
    │  POST /api/scout { jd: string }
    ▼
Orchestrator (app/api/scout/route.ts)
    │
    ├─► [1] Planner (lib/planner.ts)
    │       Input:  raw JD string
    │       LLM:    generateObject() → PlanSchema (Zod)
    │       Output: { target_role, seniority, must_have_skills, ... }
    │
    ├─► [2] Retrieval (lib/retrieval.ts)
    │       Input:  Plan + all candidates
    │       Logic:  title relevance + skill overlap + domain + work mode
    │       Output: Top 12 candidates with retrieval_score + rationale
    │
    ├─► [3] Match Evaluator (lib/evaluator.ts) — per candidate
    │       Input:  Candidate + Plan
    │       LLM:    generateObject() → EvaluationSchema (Zod)
    │       Output: { skills_score, experience_score, title_score, 
    │                 location_score, domain_score, match_score,
    │                 fit_reasons, risk_flags, explanation }
    │
    ├─► [4] Outreach (lib/outreach.ts) — per candidate
    │       Input:  Candidate + Evaluation + Plan
    │       LLM:    generateText() → personalized message
    │       Output: string (outreach draft)
    │
    ├─► [5] Simulator (lib/simulator.ts) — per candidate
    │       Input:  Candidate + outreach_draft + Plan
    │       LLM:    generateObject() → InterestSchema (Zod)
    │       Output: { interest_level, interest_score, 
    │                 simulated_reply, interest_reasoning }
    │
    └─► [6] Ranker (lib/ranker.ts)
            Input:  All (candidate, evaluation, interest, outreach) tuples
            Logic:  final_score = 0.7*match + 0.3*interest → sort → top 5
            Output: ShortlistEntry[] with rank + next_action + explanation
```

---

## Scoring Formula

```
Match Score =
  40% × skills_overlap_score
+ 20% × experience_fit_score  
+ 20% × title_similarity_score
+ 10% × location_workmode_fit_score
+ 10% × domain_relevance_score

Interest Score:
  Considers intent_profile, notice_period, work_mode_compat, role_alignment

Final Score = 0.70 × Match Score + 0.30 × Interest Score
```

---

## Provider Abstraction

```typescript
// lib/providers.ts
getProvider() → { model: LanguageModelV1 | null, name, modelId }

// Priority:
1. GROQ_API_KEY → groq("llama-3.3-70b-versatile")
2. GEMINI_API_KEY → google("gemini-2.0-flash")  
3. null → fallback mode
```

---

## Fallback Design

Every LLM module has a deterministic equivalent:

| LLM Module | Fallback |
|-----------|---------|
| `runPlanner()` | `fallbackPlanner()` — keyword extraction + regex |
| `runEvaluator()` | `fallbackEvaluator()` — weighted overlap scoring |
| `runOutreach()` | `fallbackOutreach()` — structured template |
| `runSimulator()` | `fallbackSimulator()` — intent profile heuristics |

Fallbacks produce identical output schemas, so the UI never changes.

---

## Data Flow

```
candidates.json (35 records)
    → Zod parse → Candidate[]
    → retrieveCandidates() → top 12
    → per-candidate: evaluate + outreach + simulate
    → rankCandidates() → ShortlistEntry[5]
    → ScoutResponse → NextResponse.json()
```

---

## Key Design Decisions

1. **No streaming** — Single JSON response. Simpler to implement correctly. Streaming is a future enhancement.
2. **No database** — Local JSON file. Demo-stable, no infra dependencies.
3. **Zod everywhere** — All LLM outputs validated. Invalid outputs fall back to deterministic.
4. **Try/catch per module** — If any LLM call fails mid-pipeline, that step falls back and the rest continues.
5. **Sequential pipeline** — Not parallel. Enables progressive fallback and easier debugging.
