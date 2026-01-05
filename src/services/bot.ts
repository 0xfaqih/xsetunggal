import { ethers } from "ethers";
import { authenticate } from "./auth.js";
import { getUserInfo } from "./user.js";
import { claimFaucet } from "./faucet.js";
import { getDailyQuests, completeQuest } from "./quest.js";
import {
  createWallet,
  getBalance,
  sendTransaction,
  generateRandomAddress,
} from "./wallet.js";
import { logger } from "../utils/logger.js";
import { randomDelay } from "../utils/delay.js";

export async function runBot(privateKey: string): Promise<void> {
  const wallet = createWallet(privateKey);
  const address = wallet.address;

  logger.wallet(address, "Starting bot...");

  try {
    logger.wallet(address, "Authenticating...");
    const token = await authenticate(privateKey, address);

    logger.wallet(address, "Getting user info...");
    await getUserInfo(token);

    logger.wallet(address, "Claiming faucet...");
    await claimFaucet(address);

    const balance = await getBalance(wallet);
    logger.wallet(address, `Balance: ${balance} X1T`);

    if (parseFloat(balance) >= 0.03) {
      for (let i = 1; i <= 3; i++) {
        const randomAddress = generateRandomAddress();
        logger.wallet(address, `Sending 0.01 X1T to ${randomAddress} (${i}/3)...`);
        await sendTransaction(wallet, randomAddress, "0.01");
        if (i < 3) {
          await randomDelay(3, 8);
        }
      }
    } else {
      logger.warning("Balance tidak cukup untuk mengirim 3 transaksi (min 0.03 X1T)");
    }

    logger.wallet(address, "Getting daily quests...");
    const quests = await getDailyQuests(token);

    if (quests.length > 0) {
      logger.wallet(address, `Found ${quests.length} daily quest(s)`);
      for (const quest of quests) {
        logger.wallet(address, `Completing quest: ${quest.title}...`);
        await completeQuest(token, quest.id);
        await randomDelay(2, 5);
      }
    } else {
      logger.wallet(address, "No daily quests available");
    }

    logger.wallet(address, "Getting final user info...");
    await getUserInfo(token);

    logger.success(`Bot completed for ${address}`);
  } catch (error) {
    logger.error(
      `Bot failed for ${address}: ${(error as Error).message}`
    );
    throw error;
  }
}

