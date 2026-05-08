import { generateText } from "ai";
import { LanguageModelV1 } from "ai";
import { Candidate, Evaluation, Plan } from "./schemas";

// ─── LLM Outreach Generator ───────────────────────────────────────────────────
export async function runOutreach(
  candidate: Candidate,
  evaluation: Evaluation,
  plan: Plan,
  model: LanguageModelV1
): Promise<string> {
  const { text } = await generateText({
    model,
    prompt: `You are a thoughtful technical recruiter writing a concise, personalized outreach message to a candidate.

ROLE: ${plan.target_role} (${plan.seniority} level)
KEY REQUIREMENTS: ${plan.must_have_skills.join(", ")}
DOMAINS: ${plan.domains.join(", ")}

CANDIDATE:
Name: ${candidate.name}
Title: ${candidate.current_title} | ${candidate.years_experience} years experience
Skills: ${candidate.skills.slice(0, 6).join(", ")}
Summary: ${candidate.summary}

WHY THEY FIT: ${evaluation.fit_reasons.slice(0, 2).join("; ")}

Write a 3-4 sentence outreach message that:
1. Opens with a specific reference to their background (not generic)
2. Explains why this role is relevant to them personally
3. Mentions the work mode (${plan.preferred_work_mode}) and domain focus (${plan.domains[0]})
4. Ends with a low-pressure call to action

Be warm, professional, and specific. Do NOT use hollow phrases like "exciting opportunity" or "dynamic team". No subject line needed.`,
    maxTokens: 200,
  });
  return text.trim();
}

// ─── Fallback Outreach ────────────────────────────────────────────────────────
export function fallbackOutreach(
  candidate: Candidate,
  evaluation: Evaluation,
  plan: Plan
): string {
  const matchedSkill = plan.must_have_skills.find((s) =>
    candidate.skills.map((x) => x.toLowerCase()).includes(s.toLowerCase())
  ) || candidate.skills[0];

  const modeNote =
    plan.preferred_work_mode === "any"
      ? "The team is flexible on work mode"
      : `This is a ${plan.preferred_work_mode} role`;

  return `Hi ${candidate.name.split(" ")[0]}, I came across your profile and your ${candidate.years_experience}-year background in ${matchedSkill} stood out for a ${plan.seniority}-level ${plan.target_role} role we're building for. The work is squarely in the ${plan.domains[0] || "tech"} space — which aligns well with your experience at ${candidate.current_title}. ${modeNote}. Would you be open to a 15-minute chat to see if there's a fit?`;
}
