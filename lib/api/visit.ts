import { tryGetJson, type ApiResult } from './client';

export type VisitSlot = { id: string; date: string; time: string; remaining: number };
export type VisitSlotList = { site: string; note: string; items: VisitSlot[] };

export const VISIT_SLOTS_PATH = '/site/visit-slots';

/** 预约时段属于「客户端请求」范围：只在浏览器端调用。 */
export function fetchVisitSlots(): Promise<ApiResult<VisitSlotList>> {
  return tryGetJson<VisitSlotList>(VISIT_SLOTS_PATH);
}
