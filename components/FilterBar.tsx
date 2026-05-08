"use client";

interface Props {
  minMatch: number;
  minInterest: number;
  onChange: (minMatch: number, minInterest: number) => void;
}

export default function FilterBar({ minMatch, minInterest, onChange }: Props) {
  return (
    <div
      className="flex flex-wrap items-center gap-6 px-5 py-3 rounded-xl mb-5"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
    >
      <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
        FILTER SHORTLIST
      </span>

      <label className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
        Min Match Score
        <input
          id="filter-match"
          type="range"
          min={0}
          max={100}
          step={5}
          value={minMatch}
          onChange={(e) => onChange(Number(e.target.value), minInterest)}
          className="w-24 accent-[#d4a84b]"
        />
        <span className="w-7 font-bold" style={{ color: "var(--accent)" }}>{minMatch}</span>
      </label>

      <label className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
        Min Interest Score
        <input
          id="filter-interest"
          type="range"
          min={0}
          max={100}
          step={5}
          value={minInterest}
          onChange={(e) => onChange(minMatch, Number(e.target.value))}
          className="w-24 accent-[#d4a84b]"
        />
        <span className="w-7 font-bold" style={{ color: "var(--accent)" }}>{minInterest}</span>
      </label>

      <button
        onClick={() => onChange(0, 0)}
        className="text-xs underline"
        style={{ color: "var(--text-muted)" }}
      >
        Reset
      </button>
    </div>
  );
}
