"use client";
import { Zap } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-20 pb-16 px-6 text-center">
      {/* Background gradient blob */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 800px 500px at 50% -100px, rgba(212,168,75,0.12) 0%, transparent 70%)",
        }}
      />

      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-semibold tracking-widest uppercase"
        style={{ background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid rgba(212,168,75,0.25)" }}>
        <Zap size={12} />
        Deccan AI · Catalyst Challenge
      </div>

      {/* Headline */}
      <h1
        className="text-5xl md:text-6xl font-bold mb-4 leading-tight"
        style={{ fontFamily: "'Playfair Display', serif", color: "var(--text-primary)" }}
      >
        ScoutFlow
      </h1>

      <p className="text-lg md:text-xl mb-3 font-light max-w-xl mx-auto"
        style={{ color: "var(--text-secondary)" }}>
        AI-Powered Talent Scouting & Engagement
      </p>

      <p className="text-sm max-w-2xl mx-auto leading-relaxed" style={{ color: "var(--text-muted)" }}>
        Paste a job description. The workflow plans, retrieves, evaluates, drafts outreach,
        simulates responses, and delivers a ranked shortlist — with every decision explained.
      </p>

      {/* Divider */}
      <div className="mt-10 mx-auto w-24 h-px" style={{ background: "var(--border-light)" }} />
    </section>
  );
}
