import { getJson, tryGetJson, type ApiResult } from './client';

/** 对应后端「活动」资源（接口由其他工单提供，本单只用 mock 先行）。 */
export type SiteEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  seats: number;
  status: 'open' | 'waitlist' | 'closed';
  summary: string;
};

export type EventList = { site: string; updatedAt: string; items: SiteEvent[] };

export const EVENTS_PATH = '/site/events';
export const eventPath = (id: string): string => EVENTS_PATH + '/' + encodeURIComponent(id);

export function fetchEvents(): Promise<ApiResult<EventList>> {
  return tryGetJson<EventList>(EVENTS_PATH);
}

export function fetchEvent(id: string): Promise<SiteEvent> {
  return getJson<SiteEvent>(eventPath(id));
}
