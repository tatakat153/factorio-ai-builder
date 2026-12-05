/** 查询行走状态 (Executor) */
import { get, safeExecute, toolResult } from "../lib/bridge.js";

export const name = "factorio_get_movement_status";
export const description = `查询当前行走状态。state 取值：
- idle: 没有行走任务
- walking: 正在移动
- arrived: 已到达目标
- stuck: 目标不可达或超时（stuck_obstacle 给出目标处的障碍）
在 factorio_walk_to / factorio_approach_to 之后轮询本工具。`;

export const parameters = { type: "object", properties: {}, required: [] };

export async function execute(input, ctx) {
  return safeExecute(async () => toolResult(await get(ctx, "/api/v1/agent/walk/status")));
}
