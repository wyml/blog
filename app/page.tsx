import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { PostCard } from "@/components/post-card";
import { SocialLinks } from "@/components/social-links";
import { getAllCategories, getAllTags, getPostsPage, getPublishedPosts, formatDate } from "@/lib/posts";
import { site } from "@/lib/site";

const coverUrl = "https://www.landonblue.cn/images/landonblue-cover.jpg";

export const metadata: Metadata = {
  openGraph: {
    type: "website",
    title: "蓝顿 · LANDONBLUE",
    description: site.description,
    url: "https://www.landonblue.cn/",
    images: [{ url: coverUrl, alt: "蓝顿的蓝色手记封面" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "蓝顿 · LANDONBLUE",
    description: site.description,
    images: [coverUrl],
  },
};

export default function HomePage() {
  const { posts } = getPostsPage(1, 7);
  const total = getPublishedPosts().length;
  const categories = getAllCategories();
  const tags = getAllTags();
  const [featured, ...recent] = posts;

  return (
    <div className="home-page">
      <section className="field-hero" aria-labelledby="home-title">
        <div className="hero-content">
          <div className="field-kicker"><span className="signal-dot" /> FIELD NOTES <span className="kicker-divider" /> 个人札记</div>
          <h1 id="home-title">把好奇心<span className="hero-period">.</span><br />写成<span className="hero-accent">日常。</span></h1>
          <p>{site.heroDesc}</p>
          <div className="hero-actions">
            <Link href="/posts/" className="action-primary">进入档案 <ArrowRightIcon aria-hidden="true" /></Link>
            <Link href="/about/" className="action-text">认识蓝顿 <ArrowUpRightIcon aria-hidden="true" /></Link>
          </div>
          <div className="hero-social">
            <span className="social-caption">FIND ME / 社交媒体</span>
            <SocialLinks />
          </div>
        </div>
        <div className="hero-plate" aria-hidden="true">
          <div className="plate-head"><span>LB / FIG. 01</span><span>THE BLUE FIELD</span></div>
          <Image
            src="/images/landonblue-cover.jpg"
            alt=""
            fill
            sizes="(max-width: 690px) 100vw, 1000px"
            className="plate-cover"
            priority
          />
          <div className="plate-foot"><span>思考 / 记录 / 分享</span><span>∞</span></div>
        </div>
      </section>

      <div className="field-strip">
        <div className="strip-author"><Image src="/images/avatar.png" alt={`${site.title} 头像`} width={38} height={38} className="strip-avatar" /><div><strong>蓝顿 <span>LANDONBLUE</span></strong><small>技术 · 生活 · 成长</small></div></div>
        <Link href="/posts/"><strong>{String(total).padStart(2,"0")}</strong><small>篇文章 / NOTES</small></Link>
        <Link href="/categories/"><strong>{String(categories.length).padStart(2,"0")}</strong><small>分类 / TOPICS</small></Link>
        <Link href="/tags/"><strong>{String(tags.length).padStart(2,"0")}</strong><small>标签 / TAGS</small></Link>
      </div>

      {featured && <section className="feature-section" aria-labelledby="featured-heading">
        <div className="section-line"><span id="featured-heading"><span className="section-index">01</span> 最近更新 / LATEST NOTE</span><span className="section-detail">VOL. {featured.date.slice(0, 4)}</span></div>
        <div className="feature-grid">
          <div className="feature-meta">
            <span className="feature-date">{formatDate(featured.date).slice(5).replace("-", ".")}</span>
            <time dateTime={featured.date}>{featured.date.slice(0,4)} / {featured.readingMinutes} MIN READ</time>
            {featured.categories.map(category => <Link key={category} className="feature-topic" href={`/categories/${encodeURIComponent(category)}/`}>{category} ↗</Link>)}
            {featured.draft && <span className="draft-label">草稿</span>}
          </div>
          <div className="feature-copy">
            <h2><Link href={`/posts/${featured.slug}/`}>{featured.title}</Link></h2>
            <p>{featured.summary}</p>
            <Link className="feature-read" href={`/posts/${featured.slug}/`}>阅读全文 <ArrowUpRightIcon aria-hidden="true" /></Link>
          </div>
        </div>
      </section>}

      <div className="home-index">
        <section className="recent-section" aria-labelledby="recent-heading">
          <div className="section-line"><span id="recent-heading"><span className="section-index">02</span> 最新文章 / JOURNAL</span><Link href="/posts/">全部文章 <ArrowUpRightIcon aria-hidden="true" /></Link></div>
          <div className="journal-list">{recent.map(post => <PostCard key={post.slug} post={post} />)}</div>
        </section>
        <aside className="index-sidebar">
          <div className="section-line"><span><span className="section-index">03</span> 索引 / INDEX</span></div>
          <section className="index-panel">
            <h2>分类 <Link href="/categories/" aria-label="所有分类"><ArrowUpRightIcon aria-hidden="true" /></Link></h2>
            <ul className="index-list">{categories.map(category => <li key={category.name}><Link href={`/categories/${encodeURIComponent(category.name)}/`}><span>{category.name}</span><span>{String(category.count).padStart(2,"0")}</span></Link></li>)}</ul>
          </section>
          <section className="index-panel">
            <h2>热门标签 <Link href="/tags/" aria-label="所有标签"><ArrowUpRightIcon aria-hidden="true" /></Link></h2>
            <div className="index-tags">{tags.slice(0,15).map(tag => <Link key={tag.name} href={`/tags/${encodeURIComponent(tag.name)}/`}>#{tag.name}</Link>)}</div>
          </section>
          <div className="index-note"><span>NOTE TO SELF / 01</span><p>保持好奇。<br />记录尚未抵达的答案。</p></div>
        </aside>
      </div>
    </div>
  );
}
