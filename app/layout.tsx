import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RssIcon } from "@heroicons/react/24/outline";
import { ThemeProvider } from "next-themes";
import { GithubIcon } from "@/components/github-icon";
import { SiteNav } from "@/components/site-nav";
import { beian, site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `首页 - ${site.title}`,
    template: `%s - ${site.title}`,
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" suppressHydrationWarning className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem>
          <SiteNav />
          <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-separator bg-surface/50">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex max-w-xs flex-col gap-2">
                <Link href="/" className="flex items-center gap-2 font-semibold">
                  <Image
                    src="/images/avatar.png"
                    alt={`${site.title} 头像`}
                    width={28}
                    height={28}
                    className="rounded-full"
                  />
                  {site.title}
                </Link>
                <p className="text-sm leading-relaxed text-muted">
                  {site.description}
                </p>
              </div>

              <div className="flex gap-10 text-sm">
                <div className="flex flex-col gap-2">
                  <p className="font-medium">导航</p>
                  {site.nav.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="text-muted transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <p className="font-medium">订阅与关注</p>
                  <a
                    href="/index.xml"
                    className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
                  >
                    <RssIcon className="size-4" aria-hidden="true" />
                    RSS 订阅
                  </a>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
                  >
                    <GithubIcon className="size-4" />
                    GitHub
                  </a>
                </div>
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-x-2.5 gap-y-1 px-4 pb-6 text-xs text-muted">
              <span>
                © {new Date().getFullYear()} {site.title} · 思考 · 记录 · 分享
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={beian.icp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground"
              >
                {beian.icp.number}
              </a>
              {beian.police.number && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={beian.police.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                  >
                    <Image
                      src="/images/beian.png"
                      alt=""
                      width={16}
                      height={18}
                      aria-hidden="true"
                    />
                    {beian.police.number}
                  </a>
                </>
              )}
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
