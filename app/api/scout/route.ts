import { NextRequest, NextResponse } from "next/server";
import candidatesRaw from "@/data/candidates.json";
import { CandidateSchema, ScoutResponse } from "@/lib/schemas";
import { getProvider, isAgentMode } from "@/lib/providers";
import { runPlanner, fallbackPlanner } from "@/lib/planner";
import { retrieveCandidates } from "@/lib/retrieval";
import { runEvaluator, fallbackEvaluator } from "@/lib/evaluator";
import { runOutreach, fallbackOutreach } from "@/lib/outreach";
import { runSimulator, fallbackSimulator } from "@/lib/simulator";
import { rankCandidates, RankerInput } from "@/lib/ranker";
import { z } from "zod";

const candidates = z.array(CandidateSchema).parse(candidatesRaw);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const jd: string = body.jd;

    if (!jd || jd.trim().length < 20) {
      return NextResponse.json(
        { error: "Please provide a job description with at least 20 characters." },
        { status: 400 }
      );
    }

    const { model, name: providerName, modelId } = getProvider();
    const agentMode = isAgentMode() && model !== null;
    const workflowSteps: ScoutResponse["workflow_steps"] = [];

    // ─── Step 1: Planner ────────────────────────────────────────────────────
    let plan;
    try {
      if (agentMode && model) {
        plan = await runPlanner(jd, model);
        workflowSteps.push({ step: "Planner", status: "complete", detail: `LLM extracted hiring plan via ${providerName}` });
      } else {
        plan = fallbackPlanner(jd);
        workflowSteps.push({ step: "Planner", status: "fallback", detail: "Deterministic keyword extraction" });
      }
    } catch {
      plan = fallbackPlanner(jd);
      workflowSteps.push({ step: "Planner", status: "fallback", detail: "LLM failed — used deterministic extraction" });
    }

    // ─── Step 2: Retrieval ──────────────────────────────────────────────────
    const retrieved = retrieveCandidates(candidates, plan, 12);
    workflowSteps.push({
      step: "Retrieval",
      status: "complete",
      detail: `Retrieved ${retrieved.length} candidates from pool of ${candidates.length} using skill + title + domain matching`,
    });

    // ─── Steps 3-5: Evaluate + Outreach + Simulate (per candidate) ─────────
    const rankerInputs: RankerInput[] = [];

    for (const { candidate } of retrieved) {
      // Match Evaluation
      let evaluation;
      try {
        evaluation = agentMode && model
          ? await runEvaluator(candidate, plan, model)
          : fallbackEvaluator(candidate, plan);
      } catch {
        evaluation = fallbackEvaluator(candidate, plan);
      }

      // Outreach
      let outreach_draft;
      try {
        outreach_draft = agentMode && model
          ? await runOutreach(candidate, evaluation, plan, model)
          : fallbackOutreach(candidate, evaluation, plan);
      } catch {
        outreach_draft = fallbackOutreach(candidate, evaluation, plan);
      }

      // Response Simulation
      let interest;
      try {
        interest = agentMode && model
          ? await runSimulator(candidate, outreach_draft, plan, model)
          : fallbackSimulator(candidate, plan);
      } catch {
        interest = fallbackSimulator(candidate, plan);
      }

      rankerInputs.push({ candidate, evaluation, interest, outreach_draft });
    }

    workflowSteps.push({
      step: "Evaluation",
      status: agentMode ? "complete" : "fallback",
      detail: `Evaluated ${retrieved.length} candidates — skills, experience, title, domain, work mode`,
    });
    workflowSteps.push({
      step: "Outreach",
      status: agentMode ? "complete" : "fallback",
      detail: `Generated ${retrieved.length} personalized outreach messages`,
    });
    workflowSteps.push({
      step: "Response Simulation",
      status: agentMode ? "complete" : "fallback",
      detail: `Simulated candidate replies and classified interest for all ${retrieved.length} candidates`,
    });

    // ─── Step 6: Ranking ────────────────────────────────────────────────────
    const shortlist = rankCandidates(rankerInputs);
    workflowSteps.push({
      step: "Ranking",
      status: "complete",
      detail: `Ranked by Final Score = 70% Match + 30% Interest. Top 5 shortlisted.`,
    });

    // ─── KPIs ───────────────────────────────────────────────────────────────
    const likely_interested = rankerInputs.filter(
      (r) => r.interest.interest_level !== "low"
    ).length;
    const shortlist_ready = shortlist.filter((s) => s.final_score >= 65).length;
    const estimated_hours_saved = Math.round(candidates.length * 0.5 + retrieved.length * 1.2);

    const response: ScoutResponse = {
      plan,
      shortlist,
      total_candidates_screened: candidates.length,
      likely_interested,
      shortlist_ready,
      estimated_hours_saved,
      mode: agentMode ? "agent" : "fallback",
      provider_used: agentMode ? `${providerName} / ${modelId}` : "deterministic",
      workflow_steps: workflowSteps,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("[/api/scout] Error:", err);
    return NextResponse.json(
      { error: "Internal server error. Check server logs." },
      { status: 500 }
    );
  }
}
