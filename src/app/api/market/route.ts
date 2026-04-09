import { NextResponse } from "next/server";
import { getClient } from "@/lib/thetanuts";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = getClient();
    const marketData = await client.api.getMarketData();

    return NextResponse.json({
      prices: marketData.prices,
      metadata: {
        lastUpdated: marketData.metadata.lastUpdated,
        currentTime: marketData.metadata.currentTime,
      },
    });
  } catch (error) {
    console.error("Failed to fetch market data:", error);
    return NextResponse.json(
      { error: "Failed to fetch market data" },
      { status: 500 }
    );
  }
}
