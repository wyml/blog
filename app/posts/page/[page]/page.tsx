import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostsHeader } from "@/components/posts-header";
import { PostList } from "@/components/post-list";
import { getPostsPage } from "@/lib/posts";
import { POSTS_PER_PAGE } from "@/lib/site";

export function generateStaticParams() {
  const { totalPages } = getPostsPage(1, POSTS_PER_PAGE);
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: String(i + 2),
  }));
}

export const metadata: Metadata = {
  title: "文章",
  description: "全部文章列表",
};

export default async function PostsPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const current = Number(page);
  const { posts, totalPages } = getPostsPage(current, POSTS_PER_PAGE);

  if (!Number.isInteger(current) || current < 2 || current > totalPages) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <PostsHeader />
      <PostList
        posts={posts}
        current={current}
        totalPages={totalPages}
        basePath="/posts"
      />
    </div>
  );
}
