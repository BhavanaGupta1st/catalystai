import { NextResponse } from "next/server";
import candidatesRaw from "@/data/candidates.json";
import { CandidateSchema } from "@/lib/schemas";
import { z } from "zod";

const candidates = z.array(CandidateSchema).parse(candidatesRaw);

export async function GET() {
  return NextResponse.json({ candidates, total: candidates.length });
}
