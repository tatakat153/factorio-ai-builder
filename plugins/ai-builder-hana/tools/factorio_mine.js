/** 挖掘 (Executor) */
import { post, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_mine";
export const description = `挖掘指定类型的资源（铁矿、铜矿、石头、树木等），物品进入角色背包。
注意：角色不会自动移动。资源必须在 10 格内，否则返回 resource_too_far；
先用 factorio_approach_to 走到资源附近再挖掘。`;

export const parameters = {
  type: "object",
  properties: {
    resource_name: { type: "string", description: "资源名: iron-ore, copper-ore, stone, coal, tree-01 等" },
    max_count: { type: "number", description: "最大挖掘数量，默认 50", default: 50 },
    near_x: { type: "number", description: "优先搜索此坐标附近的资源" },
    near_y: { type: "number" },
  },
  required: ["resource_name"],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const body = { resource_name: input.resource_name, max_count: input.max_count || 50 };
    if (input.near_x !== undefined) body.position_hint = { x: input.near_x, y: input.near_y || 0 };
    return toolResult(await post(ctx, "/api/v1/agent/mine", body));
  });
}
