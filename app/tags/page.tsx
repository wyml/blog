import type { Metadata } from "next";
import Link from "next/link";
import { Chip, Typography } from "@heroui/react";
import { getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "标签",
  description: "按标签浏览文章",
};

function tagSize(count: number, top: number): "sm" | "md" | "lg" {
  if (count >= top * 0.35) return "lg";
  if (count >= top * 0.12) return "md";
  return "sm";
}

export default function TagsPage() {
  const tags = getAllTags();
  const top = tags[0]?.count ?? 1;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Typography.Heading level={1}>标签</Typography.Heading>
        <Typography.Paragraph color="muted">
          共 {tags.length} 个标签，按相关文章数量排序。
        </Typography.Paragraph>
      </header>

      <div className="flex flex-wrap items-center gap-2.5">
        {tags.map((tag) => (
          <Link
            key={tag.name}
            href={`/tags/${encodeURIComponent(tag.name)}/`}
          >
            <Chip
              size={tagSize(tag.count, top)}
              color={tag.count >= top * 0.35 ? "accent" : "default"}
              variant="tertiary"
            >
              <Chip.Label className="inline-flex items-center gap-1.5">
                {tag.name}
                <span className="text-[11px] opacity-70">{tag.count}</span>
              </Chip.Label>
            </Chip>
          </Link>
        ))}
      </div>
    </div>
  );
}
