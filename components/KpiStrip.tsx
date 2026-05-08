"use client";
import { Users, TrendingUp, CheckCircle, Clock } from "lucide-react";
import { ScoutResponse } from "@/lib/schemas";

interface Props {
  data: ScoutResponse | null;
}

const stats = [
  {
    key: "total_candidates_screened",
    label: "Candidates Screened",
    icon: Users,
    color: "var(--blue)",
    dimColor: "var(--blue-dim)",
    suffix: "",
  },
  {
    key: "likely_interested",
    label: "Likely Interested",
    icon: TrendingUp,
    color: "var(--accent)",
    dimColor: "var(--accent-dim)",
    suffix: "",
  },
  {
    key: "shortlist_ready",
    label: "Shortlist Ready",
    icon: CheckCircle,
    color: "var(--green)",
    dimColor: "var(--green-dim)",
    suffix: "",
  },
  {
    key: "estimated_hours_saved",
    label: "Recruiter Hours Saved",
    icon: Clock,
    color: "var(--accent)",
    dimColor: "var(--accent-dim)",
    suffix: "h",
  },
] as const;

export default function KpiStrip({ data }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 max-w-5xl mx-auto mb-10">
      {stats.map(({ key, label, icon: Icon, color, dimColor, suffix }) => {
        const value = data ? (data[key as keyof ScoutResponse] as number) : null;
        return (
          <div
            key={key}
            className="card p-4 flex flex-col gap-2"
            style={{ borderColor: "var(--border)" }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: dimColor }}
            >
              <Icon size={16} style={{ color }} />
            </div>
            <div className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
              {value !== null ? (
                <>
                  {value}
                  {suffix}
                </>
              ) : (
                <span className="skeleton inline-block w-12 h-6" />
              )}
            </div>
            <div className="text-xs" style={{ color: "var(--text-muted)" }}>
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
