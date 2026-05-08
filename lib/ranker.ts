import { Candidate, Evaluation, Interest, Plan, ShortlistEntry } from "./schemas";

export interface RankerInput {
  candidate: Candidate;
  evaluation: Evaluation;
  interest: Interest;
  outreach_draft: string;
}

function computeFinalScore(matchScore: number, interestScore: number): number {
  return Math.round(matchScore * 0.7 + interestScore * 0.3);
}

function getNextAction(entry: RankerInput, rank: number): string {
  const { candidate, interest, evaluation } = entry;
  if (interest.interest_level === "high" && evaluation.match_score >= 70) {
    return `Schedule technical screen immediately — high fit + high interest. Notice: ${candidate.notice_period_days} days.`;
  }
  if (interest.interest_level === "high" && evaluation.match_score < 70) {
    return `Warm follow-up call to assess gaps — they're interested but skills alignment needs verification.`;
  }
  if (interest.interest_level === "medium" && evaluation.match_score >= 70) {
    return `Send detailed role brief to nurture interest — strong candidate who needs more information to commit.`;
  }
  if (interest.interest_level === "low") {
    return `Add to long-term pipeline. Low immediate interest — revisit in 3 months or when role urgency increases.`;
  }
  return `Follow up with additional role context and team info to move candidate forward.`;
}

function getRankingExplanation(
  entry: RankerInput,
  rank: number,
  finalScore: number
): string {
  const { candidate, evaluation, interest } = entry;
  return `Ranked #${rank} with final score ${finalScore}/100 (${evaluation.match_score} match × 70% + ${interest.interest_score} interest × 30%). ${evaluation.explanation} ${interest.interest_reasoning}`;
}

export function rankCandidates(inputs: RankerInput[]): ShortlistEntry[] {
  const scored = inputs.map((input) => ({
    ...input,
    final_score: computeFinalScore(
      input.evaluation.match_score,
      input.interest.interest_score
    ),
  }));

  scored.sort((a, b) => b.final_score - a.final_score);

  return scored.slice(0, 5).map((entry, idx) => ({
    candidate: entry.candidate,
    evaluation: entry.evaluation,
    interest: entry.interest,
    outreach_draft: entry.outreach_draft,
    final_score: entry.final_score,
    rank: idx + 1,
    next_action: getNextAction(entry, idx + 1),
    ranking_explanation: getRankingExplanation(entry, idx + 1, entry.final_score),
  }));
}
