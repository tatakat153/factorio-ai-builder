/**
 * Factorio AI Builder - Bridge Client
 * Shared HTTP client for all tool modules.
 */

const DEFAULT_BRIDGE_URL = "http://localhost:9380";
const DEFAULT_TIMEOUT_MS = 15000;

export function getBridgeUrl(ctx) {
  return ctx?.config?.bridgeUrl || DEFAULT_BRIDGE_URL;
}

function getToken(ctx) {
  if (ctx?.config?.bridgeToken) return ctx.config.bridgeToken;
  return typeof process !== "undefined" ? process.env?.BRIDGE_TOKEN || "" : "";
}

export async function api(ctx, method, path, body = null) {
  const base = getBridgeUrl(ctx);
  const headers = { "Content-Type": "application/json" };
  const token = getToken(ctx);
  if (token) headers["X-Bridge-Token"] = token;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error(`桥接超时 (${DEFAULT_TIMEOUT_MS}ms): ${method} ${path}`);
    }
    throw new Error(`无法连接桥接服务 ${base}: ${err.message}`);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data?.detail || data?.error || JSON.stringify(data);
    throw new Error(`Bridge error (${response.status}): ${detail}`);
  }

  return data;
}

export async function get(ctx, path) {
  return api(ctx, "GET", path);
}

export async function post(ctx, path, body) {
  return api(ctx, "POST", path, body);
}

export async function del(ctx, path) {
  return api(ctx, "DELETE", path);
}

/** Uniform tool result: a JSON payload rendered as text. */
export function toolResult(data) {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

/** Wrap a tool body so bridge/network failures become a readable tool result. */
export async function safeExecute(fn) {
  try {
    return await fn();
  } catch (err) {
    return { content: [{ type: "text", text: `错误: ${err.message}` }], isError: true };
  }
}
