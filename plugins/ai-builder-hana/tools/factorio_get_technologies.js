/** 查询科技 (Planner) */
import { get, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_get_technologies";
export const description = `查询科技树。only_available=true 时只返回可研究但尚未完成的科技。
返回科技名称、前置、所需科技包、是否已研究，以及 total / truncated。
建议配合 name_filter 缩小范围。`;

export const parameters = {
  type: "object",
  properties: {
    only_available: { type: "boolean", default: true },
    name_filter: { type: "string", description: "按名称子串过滤" },
    limit: { type: "number", description: "最多返回条数，默认 50", default: 50 },
  },
  required: [],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const params = new URLSearchParams({
      only_available: String(input.only_available !== false),
      name_filter: input.name_filter || "",
      limit: String(input.limit || 50),
    });
    return toolResult(await get(ctx, `/api/v1/technologies?${params}`));
  });
}
