/** 急停复位 (Executor) */
import { post, safeExecute, toolResult } from "../lib/bridge.js";

export const name = "factorio_emergency_reset";
export const description = "解除紧急停止状态，让 AI 角色可以重新接收指令。必须在 factorio_emergency_stop 之后调用。";

export const parameters = { type: "object", properties: {}, required: [] };

export async function execute(input, ctx) {
  return safeExecute(async () => toolResult(await post(ctx, "/api/v1/emergency-reset")));
}
