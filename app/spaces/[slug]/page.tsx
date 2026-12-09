import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { findSpace, mockSpaces } from '@/lib/mock';

type Params = { slug: string };

/** 静态生成：骨架期需要预渲染的空间 slug 全部来自 mock 数据。 */
export function generateStaticParams(): Params[] {
  return mockSpaces.map((space) => ({ slug: space.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const space = findSpace(params.slug);
  return {
    title: space ? space.name : '空间详情',
    description: space ? space.summary : '空间详情页（骨架占位）。',
  };
}

export default function SpaceDetailPage({ params }: { params: Params }) {
  const space = findSpace(params.slug);
  if (!space) notFound();

  return (
    <PageShell eyebrow="空间详情" title={space.name} lede={space.summary}>
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route={'/spaces/' + space.slug} />
      </div>
      <section className="section">
        <table>
          <tbody>
            <tr>
              <th>片区</th>
              <td>{space.district}</td>
            </tr>
            <tr>
              <th>面积</th>
              <td>{space.areaSqm} ㎡</td>
            </tr>
            <tr>
              <th>可容纳</th>
              <td>{space.capacity} 人</td>
            </tr>
            <tr>
              <th>标签</th>
              <td>{space.tags.join(' / ')}</td>
            </tr>
          </tbody>
        </table>
        <p>
          <Link href="/visit">预约到访 →</Link>
        </p>
      </section>
    </PageShell>
  );
}
