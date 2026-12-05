/**
 * 接近目标 (Executor)
 * 走到目标附近的"可触及距离"，而非目标精确坐标。
 * 用于采矿/建造前的移动：不会走到障碍物里面去。
 */
import { post, safeExecute, toolResult } from "../lib/bridge.js";

export const name = "factorio_approach_to";
export const description = `走到目标坐标附近的"可触及距离"（默认 9 格），而非目标的精确坐标。
使用场景：采矿或放置实体前，不应走到资源/实体的精确坐标上（那会导致徘徊），
而应走到刚好能挖掘/建造的距离。
本工具立即返回（不阻塞），随后用 factorio_get_movement_status 轮询。

参数：
- x, y: 目标坐标
- distance: 接近距离（默认 9 = build_distance - 1）`;

export const parameters = {
  type: "object",
  properties: {
    x: { type: "number", description: "目标 X 坐标" },
    y: { type: "number", description: "目标 Y 坐标" },
    distance: { type: "number", description: "接近距离（默认 9）" },
  },
  required: ["x", "y"],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const data = await post(ctx, "/api/v1/agent/walk/approach", {
      goal: { x: input.x, y: input.y },
      distance: input.distance ?? null,
    });
    return toolResult({
      queued: data.queued,
      next: "调用 factorio_get_movement_status 轮询直到 arrived / stuck",
    });
  });
}
