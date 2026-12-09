import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { VisitSlotPanel } from '@/components/VisitSlotPanel';
import { SITE_CONTACT } from '@/lib/env';

export const metadata: Metadata = {
  title: '预约到访',
  description: '到访预约页（骨架占位）。',
};

export default function VisitPage() {
  return (
    <PageShell
      eyebrow="预约到访"
      title="预约一次空间参观"
      lede="可预约时段由站点接口在客户端返回（/site/visit-slots）；提交与短信通知在后续工单实现。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/visit" />
      </div>
      <section className="section">
        <h2>可预约时段</h2>
        <VisitSlotPanel />
      </section>
      <section className="section">
        <h2>到访信息</h2>
        <ul>
          <li>地址：{SITE_CONTACT.address}</li>
          <li>电话：{SITE_CONTACT.phone}</li>
          <li>开放时间：工作日 09:30-18:00（示例）</li>
        </ul>
      </section>
    </PageShell>
  );
}
