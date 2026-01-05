
interface EnvConfig {
  proxy: string;
  wallets: string[];
  refCode: string;
}

function loadEnv(): EnvConfig {
  const proxy = process.env.PROXY || "";
  if (!proxy) {
    throw new Error("PROXY tidak ditemukan di .env");
  }

  const wallets: string[] = [];
  let index = 1;
  while (true) {
    const key = `PV${index}`;
    const value = process.env[key];
    if (!value) break;
    wallets.push(value);
    index++;
  }

  if (wallets.length === 0) {
    throw new Error("Tidak ada wallet ditemukan (PV1, PV2, ...)");
  }

  const refCode = process.env.REF_CODE || "";

  return {
    proxy,
    wallets,
    refCode,
  };
}

export const env = loadEnv();

