import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { mockIndustries } from '@/lib/mock';

export const metadata: Metadata = {
  title: '产业',
  description: '产业方向与会员分布页（骨架占位）。',
};

export default function IndustriesPage() {
  const total = mockIndustries.reduce((sum, item) => sum + item.memberCount, 0);

  return (
    <PageShell
      eyebrow="产业"
      title="按行业聚合的会员网络"
      lede="产业维度用于把会员企业、空间与活动串成可检索的网络；下列计数为虚构的占位数据。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/industries" />
      </div>
      <section className="section">
        <h2>行业分布</h2>
        <table>
          <thead>
            <tr>
              <th>行业</th>
              <th>说明</th>
              <th>会员企业数</th>
            </tr>
          </thead>
          <tbody>
            {mockIndustries.map((industry) => (
              <tr key={industry.slug}>
                <td>{industry.name}</td>
                <td>{industry.note}</td>
                <td>{industry.memberCount}</td>
              </tr>
            ))}
            <tr>
              <th>合计</th>
              <th />
              <td>{total}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </PageShell>
  );
}
