import { retry } from "../utils/retry.js";
import { getAxiosWithProxy } from "../utils/proxy.js";
import { logger } from "../utils/logger.js";

const API_BASE = "https://testnet-api.x1.one";

interface UserInfo {
  id: string;
  address: string;
  points: number;
  ref_points: number;
  ref_code: string;
  rank: number;
  referral_rank: number;
  referrals_count: number;
}

export async function getUserInfo(token: string): Promise<UserInfo> {
  const axiosInstance = getAxiosWithProxy();

  const response = await retry(async () => {
    const res = await axiosInstance.get<UserInfo>(`${API_BASE}/me`, {
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
        Origin: "https://testnet.x1ecochain.com",
        Referer: "https://testnet.x1ecochain.com/",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
      },
    });

    return res;
  });

  const data = response.data;
  logger.info(
    `Points: ${data.points} | Rank: ${data.rank} | Referral Rank: ${data.referral_rank}`
  );
  return data;
}

