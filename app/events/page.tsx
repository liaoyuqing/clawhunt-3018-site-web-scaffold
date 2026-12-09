import Link from 'next/link';
import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { EventCalendarClient } from '@/components/EventCalendarClient';
import { mockEvents } from '@/lib/mock';

export const metadata: Metadata = {
  title: '活动',
  description: '活动日历页（骨架占位）。',
};

export default function EventsPage() {
  return (
    <PageShell
      eyebrow="活动"
      title="活动与对接会"
      lede="活动日历在客户端请求站点接口（/site/events）；首屏为静态骨架，接口未就绪时降级展示预置清单。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/events" />
      </div>
      <section className="section">
        <h2>客户端拉取的日历</h2>
        <EventCalendarClient />
      </section>
      <section className="section">
        <h2>预置活动（静态渲染）</h2>
        <table>
          <thead>
            <tr>
              <th>日期</th>
              <th>时间</th>
              <th>活动</th>
              <th>地点</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {mockEvents.map((event) => (
              <tr key={event.id}>
                <td>{event.date}</td>
                <td>{event.time}</td>
                <td>{event.title}</td>
                <td>{event.place}</td>
                <td>
                  <Link href={'/events/' + event.id}>详情</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageShell>
  );
}
