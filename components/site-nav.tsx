"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { ThemeToggle } from "./theme-toggle";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-separator bg-background/80 backdrop-blur-md">
      <nav
        className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-2.5"
        aria-label="主导航"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          aria-label={`${site.title} 首页`}
        >
          <Image
            src="/images/avatar.png"
            alt={`${site.title} 头像`}
            width={32}
            height={32}
            className="rounded-full"
            priority
          />
          <span className="font-semibold">{site.title}</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <ul className="flex items-center gap-0.5 sm:gap-1" role="list">
            {site.nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-md px-2 py-1.5 text-sm transition-colors sm:px-3 ${
                      active
                        ? "bg-default font-medium text-foreground"
                        : "text-muted hover:bg-default/60 hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
