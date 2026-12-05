/** 查询可用配方 (Planner) */
import { get, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_get_recipes";
export const description = `查询当前科技解锁的可用配方。返回配方名称、输入材料、输出产品、制作类别。
全量配方很大，务必用 name_filter 缩小范围（例如 "plate"、"circuit"）。
返回 total 与 truncated 表示是否被截断。`;

export const parameters = {
  type: "object",
  properties: {
    name_filter: { type: "string", description: "按名称子串过滤，例如 iron" },
    limit: { type: "number", description: "最多返回条数，默认 50", default: 50 },
  },
  required: [],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const params = new URLSearchParams({
      name_filter: input.name_filter || "",
      limit: String(input.limit || 50),
    });
    return toolResult(await get(ctx, `/api/v1/recipes?${params}`));
  });
}
