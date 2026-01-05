import { startScheduler } from "./scheduler.js";
import { logger } from "./utils/logger.js";

logger.info("X1 Testnet Automation Bot");
logger.info("Starting scheduler...");

startScheduler().catch((error) => {
  logger.error(`Failed to start scheduler: ${error.message}`);
  process.exit(1);
});

process.on("SIGINT", () => {
  logger.info("Shutting down...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  logger.info("Shutting down...");
  process.exit(0);
});

