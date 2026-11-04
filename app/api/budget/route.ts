import { NextResponse } from "next/server";
import { budget } from "@/lib/budget";

export async function GET() {
  try {
    return NextResponse.json(await budget());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
