import eventsJson from '@/content/mock/events.json';
import industriesJson from '@/content/mock/industries.json';
import spacesJson from '@/content/mock/spaces.json';
import visitSlotsJson from '@/content/mock/visit-slots.json';
import type { SiteEvent } from '@/lib/api/events';
import type { SiteSpace } from '@/lib/api/spaces';
import type { VisitSlot } from '@/lib/api/visit';

/** 骨架期 mock 数据的类型化出口，静态渲染只读这里，不触碰网络。 */
export type Industry = { slug: string; name: string; memberCount: number; note: string };

export const mockSpaces = spacesJson.items as SiteSpace[];
export const mockEvents = eventsJson.items as SiteEvent[];
export const mockIndustries = industriesJson.items as Industry[];
export const mockVisitSlots = visitSlotsJson.items as VisitSlot[];

export function findSpace(slug: string): SiteSpace | undefined {
  return mockSpaces.find((item) => item.slug === slug);
}

export function findEvent(id: string): SiteEvent | undefined {
  return mockEvents.find((item) => item.id === id);
}
