export async function verifyTurnstileToken(token: string, ip?: string) {
  if (!token) return { success: false, error: "Missing Turnstile token" };
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { success: token === "demo-token", error: "TURNSTILE_SECRET_KEY not configured; demo token accepted only in local/demo mode." };
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }) });
  return response.json() as Promise<{ success: boolean; error?: string }>;
}
