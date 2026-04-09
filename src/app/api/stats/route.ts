import { NextResponse } from "next/server";
import { getClient } from "@/lib/thetanuts";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = getClient();
    const stats = await client.api.getStatsFromIndexer();

    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
