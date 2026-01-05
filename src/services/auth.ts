import { ethers } from "ethers";
import { retry } from "../utils/retry.js";
import { getAxiosWithProxy } from "../utils/proxy.js";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

const API_BASE = "https://testnet-api.x1.one";

interface MessageResponse {
  message: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    address: string;
    points: number;
    ref_points: number;
    ref_code: string;
  };
}

export async function authenticate(
  privateKey: string,
  address: string
): Promise<string> {
  const axiosInstance = getAxiosWithProxy();
  const wallet = new ethers.Wallet(privateKey);

  const messageResponse = await retry(async () => {
    const res = await axiosInstance.get<MessageResponse>(
      `${API_BASE}/signin?address=${address}`,
      {
        headers: {
          "Content-Type": "application/json",
          Origin: "https://testnet.x1ecochain.com",
          Referer: "https://testnet.x1ecochain.com/",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
        },
      }
    );

    return res;
  });

  const message = messageResponse.data.message;
  const signature = await wallet.signMessage(message);

  const payload = {
    signature,
    address,
    ref_code: env.refCode || "",
  };

  const response = await retry(async () => {
    const res = await axiosInstance.post<AuthResponse>(`${API_BASE}/signin`, payload, {
      headers: {
        "Content-Type": "application/json",
        Origin: "https://testnet.x1ecochain.com",
        Referer: "https://testnet.x1ecochain.com/",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
      },
    });

    return res;
  });

  return response.data.token;
}

