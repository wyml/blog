import Link from "next/link";
import { getAllCategories, getPublishedPosts } from "@/lib/posts";

export function PostsHeader() {
  const total = getPublishedPosts().length;
  const categories = getAllCategories();
  return (
    <header className="archive-header">
      <div className="field-kicker"><span className="signal-dot" /> THE JOURNAL / 文章档案</div>
      <h1>所有文章<span>.</span></h1>
      <p>共 {total} 篇文章，以时间为序，记录每一次探索。</p>
      {categories.length > 0 && <nav aria-label="文章分类" className="archive-filters">{categories.map(category => <Link key={category.name} href={`/categories/${encodeURIComponent(category.name)}/`}>{category.name}<span>{category.count}</span></Link>)}</nav>}
    </header>
  );
}
