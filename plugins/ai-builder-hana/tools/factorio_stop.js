/** 停止移动 (Executor) */
import { post, safeExecute, toolResult } from "../lib/bridge.js";

export const name = "factorio_stop";
export const description = "停止 AI 角色当前的移动，不影响其他状态。用于放弃走不到的目标。";

export const parameters = { type: "object", properties: {}, required: [] };

export async function execute(input, ctx) {
  return safeExecute(async () => toolResult(await post(ctx, "/api/v1/agent/stop")));
}
