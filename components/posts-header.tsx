import Link from "next/link";
import { Chip, Typography } from "@heroui/react";
import { getAllCategories, getPublishedPosts } from "@/lib/posts";

/** 文章列表页头部：标题 + 总数 + 分类快捷入口 */
export function PostsHeader() {
  const total = getPublishedPosts().length;
  const categories = getAllCategories();

  return (
    <>
      <header className="flex flex-col gap-2">
        <Typography.Heading level={1}>文章</Typography.Heading>
        <Typography.Paragraph color="muted">
          共 {total} 篇文章，按发布时间倒序排列。
        </Typography.Paragraph>
      </header>

      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">分类：</span>
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/categories/${encodeURIComponent(category.name)}/`}
            >
              <Chip size="sm" variant="tertiary">
                <Chip.Label>
                  {category.name} · {category.count}
                </Chip.Label>
              </Chip>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
