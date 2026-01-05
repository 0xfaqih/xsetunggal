import chalk from "chalk";

const timezone = "Asia/Jakarta";

function getWIBTime(): string {
  const now = new Date();
  const wibTime = new Date(
    now.toLocaleString("en-US", { timeZone: timezone })
  );
  return wibTime.toLocaleString("id-ID", {
    timeZone: timezone,
    hour12: false,
  });
}

export const logger = {
  info: (message: string) => {
    console.log(
      `${chalk.blue("ℹ")} ${chalk.gray(`[${getWIBTime()}]`)} ${chalk.cyan(
        message
      )}`
    );
  },
  success: (message: string) => {
    console.log(
      `${chalk.green("✓")} ${chalk.gray(`[${getWIBTime()}]`)} ${chalk.green(
        message
      )}`
    );
  },
  error: (message: string) => {
    console.log(
      `${chalk.red("✗")} ${chalk.gray(`[${getWIBTime()}]`)} ${chalk.red(
        message
      )}`
    );
  },
  warning: (message: string) => {
    console.log(
      `${chalk.yellow("⚠")} ${chalk.gray(`[${getWIBTime()}]`)} ${chalk.yellow(
        message
      )}`
    );
  },
  wallet: (address: string, message: string) => {
    const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;
    console.log(
      `${chalk.magenta("👛")} ${chalk.gray(`[${getWIBTime()}]`)} ${chalk.magenta(
        `[${shortAddress}]`
      )} ${message}`
    );
  },
};

