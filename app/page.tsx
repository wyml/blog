import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  DocumentTextIcon,
  FolderIcon,
  TagIcon,
} from "@heroicons/react/24/outline";
import { buttonVariants, Card, Chip, Typography } from "@heroui/react";
import { PostCard } from "@/components/post-card";
import {
  getAllCategories,
  getAllTags,
  getPostsPage,
  getPublishedPosts,
} from "@/lib/posts";
import { site } from "@/lib/site";

export default function HomePage() {
  const { posts } = getPostsPage(1, 6);
  const totalPosts = getPublishedPosts().length;
  const categories = getAllCategories();
  const tags = getAllTags();

  return (
    <div className="flex flex-col gap-10">
      <section>
        <Card variant="secondary">
          <Card.Content className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Image
                src="/images/avatar.png"
                alt={`${site.title} 头像`}
                width={80}
                height={80}
                className="rounded-full"
                priority
              />
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip size="sm" color="accent">
                    <Chip.Label>个人博客</Chip.Label>
                  </Chip>
                  <span className="text-sm text-muted">你好，我是蓝顿</span>
                </div>
                <Typography.Heading level={1}>
                  {site.heroTitle}
                </Typography.Heading>
                <Typography.Paragraph color="muted">
                  {site.heroDesc}
                </Typography.Paragraph>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/posts/"
                className={buttonVariants({ variant: "primary" })}
              >
                浏览全部文章
              </Link>
              <Link
                href="/about/"
                className={buttonVariants({ variant: "secondary" })}
              >
                关于我
              </Link>
            </div>
          </Card.Content>
          <Card.Footer className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <DocumentTextIcon className="size-4" aria-hidden="true" />
              {totalPosts} 篇文章
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FolderIcon className="size-4" aria-hidden="true" />
              {categories.length} 个分类
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TagIcon className="size-4" aria-hidden="true" />
              {tags.length} 个标签
            </span>
          </Card.Footer>
        </Card>
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <section className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <Typography.Heading level={2}>最新文章</Typography.Heading>
            <Link
              href="/posts/"
              className="inline-flex shrink-0 items-center gap-1 text-sm text-link hover:underline"
            >
              查看全部
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </section>

        <aside className="flex flex-col gap-4">
          <Card>
            <Card.Header>
              <Card.Title className="text-base">分类</Card.Title>
            </Card.Header>
            <Card.Content>
              <ul className="flex flex-col gap-2 text-sm">
                {categories.map((category) => (
                  <li key={category.name}>
                    <Link
                      href={`/categories/${encodeURIComponent(category.name)}/`}
                      className="flex items-center justify-between text-muted transition-colors hover:text-foreground"
                    >
                      <span>{category.name}</span>
                      <span className="text-xs">{category.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card.Content>
          </Card>

          <Card>
            <Card.Header>
              <div className="flex w-full items-center justify-between gap-2">
                <Card.Title className="text-base">热门标签</Card.Title>
                <Link
                  href="/tags/"
                  className="text-xs text-muted transition-colors hover:text-foreground"
                >
                  全部
                </Link>
              </div>
            </Card.Header>
            <Card.Content>
              <div className="flex flex-wrap gap-2">
                {tags.slice(0, 15).map((tag) => (
                  <Link
                    key={tag.name}
                    href={`/tags/${encodeURIComponent(tag.name)}/`}
                  >
                    <Chip size="sm" variant="tertiary">
                      <Chip.Label>{tag.name}</Chip.Label>
                    </Chip>
                  </Link>
                ))}
              </div>
            </Card.Content>
          </Card>
        </aside>
      </div>
    </div>
  );
}
