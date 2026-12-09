import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';

export const metadata: Metadata = {
  title: '隐私说明',
  description: '隐私与数据使用说明页（骨架占位）。',
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="隐私说明"
      title="我们如何处理你的数据"
      lede="本页为骨架占位。正式版本由法务团队供稿；当前内容仅说明工程侧的数据边界。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/privacy" />
      </div>
      <section className="section">
        <h2>工程侧数据边界（本仓库已落实）</h2>
        <ul>
          <li>站点不加载 Google Fonts 与任何境外 CDN 资源，字体随构建本地打包。</li>
          <li>
            页面不引入向境外发送数据的统计 SDK；构建与运行期关闭 Next.js
            遥测（NEXT_TELEMETRY_DISABLED=1）。
          </li>
          <li>所有接口地址只从环境变量 NEXT_PUBLIC_SITE_API_BASE 读取，不写死第三方域名。</li>
          <li>仓库内示例数据全部为虚构数据，不含真实个人信息或企业信息。</li>
        </ul>
      </section>
    </PageShell>
  );
}
