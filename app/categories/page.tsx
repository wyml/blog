import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { getAllCategories } from "@/lib/posts";

export const metadata: Metadata = { title: "分类", description: "按分类浏览文章" };

export default function CategoriesPage() {
  const categories = getAllCategories();
  return (
    <div className="flex flex-col gap-6">
      <header className="archive-header">
        <div className="field-kicker"><span className="signal-dot" /> TOPICS / 分类</div>
        <h1>主题索引<span>.</span></h1>
        <p>共 {categories.length} 个分类，沿着主题探索。</p>
      </header>
      <div className="directory-grid">
        {categories.map((category,i) => <Link key={category.name} href={`/categories/${encodeURIComponent(category.name)}/`} className="directory-entry">
          <span className="directory-number">NO. {String(i+1).padStart(2,"0")}</span><h2>{category.name}</h2>
          <span className="directory-count">{category.count} 篇文章 / NOTES</span><ArrowUpRightIcon aria-hidden="true" />
        </Link>)}
      </div>
    </div>
  );
}
