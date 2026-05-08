"use client";
import { useState, useEffect } from "react";
import { Candidate } from "@/lib/schemas";
import { MapPin, Briefcase, Wifi } from "lucide-react";

export default function CandidateArchive() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/candidates")
      .then((r) => r.json())
      .then((d) => setCandidates(d.candidates))
      .finally(() => setLoading(false));
  }, []);

  const filtered = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.current_title.toLowerCase().includes(search.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(search.toLowerCase())) ||
      c.location.toLowerCase().includes(search.toLowerCase())
  );

  const intentColor: Record<string, string> = {
    actively_looking: "var(--green)",
    open_to_opportunities: "var(--accent)",
    not_looking: "var(--red)",
  };
  const intentLabel: Record<string, string> = {
    actively_looking: "Active",
    open_to_opportunities: "Open",
    not_looking: "Passive",
  };

  return (
    <div className="card p-6" style={{ borderColor: "var(--border-light)" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Candidate Archive
          <span className="ml-2 text-xs font-normal" style={{ color: "var(--text-muted)" }}>
            ({filtered.length} of {candidates.length})
          </span>
        </h2>
        <input
          id="archive-search"
          type="search"
          placeholder="Search by name, title, skill…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="text-xs px-3 py-2 rounded-lg outline-none"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            width: 220,
          }}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-10 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Name", "Title", "Location", "Mode", "Exp", "CTC (LPA)", "Notice", "Intent", "Skills"].map((h) => (
                  <th
                    key={h}
                    className="pb-2 pr-4 text-left font-semibold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className="transition-colors"
                  style={{ borderBottom: "1px solid var(--border)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-card-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <td className="py-3 pr-4 font-medium" style={{ color: "var(--text-primary)" }}>
                    {c.name}
                  </td>
                  <td className="py-3 pr-4" style={{ color: "var(--text-secondary)" }}>
                    {c.current_title}
                  </td>
                  <td className="py-3 pr-4" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1">
                      <MapPin size={10} /> {c.location}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="tag capitalize">{c.work_mode}</span>
                  </td>
                  <td className="py-3 pr-4" style={{ color: "var(--text-muted)" }}>
                    {c.years_experience}y
                  </td>
                  <td className="py-3 pr-4" style={{ color: "var(--text-muted)" }}>
                    ₹{c.expected_ctc_lpa}
                  </td>
                  <td className="py-3 pr-4" style={{ color: "var(--text-muted)" }}>
                    {c.notice_period_days}d
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="font-medium"
                      style={{ color: intentColor[c.intent_profile] }}
                    >
                      {intentLabel[c.intent_profile]}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.skills.slice(0, 3).map((s) => (
                        <span key={s} className="tag">{s}</span>
                      ))}
                      {c.skills.length > 3 && (
                        <span className="tag">+{c.skills.length - 3}</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center py-8 text-xs" style={{ color: "var(--text-muted)" }}>
              No candidates match your search.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
