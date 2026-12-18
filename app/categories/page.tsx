import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, FolderIcon } from "@heroicons/react/24/outline";
import { Card, Typography } from "@heroui/react";
import { getAllCategories } from "@/lib/posts";

export const metadata: Metadata = {
  title: "分类",
  description: "按分类浏览文章",
};

export default function CategoriesPage() {
  const categories = getAllCategories();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Typography.Heading level={1}>分类</Typography.Heading>
        <Typography.Paragraph color="muted">
          共 {categories.length} 个分类，点击查看对应文章。
        </Typography.Paragraph>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/categories/${encodeURIComponent(category.name)}/`}
            className="group block"
          >
            <Card className="h-full transition-colors group-hover:bg-surface-hover">
              <Card.Content className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent/10 text-accent">
                    <FolderIcon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <Card.Title className="text-base">
                      {category.name}
                    </Card.Title>
                    <Card.Description className="text-xs">
                      {category.count} 篇文章
                    </Card.Description>
                  </div>
                </div>
                <ArrowRightIcon
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Card.Content>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
