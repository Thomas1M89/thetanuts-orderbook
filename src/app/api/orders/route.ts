import { NextResponse } from "next/server";
import { getClient } from "@/lib/thetanuts";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = getClient();
    const ordersRaw = await client.api.fetchOrders();

    const orders = ordersRaw.map((o) => ({
      maker: o.makerAddress,
      isBuyer: o.order.isBuyer,
      price: o.order.price.toString(),
      numContracts: o.order.numContracts.toString(),
      expiry: o.order.expiry.toString(),
      availableAmount: o.availableAmount.toString(),
      strikes: o.order.strikes?.map((s) => s.toString()) ?? [],
      isCall: o.rawApiData?.isCall ?? false,
      isLong: o.rawApiData?.isLong ?? false,
      collateral: o.rawApiData?.collateral ?? "",
      implementation: o.rawApiData?.implementation ?? "",
      greeks: o.rawApiData?.greeks ?? null,
      signature: o.signature,
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
