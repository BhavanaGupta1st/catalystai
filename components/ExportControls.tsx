"use client";
import { ScoutResponse } from "@/lib/schemas";
import { Download } from "lucide-react";

interface Props {
  data: ScoutResponse;
}

export default function ExportControls({ data }: Props) {
  function exportJson() {
    const payload = {
      exported_at: new Date().toISOString(),
      plan: data.plan,
      shortlist: data.shortlist.map((e) => ({
        rank: e.rank,
        name: e.candidate.name,
        title: e.candidate.current_title,
        location: e.candidate.location,
        match_score: e.evaluation.match_score,
        interest_score: e.interest.interest_score,
        final_score: e.final_score,
        interest_level: e.interest.interest_level,
        fit_reasons: e.evaluation.fit_reasons,
        risk_flags: e.evaluation.risk_flags,
        outreach_draft: e.outreach_draft,
        simulated_reply: e.interest.simulated_reply,
        next_action: e.next_action,
      })),
      kpis: {
        total_screened: data.total_candidates_screened,
        likely_interested: data.likely_interested,
        shortlist_ready: data.shortlist_ready,
        hours_saved: data.estimated_hours_saved,
      },
      mode: data.mode,
      provider: data.provider_used,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scoutflow-shortlist-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex items-center justify-between px-6 py-4 rounded-xl mb-6"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div>
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Export Shortlist</p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          Download full shortlist with scores, reasoning, and outreach drafts as JSON
        </p>
      </div>
      <button
        id="export-json-btn"
        onClick={exportJson}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
        style={{ background: "var(--accent)", color: "#0c0d0f" }}
      >
        <Download size={14} />
        Export JSON
      </button>
    </div>
  );
}
