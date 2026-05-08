import { Candidate, Plan } from "./schemas";

// Deterministic retrieval — keyword overlap + title relevance
// Returns top N candidates sorted by retrieval score

function titleRelevance(candidateTitle: string, targetRole: string): number {
  const ct = candidateTitle.toLowerCase();
  const tr = targetRole.toLowerCase();
  const trWords = tr.split(/\s+/);
  const matches = trWords.filter((w) => w.length > 3 && ct.includes(w));
  return Math.min((matches.length / Math.max(trWords.length, 1)) * 100, 100);
}

function skillOverlap(candidateSkills: string[], planSkills: string[]): number {
  if (!planSkills.length) return 50;
  const cs = candidateSkills.map((s) => s.toLowerCase());
  const matches = planSkills.filter((s) => cs.includes(s.toLowerCase()));
  return Math.round((matches.length / planSkills.length) * 100);
}

function domainRelevance(candidateDomains: string[], planDomains: string[]): number {
  if (!planDomains.length) return 50;
  const cd = candidateDomains.map((d) => d.toLowerCase());
  const matches = planDomains.filter((d) => cd.includes(d.toLowerCase()));
  return Math.min(Math.round((matches.length / planDomains.length) * 100), 100);
}

function workModeScore(
  candidateMode: Candidate["work_mode"],
  planMode: Plan["preferred_work_mode"]
): number {
  if (planMode === "any") return 100;
  return candidateMode === planMode ? 100 : 40;
}

export interface RetrievalResult {
  candidate: Candidate;
  retrieval_score: number;
  retrieval_rationale: string;
}

export function retrieveCandidates(
  candidates: Candidate[],
  plan: Plan,
  topN: number = 12
): RetrievalResult[] {
  const allSkills = [...plan.must_have_skills, ...plan.nice_to_have_skills];

  const scored = candidates.map((c) => {
    const title = titleRelevance(c.current_title, plan.target_role);
    const skills = skillOverlap(c.skills, allSkills);
    const domain = domainRelevance(c.domains, plan.domains);
    const workMode = workModeScore(c.work_mode, plan.preferred_work_mode);

    // Weighted retrieval score
    const retrieval_score = Math.round(
      title * 0.35 + skills * 0.4 + domain * 0.15 + workMode * 0.1
    );

    const matchedSkills = allSkills.filter((s) =>
      c.skills.map((x) => x.toLowerCase()).includes(s.toLowerCase())
    );

    const rationale = `Title match: ${Math.round(title)}% | Skills: ${matchedSkills.join(", ") || "none"} | Domain: ${c.domains.join(", ")} | Mode: ${c.work_mode}`;

    return { candidate: c, retrieval_score, retrieval_rationale: rationale };
  });

  return scored
    .sort((a, b) => b.retrieval_score - a.retrieval_score)
    .slice(0, topN);
}
