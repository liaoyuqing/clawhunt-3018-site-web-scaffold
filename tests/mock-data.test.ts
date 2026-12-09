import { describe, expect, it } from 'vitest';
import events from '@/content/mock/events.json';
import industries from '@/content/mock/industries.json';
import spaces from '@/content/mock/spaces.json';
import visitSlots from '@/content/mock/visit-slots.json';

describe('mock 数据约定', () => {
  it('空间 slug 唯一且非空', () => {
    const slugs = spaces.items.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((s) => s.length > 0)).toBe(true);
  });

  it('活动 id 唯一，状态取值在约定集合内', () => {
    const ids = events.items.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const event of events.items) {
      expect(['open', 'waitlist', 'closed']).toContain(event.status);
    }
  });

  it('活动 id 与空间 slug 均为 URL 安全字符', () => {
    const safe = /^[a-z0-9-]+$/;
    expect(events.items.every((e) => safe.test(e.id))).toBe(true);
    expect(spaces.items.every((s) => safe.test(s.slug))).toBe(true);
  });

  it('预约时段剩余名额为非负整数', () => {
    for (const slot of visitSlots.items) {
      expect(Number.isInteger(slot.remaining)).toBe(true);
      expect(slot.remaining).toBeGreaterThanOrEqual(0);
    }
  });

  it('产业会员数合计在 100 家量级（虚构值）', () => {
    const total = industries.items.reduce((sum, i) => sum + i.memberCount, 0);
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThan(200);
  });

  it('数据里不出现疑似真实联系方式的字符串', () => {
    const text = JSON.stringify([events, industries, spaces, visitSlots]);
    expect(text).not.toMatch(/1[3-9]\d{9}/); // 手机号
    expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@(?!example)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  });
});
