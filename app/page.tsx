"use client";
import { useState } from "react";
import { ScoutResponse } from "@/lib/schemas";
import Hero from "@/components/Hero";
import KpiStrip from "@/components/KpiStrip";
import JdInput from "@/components/JdInput";
import PlannerPanel from "@/components/PlannerPanel";
import WorkflowPanel from "@/components/WorkflowPanel";
import ShortlistCard from "@/components/ShortlistCard";
import CandidateArchive from "@/components/CandidateArchive";
import ExportControls from "@/components/ExportControls";
import FilterBar from "@/components/FilterBar";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";
import { BookOpen, Database, ChevronDown, ChevronUp } from "lucide-react";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScoutResponse | null>(null);
  const [minMatch, setMinMatch] = useState(0);
  const [minInterest, setMinInterest] = useState(0);
  const [showArchive, setShowArchive] = useState(false);
  const [lastJd, setLastJd] = useState("");

  async function runScout(jd: string) {
    setLastJd(jd);
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/scout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jd }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Request failed");
      }
      const data: ScoutResponse = await res.json();
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  const filteredShortlist = result?.shortlist.filter(
    (e) =>
      e.evaluation.match_score >= minMatch &&
      e.interest.interest_score >= minInterest
  ) ?? [];

  return (
    <main className="min-h-screen" style={{ background: "var(--bg-base)" }}>
      {/* Hero */}
      <Hero />

      {/* KPI Strip */}
      <KpiStrip data={result} />

      {/* JD Input */}
      <JdInput onSubmit={runScout} loading={loading} />

      {/* Loading */}
      {loading && <LoadingState />}

      {/* Error */}
      {error && !loading && (
        <ErrorState message={error} onRetry={() => runScout(lastJd)} />
      )}

      {/* Results */}
      {result && !loading && (
        <div className="max-w-5xl mx-auto px-6 pb-24 space-y-8">
          {/* Mode banner */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs"
            style={{
              background: result.mode === "agent" ? "var(--green-dim)" : "var(--accent-dim)",
              border: `1px solid ${result.mode === "agent" ? "rgba(74,222,128,0.2)" : "rgba(212,168,75,0.2)"}`,
              color: result.mode === "agent" ? "var(--green)" : "var(--accent)",
            }}
          >
            {result.mode === "agent" ? "🤖" : "⚙️"}
            <span className="font-semibold">
              {result.mode === "agent"
                ? `Agent Mode — ${result.provider_used}`
                : "Fallback Mode — Deterministic heuristics (no API key detected)"}
            </span>
          </div>

          {/* Planner */}
          <PlannerPanel
            plan={result.plan}
            mode={result.mode}
            providerUsed={result.provider_used}
          />

          {/* Workflow */}
          <WorkflowPanel steps={result.workflow_steps} />

          {/* Export */}
          <ExportControls data={result} />

          {/* Filter + Shortlist */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h2
                className="text-base font-semibold"
                style={{ color: "var(--text-primary)", fontFamily: "'Playfair Display', serif" }}
              >
                Ranked Shortlist
              </h2>
              <span className="tag">{filteredShortlist.length} candidates</span>
            </div>

            <FilterBar
              minMatch={minMatch}
              minInterest={minInterest}
              onChange={(m, i) => {
                setMinMatch(m);
                setMinInterest(i);
              }}
            />

            {filteredShortlist.length === 0 ? (
              <div
                className="card p-8 text-center"
                style={{ color: "var(--text-muted)" }}
              >
                <p className="text-sm">No candidates match the current filters.</p>
                <button
                  className="mt-3 text-xs underline"
                  onClick={() => { setMinMatch(0); setMinInterest(0); }}
                  style={{ color: "var(--accent)" }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredShortlist.map((entry, i) => (
                  <ShortlistCard key={entry.candidate.id} entry={entry} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Logic Panel */}
          <div className="card p-6" style={{ borderColor: "var(--border-light)" }}>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={16} style={{ color: "var(--accent)" }} />
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                How ScoutFlow Works
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
              <div>
                <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  🤖 Agentic Steps (LLM)
                </p>
                <ul className="space-y-1.5 leading-relaxed">
                  <li>• <strong>Planner</strong> — Infers intent, seniority, priorities from raw JD text</li>
                  <li>• <strong>Match Evaluator</strong> — Reasons about fit with structured scoring</li>
                  <li>• <strong>Outreach Generator</strong> — Writes personalized messages per candidate</li>
                  <li>• <strong>Response Simulator</strong> — Simulates plausible replies, classifies interest</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  ⚙️ Deterministic Guardrails
                </p>
                <ul className="space-y-1.5 leading-relaxed">
                  <li>• <strong>Retrieval</strong> — Keyword + title + domain + work mode scoring</li>
                  <li>• <strong>Score Formula</strong> — Match = 40% skills + 20% exp + 20% title + 10% location + 10% domain</li>
                  <li>• <strong>Final Score</strong> — 70% Match + 30% Interest (pure math)</li>
                  <li>• <strong>Zod Validation</strong> — All LLM outputs schema-validated</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Candidate Archive toggle */}
          <div>
            <button
              id="toggle-archive-btn"
              onClick={() => setShowArchive(!showArchive)}
              className="flex items-center gap-2 text-sm font-semibold mb-4"
              style={{ color: "var(--text-secondary)" }}
            >
              <Database size={15} />
              Candidate Archive
              {showArchive ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showArchive && <CandidateArchive />}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer
        className="border-t mt-16 py-8 text-center text-xs"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <p>ScoutFlow · Deccan AI Catalyst Challenge · Modular Hybrid AI Recruiter Workflow</p>
        <p className="mt-1">Built with Next.js · Vercel AI SDK · Groq / Gemini · Zod</p>
      </footer>
    </main>
  );
}
