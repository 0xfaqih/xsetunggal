import axios, { AxiosInstance } from "axios";
import { SocksProxyAgent } from "socks-proxy-agent";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

let axiosInstance: AxiosInstance | null = null;

function createAxiosWithProxy(): AxiosInstance {
  if (!axiosInstance) {
    const proxyAgent = new SocksProxyAgent(env.proxy);
    
    axiosInstance = axios.create({
      httpAgent: proxyAgent,
      httpsAgent: proxyAgent,
      timeout: 30000,
    });
    
    const proxyInfo = env.proxy.split('@')[1] || env.proxy;
    logger.info(`Proxy initialized: ${proxyInfo}`);
  }
  
  return axiosInstance;
}

export function getAxiosWithProxy(): AxiosInstance {
  return createAxiosWithProxy();
}

