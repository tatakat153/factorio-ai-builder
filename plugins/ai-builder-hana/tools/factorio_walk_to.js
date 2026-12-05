/** 行走 (Executor) */
import { post, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_walk_to";
export const description = `控制 AI 角色走到指定坐标。使用游戏内置寻路，自动避开障碍物。
本工具立即返回（不阻塞），随后用 factorio_get_movement_status 轮询，
直到 state 变为 arrived 或 stuck。

参数：
- x, y: 目标坐标
- strict_goal: 是否严格要求到达精确位置（默认 false，容差 2 格；true 时容差 0.6 格）`;

export const parameters = {
  type: "object",
  properties: {
    x: { type: "number" },
    y: { type: "number" },
    strict_goal: { type: "boolean", default: false },
  },
  required: ["x", "y"],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const data = await post(ctx, "/api/v1/agent/walk", {
      goal: { x: input.x, y: input.y },
      strict_goal: input.strict_goal || false,
    });
    return toolResult({
      queued: data.queued,
      next: "调用 factorio_get_movement_status 轮询直到 arrived / stuck",
    });
  });
}
