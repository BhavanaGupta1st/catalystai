"use client";
import { useState } from "react";
import { ShortlistEntry } from "@/lib/schemas";
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Briefcase,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Mail,
  MessageSquare,
} from "lucide-react";

interface Props {
  entry: ShortlistEntry;
  index: number;
}

function ScoreBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className="text-xs font-semibold w-8 text-right" style={{ color: "var(--text-secondary)" }}>
        {value}
      </span>
    </div>
  );
}

function InterestBadge({ level }: { level: "high" | "medium" | "low" }) {
  const map = {
    high: { bg: "var(--green-dim)", color: "var(--green)", label: "High Interest" },
    medium: { bg: "var(--accent-dim)", color: "var(--accent)", label: "Medium Interest" },
    low: { bg: "var(--red-dim)", color: "var(--red)", label: "Low Interest" },
  };
  const { bg, color, label } = map[level];
  return (
    <span className="score-badge" style={{ background: bg, color }}>
      {label}
    </span>
  );
}

export default function ShortlistCard({ entry, index }: Props) {
  const [open, setOpen] = useState(false);
  const { candidate, evaluation, interest, outreach_draft, final_score, rank, next_action, ranking_explanation } = entry;

  const workModeColor =
    candidate.work_mode === "remote"
      ? "var(--green)"
      : candidate.work_mode === "hybrid"
      ? "var(--accent)"
      : "var(--blue)";

  return (
    <div
      className="card animate-fade-up"
      style={{
        animationDelay: `${index * 80}ms`,
        borderColor: rank === 1 ? "rgba(212,168,75,0.4)" : "var(--border)",
      }}
    >
      {/* Top bar */}
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between gap-4">
          {/* Rank + name */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
              style={{
                background: rank === 1 ? "var(--accent)" : "var(--border)",
                color: rank === 1 ? "#0c0d0f" : "var(--text-secondary)",
              }}
            >
              #{rank}
            </div>
            <div>
              <h3 className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
                {candidate.name}
              </h3>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {candidate.current_title}
              </p>
            </div>
          </div>

          {/* Final score + interest */}
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>Final</span>
              <span
                className="text-xl font-bold"
                style={{ color: final_score >= 70 ? "var(--accent)" : "var(--text-primary)" }}
              >
                {final_score}
              </span>
            </div>
            <InterestBadge level={interest.interest_level} />
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-3 mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {candidate.location}
          </span>
          <span className="flex items-center gap-1">
            <Briefcase size={11} /> {candidate.years_experience}y exp
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} /> {candidate.notice_period_days}d notice
          </span>
          <span
            className="flex items-center gap-1 font-medium"
            style={{ color: workModeColor }}
          >
            {candidate.work_mode}
          </span>
          <span>₹{candidate.expected_ctc_lpa} LPA</span>
        </div>

        {/* Score strip */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-2 mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
          <div>
            <p className="mb-1">Match</p>
            <ScoreBar value={evaluation.match_score} color="var(--accent)" />
          </div>
          <div>
            <p className="mb-1">Interest</p>
            <ScoreBar value={interest.interest_score} color={interest.interest_level === "high" ? "var(--green)" : interest.interest_level === "medium" ? "var(--accent)" : "var(--red)"} />
          </div>
          <div>
            <p className="mb-1">Final</p>
            <ScoreBar value={final_score} color="var(--blue)" />
          </div>
        </div>

        {/* Skills tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {candidate.skills.slice(0, 6).map((s) => (
            <span key={s} className="tag">{s}</span>
          ))}
        </div>

        {/* Next action */}
        <div
          className="mt-4 rounded-lg px-3 py-2.5 text-xs flex items-start gap-2"
          style={{ background: "var(--blue-dim)", color: "var(--blue)" }}
        >
          <TrendingUp size={12} className="flex-shrink-0 mt-0.5" />
          <span>{next_action}</span>
        </div>
      </div>

      {/* Expand toggle */}
      <button
        id={`expand-card-${rank}`}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-center gap-1 py-2.5 text-xs transition-colors"
        style={{
          color: "var(--text-muted)",
          borderTop: "1px solid var(--border)",
        }}
      >
        {open ? (
          <>
            <ChevronUp size={13} /> Hide reasoning
          </>
        ) : (
          <>
            <ChevronDown size={13} /> Show reasoning
          </>
        )}
      </button>

      {/* Expanded details */}
      {open && (
        <div className="px-5 pb-5 space-y-5 border-t" style={{ borderColor: "var(--border)" }}>
          {/* Sub-scores */}
          <div className="pt-4">
            <p className="text-xs font-semibold mb-3" style={{ color: "var(--text-muted)" }}>
              MATCH BREAKDOWN
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs" style={{ color: "var(--text-muted)" }}>
              {[
                { label: "Skills (40%)", val: evaluation.skills_score },
                { label: "Experience (20%)", val: evaluation.experience_score },
                { label: "Title (20%)", val: evaluation.title_score },
                { label: "Location (10%)", val: evaluation.location_score },
                { label: "Domain (10%)", val: evaluation.domain_score },
              ].map(({ label, val }) => (
                <div key={label}>
                  <p className="mb-1">{label}</p>
                  <ScoreBar value={val} color="var(--accent)" />
                </div>
              ))}
            </div>
          </div>

          {/* Fit reasons */}
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
              FIT REASONS
            </p>
            <ul className="space-y-1.5">
              {evaluation.fit_reasons.map((r) => (
                <li key={r} className="flex items-start gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  <CheckCircle size={12} className="flex-shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Risk flags */}
          {evaluation.risk_flags.length > 0 && (
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
                RISK FLAGS
              </p>
              <ul className="space-y-1.5">
                {evaluation.risk_flags.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                    <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" style={{ color: "var(--red)" }} />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Outreach draft */}
          <div>
            <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <Mail size={11} /> OUTREACH DRAFT
            </p>
            <div
              className="rounded-lg p-3 text-xs leading-relaxed italic"
              style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
            >
              {outreach_draft}
            </div>
          </div>

          {/* Simulated reply */}
          <div>
            <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
              <MessageSquare size={11} /> SIMULATED CANDIDATE REPLY
            </p>
            <div
              className="rounded-lg p-3 text-xs leading-relaxed"
              style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
            >
              &ldquo;{interest.simulated_reply}&rdquo;
            </div>
            <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
              {interest.interest_reasoning}
            </p>
          </div>

          {/* Ranking explanation */}
          <div
            className="rounded-lg p-3 text-xs leading-relaxed"
            style={{ background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid rgba(212,168,75,0.2)" }}
          >
            {ranking_explanation}
          </div>
        </div>
      )}
    </div>
  );
}
