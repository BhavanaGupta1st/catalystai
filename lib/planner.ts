import { generateObject } from "ai";
import { LanguageModelV1 } from "ai";
import { Plan, PlanSchema } from "./schemas";

// ─── LLM Planner ─────────────────────────────────────────────────────────────
export async function runPlanner(
  jd: string,
  model: LanguageModelV1
): Promise<Plan> {
  const { object } = await generateObject({
    model,
    schema: PlanSchema,
    prompt: `You are a senior technical recruiter. Analyze this job description and extract a structured hiring plan.

JOB DESCRIPTION:
${jd}

Extract:
- target_role: the job title being hired for
- seniority: one of junior/mid/senior/lead/principal
- must_have_skills: non-negotiable technical skills (max 6)
- nice_to_have_skills: good-to-have skills (max 5)
- preferred_location: city or region if mentioned, else omit
- preferred_work_mode: remote/hybrid/office/any
- domains: industry domains relevant to this role (max 4)
- max_ctc_lpa: max budget in LPA if mentioned, else omit
- ranking_priorities: top 3-4 factors that matter most for this role
- reasoning_summary: 2-3 sentence plain English summary of what this hire needs to be

Be precise. Do not add skills not implied by the JD.`,
  });
  return object;
}

// ─── Fallback Planner ─────────────────────────────────────────────────────────
export function fallbackPlanner(jd: string): Plan {
  const lower = jd.toLowerCase();

  // Detect seniority
  let seniority: Plan["seniority"] = "mid";
  if (lower.includes("junior") || lower.includes("fresher") || lower.includes("entry"))
    seniority = "junior";
  else if (lower.includes("principal") || lower.includes("staff"))
    seniority = "principal";
  else if (lower.includes("lead") || lower.includes("manager"))
    seniority = "lead";
  else if (lower.includes("senior") || lower.includes("sr.") || lower.includes("sr "))
    seniority = "senior";

  // Detect work mode
  let preferred_work_mode: Plan["preferred_work_mode"] = "any";
  if (lower.includes("remote")) preferred_work_mode = "remote";
  else if (lower.includes("hybrid")) preferred_work_mode = "hybrid";
  else if (lower.includes("on-site") || lower.includes("office")) preferred_work_mode = "office";

  // Extract skills via keyword scan
  const allSkills = [
    "Python","JavaScript","TypeScript","React","Next.js","Node.js","Java","Go","Rust",
    "SQL","PostgreSQL","MySQL","MongoDB","Redis","Kafka","Spark","Airflow","dbt",
    "AWS","GCP","Azure","Docker","Kubernetes","Terraform","FastAPI","Django","Flask",
    "PyTorch","TensorFlow","Scikit-learn","Hugging Face","LangChain","OpenAI","RAG",
    "MLflow","MLOps","Figma","Product Strategy","A/B Testing","Tableau","Power BI",
  ];
  const found = allSkills.filter((s) => lower.includes(s.toLowerCase()));
  const must_have_skills = found.slice(0, 5);
  const nice_to_have_skills = found.slice(5, 9);

  // Extract domain hints
  const domainMap: Record<string, string[]> = {
    AI: ["ai", "llm", "machine learning", "ml", "nlp"],
    fintech: ["fintech", "payment", "banking", "finance"],
    SaaS: ["saas", "b2b", "software"],
    analytics: ["analytics", "data", "reporting"],
    healthtech: ["health", "medical", "clinic"],
    edtech: ["edtech", "education", "learning"],
  };
  const domains = Object.entries(domainMap)
    .filter(([, kws]) => kws.some((k) => lower.includes(k)))
    .map(([d]) => d)
    .slice(0, 3);

  // Detect role name (first capitalised noun phrase near "role" or "engineer")
  const roleMatch = jd.match(
    /(?:hiring|looking for|seeking|role[:\s]+)([A-Z][a-zA-Z\s]{3,40})/
  );
  const target_role = roleMatch ? roleMatch[1].trim() : "Software Engineer";

  return {
    target_role,
    seniority,
    must_have_skills,
    nice_to_have_skills,
    preferred_work_mode,
    domains: domains.length ? domains : ["SaaS"],
    ranking_priorities: ["skills overlap", "experience level", "domain fit", "work mode"],
    reasoning_summary: `Looking for a ${seniority}-level ${target_role} with skills in ${must_have_skills.slice(0, 3).join(", ")}. Role appears to be ${preferred_work_mode} and domain-focused on ${domains.join(", ") || "general tech"}.`,
  };
}
