import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';

export const metadata: Metadata = {
  title: '关于',
  description: '会员空间平台介绍页（骨架占位）。',
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="关于我们"
      title="从场地运营方，到产业资源连接平台"
      lede="平台围绕会员数据、资源对接、活动现场与招商服务组织内容；本页为骨架占位，正式文案由运营团队提供。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/about" />
      </div>
      <section className="section">
        <h2>平台定位</h2>
        <ul>
          <li>会员企业：以行业与需求标签建立可检索的会员画像。</li>
          <li>空间与场地：空间、工位、会议室与活动场地的预约入口。</li>
          <li>资源对接：以活动、需求墙与一对一洽谈促成上下游合作。</li>
        </ul>
        <h2>本页尚未包含</h2>
        <ul>
          <li>真实企业名录与统计数据（本仓库只使用虚构数据）。</li>
          <li>团队介绍、资质与联系表单（后续工单实现）。</li>
        </ul>
      </section>
    </PageShell>
  );
}
