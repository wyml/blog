import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/** 内容目录（仓库根目录下的 content/） */
const CONTENT_DIR = path.join(process.cwd(), "content");
const POSTS_DIR = path.join(CONTENT_DIR, "posts");

export interface PostMeta {
  slug: string;
  title: string;
  /** ISO 日期字符串 */
  date: string;
  draft: boolean;
  tags: string[];
  categories: string[];
  summary: string;
  /** 预计阅读时长（分钟） */
  readingMinutes: number;
}

export interface Post extends PostMeta {
  /** Markdown 正文（不含 front matter） */
  body: string;
}

const isProduction = process.env.NODE_ENV === "production";

/** 容错兜底：YAML 解析失败时按行提取常用字段 */
function fallbackParse(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const front = match?.[1] ?? "";
  const body = match?.[2] ?? raw;
  const get = (key: string) =>
    front.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1].trim() ?? "";
  const unquote = (s: string) => s.replace(/^["']|["']$/g, "");
  const getList = (key: string) => {
    const inner = get(key).replace(/^\[|\]$/g, "");
    return inner
      ? inner.split(",").map((s) => unquote(s.trim())).filter(Boolean)
      : [];
  };
  return {
    data: {
      title: unquote(get("title")),
      date: unquote(get("date")),
      draft: unquote(get("draft")),
      summary: unquote(get("summary")),
      description: unquote(get("description")),
      tags: getList("tags"),
      categories: getList("categories"),
    },
    content: body,
  };
}

function parseFile(filePath: string) {
  // 统一换行，兼容 CRLF 文件
  const raw = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  try {
    return matter(raw);
  } catch (error) {
    console.warn(
      `[posts] front matter 解析失败，使用兜底解析：${filePath}\n  ${error instanceof Error ? error.message : error}`,
    );
    return fallbackParse(raw);
  }
}

function asString(value: unknown): string {
  return value == null ? "" : String(value);
}

function asList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function asDate(value: unknown): Date {
  if (value instanceof Date) return value;
  return new Date(asString(value) || Date.now());
}

/** 从正文提取摘要（取第一个有效段落，去掉 Markdown 标记） */
function toExcerpt(body: string): string {
  const withoutCode = body.replace(/```[\s\S]*?```/g, "");
  const lines = withoutCode.split("\n").filter((line) => {
    const t = line.trim();
    return (
      t !== "" &&
      !t.startsWith("#") &&
      !t.startsWith(">") &&
      !t.startsWith("---") &&
      !t.startsWith("!!!") &&
      !t.startsWith("![")
    );
  });
  const text = lines
    .join(" ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
  return text.length > 120 ? `${text.slice(0, 120)}…` : text;
}

function parsePost(fileName: string): Post {
  const slug = fileName.replace(/\.md$/, "");
  const { data, content } = parseFile(path.join(POSTS_DIR, fileName));
  const date = asDate(data.date);

  return {
    slug,
    title: asString(data.title) || slug,
    date: date.toISOString(),
    draft: data.draft === true || data.draft === "true",
    tags: asList(data.tags),
    categories: asList(data.categories),
    summary:
      asString(data.summary).trim() ||
      asString(data.description).trim() ||
      toExcerpt(content),
    readingMinutes: Math.max(1, Math.round(content.length / 400)),
    body: content,
  };
}

let postsCache: Post[] | null = null;

/** 全部文章（含草稿），按日期倒序 */
function getAllPosts(): Post[] {
  if (postsCache) return postsCache;
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  postsCache = files
    .map(parsePost)
    .sort((a, b) => b.date.localeCompare(a.date));
  return postsCache;
}

/** 已发布文章（生产环境剔除草稿；开发环境保留以便预览） */
export function getPublishedPosts(): Post[] {
  const posts = getAllPosts();
  return isProduction ? posts.filter((p) => !p.draft) : posts;
}

export function getPost(slug: string): Post | undefined {
  return getPublishedPosts().find((p) => p.slug === slug);
}

export function getPostsPage(page: number, perPage: number): {
  posts: Post[];
  totalPages: number;
} {
  const posts = getPublishedPosts();
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
  const start = (page - 1) * perPage;
  return { posts: posts.slice(start, start + perPage), totalPages };
}

export interface TermCount {
  name: string;
  count: number;
}

function countTerms(field: "tags" | "categories"): TermCount[] {
  const map = new Map<string, number>();
  for (const post of getPublishedPosts()) {
    for (const term of post[field]) {
      map.set(term, (map.get(term) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getAllTags(): TermCount[] {
  return countTerms("tags");
}

export function getAllCategories(): TermCount[] {
  return countTerms("categories");
}

export function getPostsByTag(tag: string): Post[] {
  return getPublishedPosts().filter((p) => p.tags.includes(tag));
}

export function getPostsByCategory(category: string): Post[] {
  return getPublishedPosts().filter((p) => p.categories.includes(category));
}

/** 关于页面（content/about/index.md） */
export function getAboutPage(): {
  title: string;
  subtitle: string;
  body: string;
} {
  const { data, content } = parseFile(path.join(CONTENT_DIR, "about", "index.md"));
  return {
    title: asString(data.title) || "关于",
    subtitle: asString(data.subtitle),
    body: content,
  };
}

/** YYYY-MM-DD */
export function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

/** 安全解码 URL 参数（Next 的 params 可能是百分号编码形式） */
export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
