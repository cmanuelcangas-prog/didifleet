import { createHash, createHmac, randomUUID } from "node:crypto";

const baseUrl = process.env.DIDI_ENV === "prod" ? "https://fleet-open-api.didiglobal.com" : "https://pre-fleet-open-api.didiglobal.com";

function getCredentials() {
  const apiKey = process.env.DIDI_API_KEY;
  const apiSecret = process.env.DIDI_API_SECRET;
  if (!apiKey || !apiSecret) throw new Error("Faltan DIDI_API_KEY o DIDI_API_SECRET en el entorno.");
  return { apiKey, apiSecret };
}

function authorization(method: string, path: string, body: string, timestamp: string, nonce: string, apiKey: string, apiSecret: string) {
  const original = `${method.toUpperCase()}\n${path}\n${timestamp}\n${nonce}\n${body}\n${apiSecret}\n`;
  const signature = createHash("sha256").update(original).digest("hex").toUpperCase();
  const info = `DIDI-AUTH-SHA256|${JSON.stringify({ api_key: apiKey, nonce_string: nonce, timestamp, signature })}`;
  return `Basic ${Buffer.from(info).toString("base64")}`;
}

export async function didiRequest<T>(method: string, path: string, payload?: unknown): Promise<T> {
  const { apiKey, apiSecret } = getCredentials();
  const body = payload === undefined ? "" : JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = randomUUID().replaceAll("-", "");
  const response = await fetch(`${baseUrl}${path}`, { method, headers: { Authorization: authorization(method, path, body, timestamp, nonce, apiKey, apiSecret), "Content-Type": "application/json" }, body: body || undefined, cache: "no-store" });
  const data = await response.json();
  if (!response.ok || data.errno !== 0) throw new Error(data.msg || data.errMsg || `DiDi respondió con HTTP ${response.status}.`);
  return data;
}

export function verifyCallback(body: string, signature: string | null) {
  const secret = process.env.DIDI_API_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest("base64");
  return expected === signature;
}