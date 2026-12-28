"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { ThemeToggle } from "./theme-toggle";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteNav() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">跳至正文</a>
      <nav className="site-nav" aria-label="主导航">
        <Link href="/" className="site-brand" aria-label={`${site.title} 首页`}>
          <span className="brand-mark" aria-hidden="true">L<span>B</span><i /></span>
          <span className="brand-name">蓝顿<span>LANDONBLUE</span></span>
        </Link>
        <div className="nav-right">
          <ul className="nav-links" role="list">
            {site.nav.map((item, i) => {
              const active = isActive(pathname,item.href);
              return <li key={item.href}><Link href={item.href} aria-current={active ? "page" : undefined} className={active ? "nav-active" : ""}><span aria-hidden="true" className="nav-number">{String(i+1).padStart(2,"0")}</span>{item.label}</Link></li>;
            })}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
