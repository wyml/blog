import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";
import { Chip, Typography } from "@heroui/react";
import { renderMarkdown } from "@/lib/markdown";
import {
  type Post,
  formatDate,
  getPost,
  getPublishedPosts,
  safeDecode,
} from "@/lib/posts";
import { site } from "@/lib/site";
import { PostShare } from "@/components/post-share";

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = safeDecode((await params).slug);
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/posts/${post.slug}/` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
    },
  };
}

function PostJsonLd({ post }: { post: Post }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.date,
    description: post.summary,
    url: `${site.url}/posts/${post.slug}/`,
    author: { "@type": "Person", name: site.title },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

/** 从渲染后的 HTML 提取二级标题作为目录 */
function extractToc(html: string): { id: string; label: string }[] {
  const toc: { id: string; label: string }[] = [];
  for (const match of html.matchAll(/<h2 id="([^"]*)">([\s\S]*?)<\/h2>/g)) {
    toc.push({
      id: match[1],
      label: match[2].replace(/<[^>]+>/g, "").trim(),
    });
  }
  return toc;
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = safeDecode((await params).slug);
  const post = getPost(slug);
  if (!post) notFound();

  // 正文常以 "# 标题" 开头，与页面标题重复，剥离之
  const body = post.body.replace(/^\s*#\s+[^\n]+\n+/, "");
  const html = await renderMarkdown(body);
  const toc = extractToc(html);
  const hasToc = toc.length >= 2;

  const posts = getPublishedPosts();
  const index = posts.findIndex((p) => p.slug === post.slug);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index < posts.length - 1 ? posts[index + 1] : undefined;

  return (
    <div className="reading-page">
      <PostJsonLd post={post} />

      <nav
        aria-label="面包屑"
        className="flex items-center gap-1 text-sm text-muted"
      >
        <Link href="/" className="shrink-0 transition-colors hover:text-foreground">
          首页
        </Link>
        <ChevronRightIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <Link
          href="/posts/"
          className="shrink-0 transition-colors hover:text-foreground"
        >
          文章
        </Link>
        <ChevronRightIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="line-clamp-1 text-foreground/70">{post.title}</span>
      </nav>

      <article className="reading-article">
        <header className="reading-header">
          <div className="field-kicker"><span className="signal-dot" /> FIELD NOTE / 正文</div>
          <h1>{post.title}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>约 {post.readingMinutes} 分钟阅读</span>
            {post.draft && <span className="text-danger">草稿</span>}
            {post.categories.map((category) => (
              <Link
                key={category}
                href={`/categories/${encodeURIComponent(category)}/`}
              >
                <Chip size="sm" color="accent">
                  <Chip.Label>{category}</Chip.Label>
                </Chip>
              </Link>
            ))}
            {!post.draft && (
              <PostShare
                key={post.slug}
                title={post.title}
                summary={post.summary}
                date={formatDate(post.date)}
                url={`${site.shareOrigin}/posts/${encodeURIComponent(post.slug)}/`}
              />
            )}
          </div>
        </header>

        <div
          className={
            hasToc
              ? "reading-grid"
              : "reading-single"
          }
        >
          {hasToc && (
            <aside className="min-w-0 lg:order-2">
              <nav
                aria-label="目录"
                className="reading-toc"
              >
                <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted">
                  <ListBulletIcon className="size-4" aria-hidden="true" />
                  目录
                </p>
                <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="text-link hover:underline">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          )}

          <div className="reading-body">
            <Typography.Prose>
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </Typography.Prose>

            {post.tags.length > 0 && (
              <footer className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted">标签：</span>
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}/`}>
                    <Chip size="sm" variant="tertiary">
                      <Chip.Label>{tag}</Chip.Label>
                    </Chip>
                  </Link>
                ))}
              </footer>
            )}
          </div>
        </div>

        <nav
          aria-label="文章导航"
          className="reading-next grid gap-4 sm:grid-cols-2"
        >
          {older ? (
            <Link
              href={`/posts/${older.slug}/`}
              className="flex flex-col gap-1 rounded-lg border border-separator p-4 transition-colors hover:bg-default"
            >
              <span className="flex items-center gap-1 text-xs text-muted">
                <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                上一篇
              </span>
              <span className="font-medium">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link
              href={`/posts/${newer.slug}/`}
              className="flex flex-col items-start gap-1 rounded-lg border border-separator p-4 transition-colors hover:bg-default sm:items-end sm:text-end"
            >
              <span className="flex items-center gap-1 text-xs text-muted">
                下一篇
                <ChevronRightIcon className="size-3.5" aria-hidden="true" />
              </span>
              <span className="font-medium">{newer.title}</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
