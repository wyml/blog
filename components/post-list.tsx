import type { PostMeta } from "@/lib/posts";
import { PaginationNav } from "./pagination-nav";
import { PostCard } from "./post-card";

interface PostListProps {
  posts: PostMeta[];
  current: number;
  totalPages: number;
  basePath: string;
}

export function PostList({ posts, current, totalPages, basePath }: PostListProps) {
  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
      <PaginationNav current={current} totalPages={totalPages} basePath={basePath} />
    </div>
  );
}
