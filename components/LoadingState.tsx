"use client";

const STEPS = [
  { icon: "🎯", label: "Parse JD", detail: "Extracts role, seniority, skills, domains" },
  { icon: "🔍", label: "Retrieve Candidates", detail: "Skill overlap + title + domain matching" },
  { icon: "⚖️", label: "Evaluate Fit", detail: "5-dimension match scoring with reasoning" },
  { icon: "✉️", label: "Draft Outreach", detail: "Personalized per-candidate message" },
  { icon: "💬", label: "Simulate Response", detail: "Interest classification + reply simulation" },
  { icon: "🏆", label: "Rank & Shortlist", detail: "Final Score = 70% Match + 30% Interest" },
];

export default function LoadingState() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="card p-8 text-center" style={{ borderColor: "var(--border-light)" }}>
        {/* Spinner */}
        <div className="flex justify-center mb-6">
          <div
            className="w-14 h-14 rounded-full border-4 border-t-transparent animate-spin"
            style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }}
          />
        </div>

        <h3 className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
          Running Workflow…
        </h3>
        <p className="text-xs mb-8" style={{ color: "var(--text-muted)" }}>
          ScoutFlow is executing the full pipeline. This may take 15–45 seconds with AI mode.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {STEPS.map((step, i) => (
            <div
              key={step.label}
              className="rounded-xl p-3 text-left"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                animationDelay: `${i * 200}ms`,
              }}
            >
              <div className="text-xl mb-1">{step.icon}</div>
              <div className="text-xs font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>
                {step.label}
              </div>
              <div className="skeleton h-3 w-full rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
