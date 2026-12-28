import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { type PostMeta, formatDate } from "@/lib/posts";

export function PostCard({ post }: { post: PostMeta }) {
  const date = formatDate(post.date);
  return (
    <article className="journal-row">
      <div className="journal-date">
        <time dateTime={post.date}><span>{date.slice(5).replace("-", ".")}</span><small>{date.slice(0,4)}</small></time>
        <span className="journal-minutes">{post.readingMinutes} MIN</span>
      </div>
      <div className="journal-entry">
        <div className="journal-topics">
          {post.categories.map(category => <Link key={category} href={`/categories/${encodeURIComponent(category)}/`}>{category}</Link>)}
          {post.draft && <span className="draft-label">草稿</span>}
        </div>
        <h3><Link href={`/posts/${post.slug}/`}>{post.title}</Link></h3>
        <p>{post.summary}</p>
        {post.tags.length > 0 && <div className="journal-tags">{post.tags.slice(0,4).map(tag => <Link key={tag} href={`/tags/${encodeURIComponent(tag)}/`}>#{tag}</Link>)}{post.tags.length > 4 && <span>+{post.tags.length - 4}</span>}</div>}
      </div>
      <Link className="journal-arrow" href={`/posts/${post.slug}/`} aria-label={`阅读：${post.title}`}><ArrowUpRightIcon aria-hidden="true" /></Link>
    </article>
  );
}
