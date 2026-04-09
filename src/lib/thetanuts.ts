import { ethers } from "ethers";
import { ThetanutsClient } from "@thetanuts-finance/thetanuts-client";

let clientInstance: ThetanutsClient | null = null;

export function getClient(): ThetanutsClient {
  if (!clientInstance) {
    const provider = new ethers.JsonRpcProvider("https://mainnet.base.org");
    clientInstance = new ThetanutsClient({
      chainId: 8453,
      provider,
    });
  }
  return clientInstance;
}
