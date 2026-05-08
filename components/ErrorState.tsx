"use client";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-4">
      <div
        className="card p-6 flex flex-col items-center text-center gap-4"
        style={{ borderColor: "rgba(248,113,113,0.3)" }}
      >
        <AlertCircle size={32} style={{ color: "var(--red)" }} />
        <div>
          <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
            Something went wrong
          </h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {message}
          </p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: "var(--red-dim)", color: "var(--red)", border: "1px solid rgba(248,113,113,0.3)" }}
          >
            <RefreshCw size={13} />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
