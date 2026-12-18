import type { MetadataRoute } from "next";
import {
  getAllCategories,
  getAllTags,
  getPostsPage,
  getPublishedPosts,
} from "@/lib/posts";
import { POSTS_PER_PAGE, site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPublishedPosts();
  const { totalPages } = getPostsPage(1, POSTS_PER_PAGE);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/posts/`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/tags/`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${site.url}/categories/`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${site.url}/about/`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const pagePages: MetadataRoute.Sitemap = Array.from(
    { length: Math.max(0, totalPages - 1) },
    (_, i) => ({
      url: `${site.url}/posts/page/${i + 2}/`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }),
  );

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/posts/${encodeURIComponent(post.slug)}/`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const tagPages: MetadataRoute.Sitemap = getAllTags().map((tag) => ({
    url: `${site.url}/tags/${encodeURIComponent(tag.name)}/`,
    changeFrequency: "weekly" as const,
    priority: 0.4,
  }));

  const categoryPages: MetadataRoute.Sitemap = getAllCategories().map(
    (category) => ({
      url: `${site.url}/categories/${encodeURIComponent(category.name)}/`,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    }),
  );

  return [
    ...staticPages,
    ...pagePages,
    ...postPages,
    ...tagPages,
    ...categoryPages,
  ];
}
