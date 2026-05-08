"use client";
import { Plan } from "@/lib/schemas";
import { Target, Layers, MapPin, Wifi } from "lucide-react";

interface Props {
  plan: Plan;
  mode: "agent" | "fallback";
  providerUsed: string;
}

export default function PlannerPanel({ plan, mode, providerUsed }: Props) {
  return (
    <div className="card p-6 mb-6" style={{ borderColor: "var(--border-light)" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Target size={16} style={{ color: "var(--accent)" }} />
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Planner Output
          </h2>
        </div>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-medium"
          style={{
            background: mode === "agent" ? "var(--green-dim)" : "var(--accent-dim)",
            color: mode === "agent" ? "var(--green)" : "var(--accent)",
          }}
        >
          {mode === "agent" ? `🤖 Agent · ${providerUsed}` : "⚙️ Fallback · Deterministic"}
        </span>
      </div>

      {/* Role + seniority */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="card px-4 py-2 flex items-center gap-2" style={{ background: "var(--bg-surface)" }}>
          <Target size={13} style={{ color: "var(--accent)" }} />
          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {plan.target_role}
          </span>
          <span className="tag">{plan.seniority}</span>
        </div>
        <div className="card px-4 py-2 flex items-center gap-2" style={{ background: "var(--bg-surface)" }}>
          <MapPin size={13} style={{ color: "var(--text-muted)" }} />
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {plan.preferred_location || "Any Location"}
          </span>
        </div>
        <div className="card px-4 py-2 flex items-center gap-2" style={{ background: "var(--bg-surface)" }}>
          <Wifi size={13} style={{ color: "var(--text-muted)" }} />
          <span className="text-xs capitalize" style={{ color: "var(--text-secondary)" }}>
            {plan.preferred_work_mode}
          </span>
        </div>
      </div>

      {/* Skills */}
      <div className="grid md:grid-cols-2 gap-4 mb-5">
        <div>
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
            MUST-HAVE SKILLS
          </p>
          <div className="flex flex-wrap gap-2">
            {plan.must_have_skills.map((s) => (
              <span
                key={s}
                className="text-xs px-2.5 py-1 rounded-full font-medium"
                style={{ background: "var(--accent-dim)", color: "var(--accent)" }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
            NICE-TO-HAVE
          </p>
          <div className="flex flex-wrap gap-2">
            {plan.nice_to_have_skills.map((s) => (
              <span key={s} className="tag">
                {s}
              </span>
            ))}
            {plan.nice_to_have_skills.length === 0 && (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>None specified</span>
            )}
          </div>
        </div>
      </div>

      {/* Domains + priorities */}
      <div className="grid md:grid-cols-2 gap-4 mb-5">
        <div>
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
            DOMAINS
          </p>
          <div className="flex flex-wrap gap-2">
            {plan.domains.map((d) => (
              <span key={d} className="tag" style={{ background: "var(--blue-dim)", color: "var(--blue)" }}>
                {d}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
            RANKING PRIORITIES
          </p>
          <ol className="space-y-1">
            {plan.ranking_priorities.map((p, i) => (
              <li key={p} className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                <span
                  className="w-4 h-4 rounded-full text-center text-xs font-bold flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--border-light)", color: "var(--text-muted)" }}
                >
                  {i + 1}
                </span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Reasoning summary */}
      <div className="rounded-lg p-4" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>
          <Layers size={11} className="inline mr-1" />
          REASONING SUMMARY
        </p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {plan.reasoning_summary}
        </p>
      </div>
    </div>
  );
}
