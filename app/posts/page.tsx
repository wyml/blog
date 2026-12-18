import type { Metadata } from "next";
import { PostsHeader } from "@/components/posts-header";
import { PostList } from "@/components/post-list";
import { getPostsPage } from "@/lib/posts";
import { POSTS_PER_PAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "文章",
  description: "全部文章列表",
};

export default function PostsPage() {
  const { posts, totalPages } = getPostsPage(1, POSTS_PER_PAGE);

  return (
    <div className="flex flex-col gap-6">
      <PostsHeader />
      <PostList
        posts={posts}
        current={1}
        totalPages={totalPages}
        basePath="/posts"
      />
    </div>
  );
}
