import Link from 'next/link';
import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { mockSpaces } from '@/lib/mock';

export const metadata: Metadata = {
  title: '空间',
  description: '空间列表页（骨架占位）。',
};

export default function SpacesPage() {
  return (
    <PageShell
      eyebrow="空间"
      title="空间与场地"
      lede="按片区浏览可用的办公、会客与活动空间。列表为骨架占位，数据来自 content/mock/spaces.json。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/spaces" />
      </div>
      <section className="section">
        <table>
          <thead>
            <tr>
              <th>空间</th>
              <th>片区</th>
              <th>面积</th>
              <th>容纳人数</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {mockSpaces.map((space) => (
              <tr key={space.slug}>
                <td>{space.name}</td>
                <td>{space.district}</td>
                <td>{space.areaSqm} ㎡</td>
                <td>{space.capacity}</td>
                <td>
                  <Link href={'/spaces/' + space.slug}>详情</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageShell>
  );
}
