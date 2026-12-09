import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { PlaceholderNotice } from '@/components/PlaceholderNotice';

export const metadata: Metadata = {
  title: '入会申请',
  description: '入会申请页（骨架占位）。',
};

export default function JoinPage() {
  return (
    <PageShell
      eyebrow="入会申请"
      title="申请成为会员企业"
      lede="入会流程为「在线提交 → 资质预审 → 需求访谈 → 会员卡交付」；本页只提供流程说明与版式，表单与提交在后续工单实现。"
    >
      <div style={{ marginTop: 20 }}>
        <PlaceholderNotice route="/join" />
      </div>
      <section className="section">
        <h2>申请流程</h2>
        <table>
          <thead>
            <tr>
              <th>步骤</th>
              <th>环节</th>
              <th>预计耗时</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>在线提交企业基础信息</td>
              <td>当日</td>
            </tr>
            <tr>
              <td>2</td>
              <td>会员资质预审</td>
              <td>2 个工作日</td>
            </tr>
            <tr>
              <td>3</td>
              <td>需求访谈（线上或到访）</td>
              <td>3 个工作日</td>
            </tr>
            <tr>
              <td>4</td>
              <td>会员卡交付与空间开通</td>
              <td>5 个工作日</td>
            </tr>
          </tbody>
        </table>
      </section>
    </PageShell>
  );
}
