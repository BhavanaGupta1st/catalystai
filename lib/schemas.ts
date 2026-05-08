import { z } from "zod";

// ─── Candidate ───────────────────────────────────────────────────────────────
export const CandidateSchema = z.object({
  id: z.string(),
  name: z.string(),
  current_title: z.string(),
  location: z.string(),
  work_mode: z.enum(["remote", "hybrid", "office"]),
  years_experience: z.number(),
  skills: z.array(z.string()),
  domains: z.array(z.string()),
  expected_ctc_lpa: z.number(),
  notice_period_days: z.number(),
  summary: z.string(),
  intent_profile: z.enum([
    "actively_looking",
    "open_to_opportunities",
    "not_looking",
  ]),
});
export type Candidate = z.infer<typeof CandidateSchema>;

// ─── Planner ─────────────────────────────────────────────────────────────────
export const PlanSchema = z.object({
  target_role: z.string(),
  seniority: z.enum(["junior", "mid", "senior", "lead", "principal"]),
  must_have_skills: z.array(z.string()),
  nice_to_have_skills: z.array(z.string()),
  preferred_location: z.string().optional(),
  preferred_work_mode: z.enum(["remote", "hybrid", "office", "any"]),
  domains: z.array(z.string()),
  max_ctc_lpa: z.number().optional(),
  ranking_priorities: z.array(z.string()),
  reasoning_summary: z.string(),
});
export type Plan = z.infer<typeof PlanSchema>;

// ─── Match Evaluation ────────────────────────────────────────────────────────
export const EvaluationSchema = z.object({
  candidate_id: z.string(),
  skills_score: z.number().min(0).max(100),
  experience_score: z.number().min(0).max(100),
  title_score: z.number().min(0).max(100),
  location_score: z.number().min(0).max(100),
  domain_score: z.number().min(0).max(100),
  match_score: z.number().min(0).max(100),
  fit_reasons: z.array(z.string()),
  risk_flags: z.array(z.string()),
  explanation: z.string(),
});
export type Evaluation = z.infer<typeof EvaluationSchema>;

// ─── Interest Classification ──────────────────────────────────────────────────
export const InterestSchema = z.object({
  candidate_id: z.string(),
  interest_level: z.enum(["high", "medium", "low"]),
  interest_score: z.number().min(0).max(100),
  simulated_reply: z.string(),
  interest_reasoning: z.string(),
});
export type Interest = z.infer<typeof InterestSchema>;

// ─── Shortlisted Candidate ───────────────────────────────────────────────────
export const ShortlistEntrySchema = z.object({
  candidate: CandidateSchema,
  evaluation: EvaluationSchema,
  interest: InterestSchema,
  outreach_draft: z.string(),
  final_score: z.number().min(0).max(100),
  rank: z.number(),
  next_action: z.string(),
  ranking_explanation: z.string(),
});
export type ShortlistEntry = z.infer<typeof ShortlistEntrySchema>;

// ─── Scout Response ───────────────────────────────────────────────────────────
export const ScoutResponseSchema = z.object({
  plan: PlanSchema,
  shortlist: z.array(ShortlistEntrySchema),
  total_candidates_screened: z.number(),
  likely_interested: z.number(),
  shortlist_ready: z.number(),
  estimated_hours_saved: z.number(),
  mode: z.enum(["agent", "fallback"]),
  provider_used: z.string(),
  workflow_steps: z.array(
    z.object({
      step: z.string(),
      status: z.enum(["complete", "skipped", "fallback"]),
      detail: z.string(),
    })
  ),
});
export type ScoutResponse = z.infer<typeof ScoutResponseSchema>;
