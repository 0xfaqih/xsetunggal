import { retry } from "../utils/retry.js";
import { getAxiosWithProxy } from "../utils/proxy.js";
import { logger } from "../utils/logger.js";

const API_BASE = "https://testnet-api.x1.one";

interface Quest {
  id: string;
  title: string;
  periodicity: string;
  is_active: boolean;
  is_completed: boolean;
  is_completed_today: boolean;
  reward: number;
}

interface QuestCompletionResponse {
  completion: {
    id: string;
    quest_id: string;
    user_id: string;
    completed_at: string;
  };
  message: string;
  reward: number;
}

export async function getDailyQuests(token: string): Promise<Quest[]> {
  const axiosInstance = getAxiosWithProxy();

  const response = await retry(async () => {
    const res = await axiosInstance.get<Quest[]>(`${API_BASE}/quests`, {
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

  const quests = response.data;
  return quests.filter(
    (q) => q.periodicity === "daily" && q.is_active && !q.is_completed_today
  );
}

export async function completeQuest(
  token: string,
  questId: string
): Promise<QuestCompletionResponse | null> {
  const axiosInstance = getAxiosWithProxy();

  try {
    const response = await retry(async () => {
      const res = await axiosInstance.post<QuestCompletionResponse>(
        `${API_BASE}/quests?quest_id=${questId}`,
        {},
        {
          headers: {
            Authorization: token,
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

    const data = response.data;
    logger.success(
      `Quest completed: ${data.message} | Reward: ${data.reward} points`
    );
    return data;
  } catch (error) {
    logger.error(
      `Failed to complete quest: ${(error as Error).message}`
    );
    return null;
  }
}

