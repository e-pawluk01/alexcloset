import { db } from "./supabase";

// Every Gemini conversion is logged with what it cost, kept or not. Once this
// month's total would pass the cap, the site refuses new conversions until
// the 1st of next month.

export const MONTHLY_CAP = 1.0;
export const COST_PER_CONVERSION = 0.07;

export async function spentThisMonth(): Promise<number> {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const { data, error } = await db().from("conversions").select("cost").gte("created_at", start.toISOString());
  if (error) throw new Error(`Couldn't read this month's spending: ${error.message}`);
  return data.reduce((sum, row) => sum + Number(row.cost), 0);
}

export async function budget() {
  const spent = await spentThisMonth();
  return { spent, cap: MONTHLY_CAP, perConversion: COST_PER_CONVERSION, canConvert: spent + COST_PER_CONVERSION <= MONTHLY_CAP };
}

export async function recordConversion(slot: string, cost: number | null) {
  const { error } = await db().from("conversions").insert({ slot, cost: cost ?? COST_PER_CONVERSION });
  if (error) throw new Error(`Couldn't record the conversion's cost: ${error.message}`);
}
