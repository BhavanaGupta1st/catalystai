import { generateObject } from "ai";
import { LanguageModelV1 } from "ai";
import { Candidate, Evaluation, EvaluationSchema, Plan } from "./schemas";

// ─── LLM Evaluator ───────────────────────────────────────────────────────────
export async function runEvaluator(
  candidate: Candidate,
  plan: Plan,
  model: LanguageModelV1
): Promise<Evaluation> {
  const { object } = await generateObject({
    model,
    schema: EvaluationSchema,
    prompt: `You are a senior technical recruiter evaluating a candidate for a role.

ROLE PLAN:
Target Role: ${plan.target_role}
Seniority: ${plan.seniority}
Must-Have Skills: ${plan.must_have_skills.join(", ")}
Nice-to-Have Skills: ${plan.nice_to_have_skills.join(", ")}
Work Mode: ${plan.preferred_work_mode}
Domains: ${plan.domains.join(", ")}

CANDIDATE PROFILE:
Name: ${candidate.name}
Current Title: ${candidate.current_title}
Experience: ${candidate.years_experience} years
Skills: ${candidate.skills.join(", ")}
Domains: ${candidate.domains.join(", ")}
Location: ${candidate.location}, Work Mode: ${candidate.work_mode}
Summary: ${candidate.summary}

Score each dimension 0-100:
- skills_score: how well their skills match must-have + nice-to-have skills (40% weight)
- experience_score: how well their years/depth match the seniority level (20% weight)
- title_score: how similar their current title is to the target role (20% weight)
- location_score: location/work mode compatibility (10% weight)
- domain_score: domain relevance (10% weight)

Compute match_score = 0.4*skills + 0.2*experience + 0.2*title + 0.1*location + 0.1*domain

Provide:
- fit_reasons: 2-4 specific reasons this candidate is a good fit
- risk_flags: 1-3 honest risks or gaps
- explanation: 1-2 sentence plain English recruiter summary

candidate_id must be exactly: ${candidate.id}`,
  });
  return object;
}

// ─── Deterministic Evaluator ──────────────────────────────────────────────────
export function fallbackEvaluator(candidate: Candidate, plan: Plan): Evaluation {
  const allPlanSkills = [...plan.must_have_skills, ...plan.nice_to_have_skills];
  const candidateSkillsLower = candidate.skills.map((s) => s.toLowerCase());

  // Skills score — must-haves weighted 2x
  const mustMatches = plan.must_have_skills.filter((s) =>
    candidateSkillsLower.includes(s.toLowerCase())
  ).length;
  const niceMatches = plan.nice_to_have_skills.filter((s) =>
    candidateSkillsLower.includes(s.toLowerCase())
  ).length;
  const skillsDenom =
    plan.must_have_skills.length * 2 + plan.nice_to_have_skills.length;
  const skills_score =
    skillsDenom > 0
      ? Math.min(Math.round(((mustMatches * 2 + niceMatches) / skillsDenom) * 100), 100)
      : 50;

  // Experience score
  const seniorityYears: Record<string, [number, number]> = {
    junior: [0, 2],
    mid: [2, 5],
    senior: [5, 9],
    lead: [7, 12],
    principal: [10, 20],
  };
  const [minY, maxY] = seniorityYears[plan.seniority] || [3, 7];
  const exp = candidate.years_experience;
  let experience_score = 100;
  if (exp < minY) experience_score = Math.max(0, Math.round(70 - (minY - exp) * 15));
  else if (exp > maxY + 3) experience_score = 70; // overqualified penalty

  // Title score
  const targetWords = plan.target_role.toLowerCase().split(/\s+/);
  const titleWords = candidate.current_title.toLowerCase().split(/\s+/);
  const titleMatches = targetWords.filter((w) => w.length > 3 && titleWords.some((tw) => tw.includes(w))).length;
  const title_score = Math.min(Math.round((titleMatches / Math.max(targetWords.length, 1)) * 100), 100);

  // Location/work mode
  const location_score =
    plan.preferred_work_mode === "any" || candidate.work_mode === plan.preferred_work_mode
      ? 100
      : 40;

  // Domain
  const planDomainsLower = plan.domains.map((d) => d.toLowerCase());
  const domainMatches = candidate.domains.filter((d) =>
    planDomainsLower.includes(d.toLowerCase())
  ).length;
  const domain_score = plan.domains.length
    ? Math.min(Math.round((domainMatches / plan.domains.length) * 100), 100)
    : 50;

  const match_score = Math.round(
    skills_score * 0.4 +
      experience_score * 0.2 +
      title_score * 0.2 +
      location_score * 0.1 +
      domain_score * 0.1
  );

  const matchedSkills = allPlanSkills.filter((s) =>
    candidateSkillsLower.includes(s.toLowerCase())
  );

  const fit_reasons: string[] = [];
  if (matchedSkills.length > 0)
    fit_reasons.push(`Matched skills: ${matchedSkills.slice(0, 3).join(", ")}`);
  if (experience_score >= 80)
    fit_reasons.push(`${candidate.years_experience} years experience aligns with ${plan.seniority} level`);
  if (title_score >= 60)
    fit_reasons.push(`Current title "${candidate.current_title}" is relevant to ${plan.target_role}`);
  if (domain_score >= 70)
    fit_reasons.push(`Domain background in ${candidate.domains.join(", ")} matches role context`);
  if (fit_reasons.length === 0)
    fit_reasons.push("General technical background may be transferable");

  const risk_flags: string[] = [];
  if (skills_score < 50) risk_flags.push("Limited direct skill overlap with must-haves");
  if (experience_score < 60) risk_flags.push("Experience level may not match seniority requirement");
  if (location_score < 60) risk_flags.push(`Work mode preference (${candidate.work_mode}) may conflict`);

  return {
    candidate_id: candidate.id,
    skills_score,
    experience_score,
    title_score,
    location_score,
    domain_score,
    match_score,
    fit_reasons,
    risk_flags,
    explanation: `${candidate.name} scores ${match_score}/100 on match. ${fit_reasons[0] || ""}. ${risk_flags[0] || ""}`,
  };
}
