"use client";
import { useState } from "react";
import { Send, ChevronDown } from "lucide-react";

const SAMPLE_JDS = [
  {
    label: "Senior AI Engineer",
    jd: `We are hiring a Senior AI Engineer to join our applied AI team in Bangalore (hybrid).

Requirements:
- 5+ years of software engineering, with 3+ years in AI/ML
- Strong Python skills with experience in LangChain, LLM APIs (OpenAI, Gemini, or similar)
- Experience building RAG pipelines, agents, or LLM-powered products
- FastAPI or similar for serving models
- Familiarity with vector databases (Pinecone, Weaviate, or Chroma)
- Experience with prompt engineering and evaluation

Nice to have:
- MLOps experience (MLflow, Kubeflow)
- Background in fintech or SaaS

We value shipping speed, ownership, and curiosity. Startup experience is a plus.
Budget: up to ₹35 LPA.`,
  },
  {
    label: "Full Stack Engineer",
    jd: `Looking for a Full Stack Engineer with 3–5 years of experience for a remote-friendly B2B SaaS product.

Must have:
- React and Next.js (App Router preferred)
- TypeScript
- Node.js or Python backend
- PostgreSQL or MongoDB
- REST API design

Nice to have:
- Tailwind CSS
- Experience with SaaS or edtech products
- Exposure to CI/CD and Docker

You'll own features end-to-end and work closely with design and product. Budget: ₹20 LPA.`,
  },
  {
    label: "Data Engineer",
    jd: `Hiring a Data Engineer for our growing analytics team in Hyderabad or remote.

You should have:
- 4+ years in data engineering
- Proficiency in Python, SQL, dbt, and Airflow
- Experience with data warehouses: Snowflake or BigQuery
- Kafka or Spark experience is a strong plus
- Strong understanding of data modeling and pipeline observability

The role involves building and maintaining our core data platform and working with data scientists on feature delivery. Fintech domain experience preferred. CTC up to ₹30 LPA.`,
  },
];

interface Props {
  onSubmit: (jd: string) => void;
  loading: boolean;
}

export default function JdInput({ onSubmit, loading }: Props) {
  const [jd, setJd] = useState("");
  const [sampleOpen, setSampleOpen] = useState(false);

  function loadSample(sample: string) {
    setJd(sample);
    setSampleOpen(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-6 mb-10">
      <div className="card p-6" style={{ borderColor: "var(--border-light)" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <label className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Job Description
          </label>

          {/* Sample selector */}
          <div className="relative">
            <button
              id="sample-jd-btn"
              onClick={() => setSampleOpen(!sampleOpen)}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-light)",
                color: "var(--text-secondary)",
              }}
            >
              Load Sample JD
              <ChevronDown size={12} className={`transition-transform ${sampleOpen ? "rotate-180" : ""}`} />
            </button>
            {sampleOpen && (
              <div
                className="absolute right-0 top-8 w-56 z-10 rounded-xl overflow-hidden shadow-2xl"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border-light)" }}
              >
                {SAMPLE_JDS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => loadSample(s.jd)}
                    className="w-full text-left px-4 py-3 text-xs transition-colors hover:bg-[var(--bg-card-hover)]"
                    style={{ color: "var(--text-secondary)", borderBottom: "1px solid var(--border)" }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          id="jd-textarea"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste your job description here... (role, required skills, seniority, location, domain)"
          rows={9}
          className="w-full text-sm resize-none rounded-lg p-4 outline-none transition-colors"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            lineHeight: "1.7",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {jd.length} chars · {jd.trim().split(/\s+/).filter(Boolean).length} words
          </span>

          <button
            id="run-scout-btn"
            onClick={() => onSubmit(jd)}
            disabled={loading || jd.trim().length < 20}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: "var(--accent)",
              color: "#0c0d0f",
            }}
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25" />
                  <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Running workflow…
              </>
            ) : (
              <>
                <Send size={14} />
                Run ScoutFlow
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
