import type { Metadata } from "next";
import Link from "next/link";
import { getAllTags } from "@/lib/posts";

export const metadata: Metadata = { title: "标签", description: "按标签浏览文章" };

export default function TagsPage() {
  const tags = getAllTags();
  return (
    <div className="flex flex-col gap-6">
      <header className="archive-header">
        <div className="field-kicker"><span className="signal-dot" /> KEYWORDS / 标签</div>
        <h1>关键词图谱<span>.</span></h1>
        <p>共 {tags.length} 个标签，按相关文章数量排序。</p>
      </header>
      <div className="tag-directory">
        {tags.map(tag => <Link key={tag.name} href={`/tags/${encodeURIComponent(tag.name)}/`} className="directory-tag"><span>#{tag.name}</span><small>{String(tag.count).padStart(2,"0")}</small></Link>)}
      </div>
    </div>
  );
}
