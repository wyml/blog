import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, FolderIcon } from "@heroicons/react/24/outline";
import { Typography } from "@heroui/react";
import { PostCard } from "@/components/post-card";
import { getAllCategories, getPostsByCategory, safeDecode } from "@/lib/posts";

export function generateStaticParams() {
  return getAllCategories().map((category) => ({ category: category.name }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const category = safeDecode((await params).category);
  return { title: `分类：${category}` };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const category = safeDecode((await params).category);
  const posts = getPostsByCategory(category);
  if (posts.length === 0) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/categories/"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        全部分类
      </Link>

      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
            <FolderIcon className="size-5" aria-hidden="true" />
          </span>
          <Typography.Heading level={1}>{category}</Typography.Heading>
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
