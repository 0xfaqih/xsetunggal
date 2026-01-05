import { ethers } from "ethers";
import { retry } from "../utils/retry.js";
import { logger } from "../utils/logger.js";

const RPC_URL = "https://maculatus-rpc.x1eco.com";

export function createWallet(privateKey: string): ethers.Wallet {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  return new ethers.Wallet(privateKey, provider);
}

export async function getBalance(wallet: ethers.Wallet): Promise<string> {
  if (!wallet.provider) {
    throw new Error("Wallet provider is null");
  }
  const balance = await retry(async () => {
    return await wallet.provider!.getBalance(wallet.address);
  });
  return ethers.formatEther(balance);
}

export async function sendTransaction(
  wallet: ethers.Wallet,
  toAddress: string,
  amount: string
): Promise<string> {
  const tx = await retry(async () => {
    return await wallet.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amount),
    });
  });

  logger.info(`Transaction sent: ${tx.hash}`);
  await tx.wait();
  logger.success(`Transaction confirmed: ${tx.hash}`);
  return tx.hash;
}

export function generateRandomAddress(): string {
  return ethers.Wallet.createRandom().address;
}

