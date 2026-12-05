/** 批量建造 (Executor) */
import { post, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_build_batch";
export const description = `使用预定义模板批量建造。模板会自动处理传送带、电线杆、爪子的布局。
遇到障碍、材料不足或角色离工地太远时会暂停并报告，用 factorio_check_batch 查看原因。

可用模板: smelter_row(电炉排), stone_furnace_row(石炉排), assembler_grid(组装机网格), miner_array(采矿机阵列), steam_power_unit(蒸汽发电), belt_bus(传送带总线), lab_cluster(实验室集群), wall_segment(墙壁段)

参数：
- template_name: 模板名
- anchor_x, anchor_y: 建造起始坐标
- count: 沿 x 方向的重复数量
- recipe_name: 配方名，放置后自动为机器设置
- rows, cols: 二维网格模板（assembler_grid / lab_cluster）使用；给 rows 时按 rows×cols 铺网格`;

export const parameters = {
  type: "object",
  properties: {
    template_name: { type: "string" },
    anchor_x: { type: "number" },
    anchor_y: { type: "number" },
    count: { type: "number", default: 1 },
    recipe_name: { type: "string" },
    rows: { type: "number", description: "网格行数（可选，用于二维模板）" },
    cols: { type: "number", description: "网格列数（可选，默认等于 count）" },
  },
  required: ["template_name", "anchor_x", "anchor_y", "count"],
};

export async function execute(input, ctx) {
  return safeExecute(async () => {
    const data = await post(ctx, "/api/v1/agent/build/batch", {
      template_name: input.template_name,
      anchor: { x: input.anchor_x, y: input.anchor_y },
      count: input.count,
      recipe_name: input.recipe_name || null,
      rows: input.rows ?? null,
      cols: input.cols ?? null,
    });
    return toolResult(data);
  });
}
