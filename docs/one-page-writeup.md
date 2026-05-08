# ScoutFlow — One-Page Writeup

## The Problem

Recruiters spend 60–80% of their sourcing time on work that doesn't require human judgment: reading JDs, scanning candidate profiles, writing first-touch outreach, and waiting to see if candidates reply. The remaining 20% — deciding who's *really* a fit and why — is where their expertise matters. ScoutFlow automates the first 80%.

## The Solution

ScoutFlow is a **modular hybrid AI recruiter workflow** that accepts a raw job description and produces a recruiter-ready shortlist in under 60 seconds. It combines LLM reasoning with deterministic guardrails to ensure output is both intelligent and reliable.

The pipeline:
1. **Parses the JD** into a structured hiring plan (role, seniority, skills, domain, priorities)
2. **Retrieves** a relevant candidate pool from a structured database using multi-signal matching
3. **Evaluates** each candidate across 5 dimensions with reasoning and risk flagging
4. **Drafts personalized outreach** for each top candidate
5. **Simulates candidate responses** and classifies interest (high/medium/low)
6. **Ranks by Final Score** = 70% Match + 30% Interest — with next-action recommendations

## Why It's Actually Agentic

ScoutFlow is not a lookup engine with a pretty UI. It:
- Makes **planning decisions** (what matters for this hire?)
- Makes **evaluation decisions** (why does this candidate fit?)
- **Acts** (generates outreach, not just scores)
- **Interprets** (simulates and classifies candidate intent)
- **Explains** (every score and recommendation has reasoning)

It is honest that retrieval and final scoring are deterministic. The system is described accurately as a **modular hybrid AI recruiter workflow with deterministic guardrails** — not a fully autonomous agent.

## Why Not Multi-Agent

A multi-agent design (multiple LLMs exchanging messages) would add complexity, cost, and latency with no benefit for a linear recruiter workflow. One orchestrator calling focused modules is the right architecture: simpler to build, easier to debug, faster on free-tier APIs, and more demo-stable.

## Business Value

| Metric | Without ScoutFlow | With ScoutFlow |
|--------|-----------------|----------------|
| Candidates screened | 35 (manual, ~18 hrs) | 35 (automated, ~45 sec) |
| Shortlist ready | After 2-3 days | Immediately |
| Outreach drafted | 1-2 hrs | Instant, personalized |
| Interest assessed | After reply waiting | Simulated upfront |

## Tech Stack

Next.js App Router · TypeScript · Tailwind CSS · Vercel AI SDK · Groq (free tier) · Gemini (free tier) · Zod · Local JSON dataset · Vercel-deployable

## Free-Tier Strategy

Uses Groq's free tier (llama-3.3-70b-versatile, ~2s per call) as primary. Falls back to Gemini free tier, then to deterministic heuristics. The app is fully functional with zero API cost.
