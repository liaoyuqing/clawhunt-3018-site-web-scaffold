'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE_NAME } from '@/lib/env';

const NAV = [
  { href: '/spaces', label: '空间' },
  { href: '/events', label: '活动' },
  { href: '/industries', label: '产业' },
  { href: '/about', label: '关于' },
  { href: '/visit', label: '预约到访' },
] as const;

export function SiteHeader() {
  const pathname = usePathname() ?? '/';

  const isActive = (href: string): boolean =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link className="brand" href="/" aria-label={SITE_NAME}>
          <span className="brand-mark" aria-hidden="true">
            青
          </span>
          <span>{SITE_NAME}</span>
        </Link>
        <nav className="nav" aria-label="主导航">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-cta">
          <Link className="btn btn-primary" href="/join">
            申请入会
          </Link>
        </div>
      </div>
    </header>
  );
}
