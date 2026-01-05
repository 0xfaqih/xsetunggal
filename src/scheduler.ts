import { logger } from "./utils/logger.js";
import { runBot } from "./services/bot.js";
import { env } from "./config/env.js";
import { randomDelay } from "./utils/delay.js";

function getRandomTimeInMinutes(): number {
  return Math.floor(Math.random() * 61) + 420;
}


function getNextRunTime(): Date {
  const now = new Date();
  const wibTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
  );

  const randomMinutes = getRandomTimeInMinutes();
  const hours = Math.floor(randomMinutes / 60);
  const minutes = randomMinutes % 60;

  const nextRun = new Date(wibTime);
  nextRun.setHours(hours, minutes, 0, 0);

  if (nextRun <= wibTime) {
    nextRun.setDate(nextRun.getDate() + 1);
  }

  return nextRun;
}

function scheduleNextRun(): void {
  const nextRun = getNextRunTime();
  const now = new Date();
  const wibTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
  );
  const delay = nextRun.getTime() - wibTime.getTime();

  logger.info(
    `Next run scheduled at: ${nextRun.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
    })}`
  );

  setTimeout(async () => {
    await runAllBots();
    scheduleNextRun();
  }, delay);
}

async function runAllBots(): Promise<void> {
  logger.info(`Starting automation for ${env.wallets.length} wallet(s)...`);

  for (let i = 0; i < env.wallets.length; i++) {
    const privateKey = env.wallets[i];
    if (!privateKey) continue;
    try {
      await runBot(privateKey);
    } catch (error) {
      logger.error(
        `Failed to run bot for wallet ${i + 1}: ${(error as Error).message}`
      );
    }

    if (i < env.wallets.length - 1) {
      await randomDelay(10, 30);
    }
  }

  logger.success("All bots completed");
}

export async function startScheduler(): Promise<void> {
  logger.info("Scheduler started");
  logger.info("Running bots immediately...");
  await runAllBots();
  logger.info("Scheduling next run...");
  scheduleNextRun();
}

export async function runOnce(): Promise<void> {
  await runAllBots();
}

