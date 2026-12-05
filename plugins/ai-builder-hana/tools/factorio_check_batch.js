/** 查询批量进度 (Executor) */
import { get, safeExecute, toolResult } from "../lib/bridge.js";
export const name = "factorio_check_batch";
export const description = `查询批量建造的进度和状态。state 取值：
- building / queued: 进行中
- paused_obstacle: 位置被占用（obstacles 给出坐标与原因）
- paused_missing: 材料不足（missing_items）
- paused_too_far: 下一个实体超出 10 格建造距离（blocked 给出坐标与距离），先走近再 resume
- completed / cancelled: 已结束`;

export const parameters = { type: "object", properties: { batch_id: { type: "string" } }, required: ["batch_id"] };

export async function execute(input, ctx) {
  return safeExecute(async () => toolResult(await get(ctx, `/api/v1/agent/build/batch/${input.batch_id}`)));
}
