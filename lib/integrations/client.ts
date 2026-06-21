import { z } from "zod";

export type IntegrationResult<T> = {
  data: T;
  source: "live" | "fallback";
  unavailableMessage?: string;
};

export async function fetchJsonWithRetry<T>(input: {
  url: string;
  schema: z.ZodType<T>;
  init?: RequestInit;
  timeoutMs?: number;
  retries?: number;
  fallback: T;
  unavailableMessage: string;
}): Promise<IntegrationResult<T>> {
  const timeoutMs = input.timeoutMs ?? 6000;
  const retries = input.retries ?? 2;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(input.url, {
        ...input.init,
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();
      return {
        data: input.schema.parse(json),
        source: "live"
      };
    } catch (error) {
      clearTimeout(timeout);
      lastError = error;
      if (attempt < retries) {
        await wait(300 * (attempt + 1));
      }
    }
  }

  return {
    data: input.fallback,
    source: "fallback",
    unavailableMessage: `${input.unavailableMessage} Fallback demo data is being used. Last error: ${String(lastError)}`
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
