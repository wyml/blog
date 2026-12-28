import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { PostCard } from "@/components/post-card";
import { getAllCategories, getAllTags, getPostsPage, getPublishedPosts, formatDate } from "@/lib/posts";
import { site } from "@/lib/site";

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
        </div>
        <div className="hero-plate" aria-hidden="true">
          <div className="plate-head"><span>LB / FIG. 01</span><span>THE BLUE FIELD</span></div>
          <svg className="plate-art" viewBox="0 0 320 262" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="field-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="currentColor" strokeOpacity=".12" strokeWidth=".65"/></pattern>
              <clipPath id="field-clip"><circle cx="160" cy="128" r="96"/></clipPath>
            </defs>
            <rect x="0" y="0" width="320" height="262" fill="url(#field-grid)"/>
            <path d="M160 4v248M30 128h260" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 5"/>
            <circle cx="160" cy="128" r="108" stroke="currentColor" strokeOpacity=".32"/>
            <circle cx="160" cy="128" r="96" fill="currentColor" fillOpacity=".10" stroke="currentColor" strokeWidth="1.1"/>
            <g clipPath="url(#field-clip)" stroke="currentColor" strokeWidth="1.15">
              {Array.from({length: 14}, (_, i) => <path key={i} d={`M-20 ${26+i*17} Q 78 ${-22+i*17}, 160 ${68+i*8} T 340 ${32+i*17}`} strokeOpacity={.45+i*.025}/>)}
              <ellipse cx="160" cy="128" rx="42" ry="96" transform="rotate(-34 160 128)" strokeOpacity=".6"/>
            </g>
            <ellipse cx="160" cy="128" rx="144" ry="49" transform="rotate(-27 160 128)" stroke="currentColor" strokeWidth="1.15"/>
            <circle cx="286" cy="64" r="5" fill="#f6e568" stroke="currentColor"/>
            <path d="M22 218v20h20M298 24V4h-20" stroke="currentColor" strokeOpacity=".75"/>
            <circle cx="160" cy="128" r="4" fill="currentColor"/>
            <text x="13" y="16" fill="currentColor" opacity=".7" fontSize="8" fontFamily="monospace">OBSERVE</text>
            <text x="250" y="253" fill="currentColor" opacity=".7" fontSize="8" fontFamily="monospace">EXPLORE</text>
          </svg>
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
