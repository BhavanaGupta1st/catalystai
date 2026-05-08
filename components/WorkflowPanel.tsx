"use client";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { ScoutResponse } from "@/lib/schemas";

interface Props {
  steps: ScoutResponse["workflow_steps"];
}

const STEP_ICONS: Record<string, string> = {
  Planner: "🎯",
  Retrieval: "🔍",
  Evaluation: "⚖️",
  Outreach: "✉️",
  "Response Simulation": "💬",
  Ranking: "🏆",
};

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  complete: { bg: "var(--green-dim)", text: "var(--green)", label: "LLM" },
  fallback: { bg: "var(--accent-dim)", text: "var(--accent)", label: "Deterministic" },
  skipped: { bg: "var(--border)", text: "var(--text-muted)", label: "Skipped" },
};

export default function WorkflowPanel({ steps }: Props) {
  return (
    <div className="card p-6 mb-6" style={{ borderColor: "var(--border-light)" }}>
      <div className="flex items-center gap-2 mb-5">
        <CheckCircle2 size={16} style={{ color: "var(--green)" }} />
        <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Workflow Execution
        </h2>
      </div>

      <div className="flex flex-col md:flex-row gap-2">
        {steps.map((step, i) => {
          const colors = STATUS_COLORS[step.status];
          const icon = STEP_ICONS[step.step] || "⚡";
          return (
            <div key={step.step} className="flex md:flex-col items-center gap-2 flex-1">
              {/* Step card */}
              <div
                className="flex-1 w-full rounded-xl p-3 text-center"
                style={{ background: "var(--bg-surface)", border: `1px solid var(--border)` }}
                title={step.detail}
              >
                <div className="text-lg mb-1">{icon}</div>
                <div className="text-xs font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  {step.step}
                </div>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: colors.bg, color: colors.text }}
                >
                  {colors.label}
                </span>
              </div>

              {/* Arrow */}
              {i < steps.length - 1 && (
                <ArrowRight
                  size={14}
                  className="flex-shrink-0 md:hidden"
                  style={{ color: "var(--text-muted)" }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Details */}
      <div className="mt-4 space-y-2">
        {steps.map((step) => (
          <div key={step.step} className="flex items-start gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <span className="font-medium" style={{ color: "var(--text-secondary)", minWidth: 120 }}>
              {step.step}:
            </span>
            <span>{step.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
