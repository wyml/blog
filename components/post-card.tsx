import Link from "next/link";
import {
  CalendarDaysIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { Card, Chip } from "@heroui/react";
import { type PostMeta, formatDate } from "@/lib/posts";

export function PostCard({ post }: { post: PostMeta }) {
  const visibleTags = post.tags.slice(0, 4);
  const restTags = post.tags.length - visibleTags.length;

  return (
    <Card className="transition-colors hover:bg-surface-hover">
      <Card.Header className="gap-2">
        <Card.Title>
          <Link href={`/posts/${post.slug}/`} className="hover:text-accent">
            {post.title}
          </Link>
        </Card.Title>
        <Card.Description className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </span>
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="size-3.5" aria-hidden="true" />
            约 {post.readingMinutes} 分钟
          </span>
          {post.draft && (
            <Chip size="sm" color="warning" variant="soft">
              <Chip.Label>草稿</Chip.Label>
            </Chip>
          )}
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">
          {post.summary}
        </p>
      </Card.Content>
      {(post.categories.length > 0 || post.tags.length > 0) && (
        <Card.Footer>
          <div className="flex flex-wrap items-center gap-2">
            {post.categories.map((category) => (
              <Link
                key={category}
                href={`/categories/${encodeURIComponent(category)}/`}
              >
                <Chip size="sm" color="accent">
                  <Chip.Label>{category}</Chip.Label>
                </Chip>
              </Link>
            ))}
            {visibleTags.map((tag) => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag)}/`}>
                <Chip size="sm" variant="tertiary">
                  <Chip.Label>{tag}</Chip.Label>
                </Chip>
              </Link>
            ))}
            {restTags > 0 && (
              <span className="text-xs text-muted">+{restTags}</span>
            )}
          </div>
        </Card.Footer>
      )}
    </Card>
  );
}
