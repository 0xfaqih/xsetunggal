import { getAxiosWithProxy } from "../utils/proxy.js";
import { logger } from "../utils/logger.js";

const FAUCET_API = "https://nft-api.x1.one/testnet/faucet";

export async function claimFaucet(address: string): Promise<boolean> {
  const axiosInstance = getAxiosWithProxy();

  try {
    const response = await axiosInstance.get(`${FAUCET_API}?address=${address}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
      },
      responseType: "text",
    });

    const text = response.data;
    
    if (text.trim() === "ok") {
      logger.success("Faucet claimed successfully");
      return true;
    }
    
    if (text.includes("You can only claim once every 24 hours")) {
      logger.warning("Faucet already claimed, waiting for cooldown");
      return false;
    }

    logger.warning(`Faucet response: ${text}`);
    return false;
  } catch (error: any) {
    const errorMessage = error?.response?.data || error?.message || "Unknown error";
    const status = error?.response?.status;
    
    if (typeof errorMessage === "string" && errorMessage.includes("You can only claim once every 24 hours")) {
      logger.warning("Faucet already claimed, waiting for cooldown");
      return false;
    }
    
    logger.error(`Failed to claim faucet: ${status ? `${status} - ` : ""}${errorMessage}`);
    return false;
  }
}

