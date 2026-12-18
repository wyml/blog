import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, TagIcon } from "@heroicons/react/24/outline";
import { Typography } from "@heroui/react";
import { PostCard } from "@/components/post-card";
import { getAllTags, getPostsByTag, safeDecode } from "@/lib/posts";

export function generateStaticParams() {
  return getAllTags().map((tag) => ({ tag: tag.name }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const tag = safeDecode((await params).tag);
  return { title: `标签：${tag}` };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const tag = safeDecode((await params).tag);
  const posts = getPostsByTag(tag);
  if (posts.length === 0) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/tags/"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        全部标签
      </Link>

      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
            <TagIcon className="size-5" aria-hidden="true" />
          </span>
          <Typography.Heading level={1}>{tag}</Typography.Heading>
        </div>
        <Typography.Paragraph color="muted">
          共 {posts.length} 篇相关文章
        </Typography.Paragraph>
      </header>

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
