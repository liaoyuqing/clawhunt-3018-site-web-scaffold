import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { findEvent, mockEvents } from '@/lib/mock';

type Params = { id: string };

const STATUS_TEXT: Record<'open' | 'waitlist' | 'closed', string> = {
  open: '报名中',
  waitlist: '候补',
  closed: '已结束',
};

export function generateStaticParams(): Params[] {
  return mockEvents.map((event) => ({ id: event.id }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const event = findEvent(params.id);
  return {
    title: event ? event.title : '活动详情',
    description: event ? event.summary : '活动详情页（骨架占位）。',
  };
}

export default function EventDetailPage({ params }: { params: Params }) {
  const event = findEvent(params.id);
  if (!event) notFound();

  return (
    <PageShell eyebrow="活动详情" title={event.title} lede={event.summary}>
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route={'/events/' + event.id} />
      </div>
      <section className="section">
        <table>
          <tbody>
            <tr>
              <th>日期</th>
              <td>
                {event.date} {event.time}
              </td>
            </tr>
            <tr>
              <th>地点</th>
              <td>{event.place}</td>
            </tr>
            <tr>
              <th>名额</th>
              <td>{event.seats} 人</td>
            </tr>
            <tr>
              <th>状态</th>
              <td>{STATUS_TEXT[event.status]}</td>
            </tr>
          </tbody>
        </table>
        <p>
          报名与签到流程在后续工单实现；本页只确认路由与版式。
          <Link href="/events">返回活动列表</Link>
        </p>
      </section>
    </PageShell>
  );
}
