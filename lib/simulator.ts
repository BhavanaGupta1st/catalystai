import { generateObject } from "ai";
import { LanguageModelV1 } from "ai";
import { Candidate, Interest, InterestSchema, Plan } from "./schemas";

// ─── LLM Response Simulator ───────────────────────────────────────────────────
export async function runSimulator(
  candidate: Candidate,
  outreachDraft: string,
  plan: Plan,
  model: LanguageModelV1
): Promise<Interest> {
  const { object } = await generateObject({
    model,
    schema: InterestSchema,
    prompt: `You are simulating a realistic candidate response to a recruiter outreach.

CANDIDATE:
Name: ${candidate.name}
Current Title: ${candidate.current_title}
Intent Profile: ${candidate.intent_profile}
Notice Period: ${candidate.notice_period_days} days
Work Mode Preference: ${candidate.work_mode}
Summary: ${candidate.summary}

ROLE BEING OFFERED:
Role: ${plan.target_role} (${plan.seniority})
Work Mode: ${plan.preferred_work_mode}
Domains: ${plan.domains.join(", ")}

OUTREACH SENT:
${outreachDraft}

Simulate a realistic reply from this candidate. Consider:
- "actively_looking" candidates are eager and responsive
- "open_to_opportunities" candidates are cautious but curious
- "not_looking" candidates are politely skeptical or decline
- Long notice periods (>60 days) reduce interest score
- Work mode mismatch reduces interest
- Strong role-background alignment increases interest

Classify interest_level as high/medium/low.
interest_score: 0-100 (high >= 70, medium 40-69, low < 40)
simulated_reply: a realistic 2-3 sentence reply the candidate would send
interest_reasoning: 1-2 sentences explaining the classification

candidate_id must be exactly: ${candidate.id}`,
  });
  return object;
}

// ─── Fallback Simulator ────────────────────────────────────────────────────────
export function fallbackSimulator(
  candidate: Candidate,
  plan: Plan
): Interest {
  let base_score = 50;

  // Intent profile adjustment
  if (candidate.intent_profile === "actively_looking") base_score += 30;
  else if (candidate.intent_profile === "open_to_opportunities") base_score += 10;
  else base_score -= 20; // not_looking

  // Work mode compatibility
  if (plan.preferred_work_mode !== "any" && candidate.work_mode !== plan.preferred_work_mode) {
    base_score -= 15;
  }

  // Notice period penalty
  if (candidate.notice_period_days > 60) base_score -= 10;
  else if (candidate.notice_period_days <= 30) base_score += 5;

  const interest_score = Math.min(Math.max(base_score, 5), 95);

  let interest_level: Interest["interest_level"] = "medium";
  if (interest_score >= 70) interest_level = "high";
  else if (interest_score < 40) interest_level = "low";

  const replies: Record<string, string> = {
    actively_looking: `Hi! Thanks for reaching out — this sounds like a great fit. I'm actively exploring new opportunities and the ${plan.target_role} role in ${plan.domains[0] || "tech"} is right up my alley. Happy to connect for a call this week.`,
    open_to_opportunities: `Thanks for the message. I'm not actively searching, but the role does sound interesting. Could you share more details about the team structure and growth trajectory? That would help me assess the fit better.`,
    not_looking: `Appreciate you thinking of me. I'm quite settled in my current role right now and not really looking to make a move. Maybe we can connect down the line if something changes.`,
  };

  const simulated_reply = replies[candidate.intent_profile];

  return {
    candidate_id: candidate.id,
    interest_level,
    interest_score,
    simulated_reply,
    interest_reasoning: `${candidate.name} is "${candidate.intent_profile.replace(/_/g, " ")}" with ${candidate.notice_period_days}-day notice. Interest score reflects ${interest_level} engagement likelihood given their current posture${plan.preferred_work_mode !== "any" && candidate.work_mode !== plan.preferred_work_mode ? " and work mode mismatch" : ""}.`,
  };
}
