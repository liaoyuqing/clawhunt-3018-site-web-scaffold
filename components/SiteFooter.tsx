import Link from 'next/link';
import { SITE_CONTACT, SITE_NAME } from '@/lib/env';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-cols">
        <div>
          <strong>{SITE_NAME}</strong>
          <p style={{ margin: '6px 0 0' }}>
            {SITE_CONTACT.address} · {SITE_CONTACT.phone}
          </p>
        </div>
        <div className="footer-links">
          <Link href="/about">关于我们</Link>
          <Link href="/privacy">隐私说明</Link>
          <Link href="/visit">预约到访</Link>
          <Link href="/join">入会申请</Link>
        </div>
      </div>
    </footer>
  );
}
