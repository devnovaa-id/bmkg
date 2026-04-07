import { BMKGError, NetworkError, RateLimitError } from './errors.js';
import { sleep } from './utils.js';

export interface ClientConfig {
  baseUrl?: string;
  timeout?: number; // milliseconds
  retries?: number;
  retryDelay?: number; // base delay in ms
  enableCache?: boolean;
  cacheTTL?: number; // milliseconds
  logErrors?: boolean;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  constructor(private ttl: number) {}

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  clear(): void {
    this.cache.clear();
  }
}

const DEFAULT_CONFIG: Required<ClientConfig> = {
  baseUrl: 'https://api.devnova.icu/api/bmkg',
  timeout: 15000,
  retries: 2,
  retryDelay: 1000,
  enableCache: false,
  cacheTTL: 60000,
  logErrors: true,
};

let globalConfig: Required<ClientConfig> = { ...DEFAULT_CONFIG };
let cache: MemoryCache | null = null;

export function configure(config: Partial<ClientConfig>): void {
  globalConfig = { ...globalConfig, ...config };
  if (globalConfig.enableCache) {
    cache = new MemoryCache(globalConfig.cacheTTL);
  } else {
    cache = null;
  }
}

export function clearCache(): void {
  if (cache) cache.clear();
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new NetworkError(`Request timeout after ${timeout}ms`);
    }
    throw error;
  }
}

async function retryRequest<T>(
  fn: () => Promise<T>,
  retries: number,
  delay: number
): Promise<T> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt === retries) break;
      const waitTime = delay * Math.pow(2, attempt); // exponential backoff
      if (globalConfig.logErrors) {
        console.warn(`[BMKG] Request failed, retrying in ${waitTime}ms... (attempt ${attempt + 1}/${retries + 1})`);
      }
      await sleep(waitTime);
    }
  }
  throw lastError;
}

export async function request<T>(
  path: string,
  params?: Record<string, string>,
  options?: { noCache?: boolean }
): Promise<T> {
  const url = new URL(`${globalConfig.baseUrl}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.append(key, value);
    }
  }

  const cacheKey = url.toString();
  if (globalConfig.enableCache && cache && !options?.noCache) {
    const cached = cache.get<T>(cacheKey);
    if (cached) return cached;
  }

  const response = await retryRequest(
    () => fetchWithTimeout(url.toString(), { headers: { Accept: 'application/json' } }, globalConfig.timeout),
    globalConfig.retries,
    globalConfig.retryDelay
  );

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      errorMessage = errorBody.message || errorMessage;
    } catch {
      // ignore
    }

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError(retryAfter ? parseInt(retryAfter) : undefined);
    }
    throw new BMKGError(errorMessage, 'HTTP_ERROR', response.status);
  }

  const data = await response.json();
  if (globalConfig.enableCache && cache && !options?.noCache) {
    cache.set(cacheKey, data);
  }
  return data as T;
}
