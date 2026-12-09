import Link from 'next/link';
import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';
import { SectionHeading } from '@/components/SectionHeading';
import { mockIndustries, mockSpaces } from '@/lib/mock';
import { SITE_TAGLINE } from '@/lib/env';

export const metadata: Metadata = {
  title: '首页',
  description: SITE_TAGLINE,
};

export default function HomePage() {
  return (
    <PageShell
      eyebrow="会员空间平台 · 官网"
      title="把场地，做成一张可被检索的产业网络"
      lede="约 100 家会员企业的商务会员空间，从场地运营升级为产业资源连接平台。本页为官网骨架占位，用于确认信息架构与版式。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/" />
      </div>

      <section className="section">
        <SectionHeading
          title="空间一览"
          hint="数据来源 content/mock/spaces.json；正式环境改由站点接口提供。"
        />
        <div className="grid">
          {mockSpaces.map((space) => (
            <article className="card" key={space.slug}>
              <h3>
                <Link href={'/spaces/' + space.slug}>{space.name}</Link>
              </h3>
              <p>{space.summary}</p>
              <div className="meta">
                <span className="tag">{space.district}</span>
                <span className="tag">{space.areaSqm} ㎡</span>
                <span className="tag">可容纳 {space.capacity} 人</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeading title="产业方向" hint="按会员企业所属行业聚合的入口，占位数据。" />
        <div className="grid">
          {mockIndustries.map((industry) => (
            <article className="card" key={industry.slug}>
              <h3>{industry.name}</h3>
              <p>{industry.note}</p>
              <div className="meta">
                <span className="tag">{industry.memberCount} 家会员企业</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
