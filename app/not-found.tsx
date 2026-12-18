import Link from "next/link";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { buttonVariants, Typography } from "@heroui/react";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-default text-muted">
        <MagnifyingGlassIcon className="size-8" aria-hidden="true" />
      </div>
      <Typography.Heading level={1}>404</Typography.Heading>
      <div className="flex flex-col gap-1">
        <p className="font-medium">页面未找到</p>
        <Typography.Paragraph color="muted">
          你要找的页面不存在，或者已经被移动。
        </Typography.Paragraph>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: "primary" })}>
          返回首页
        </Link>
        <Link href="/posts/" className={buttonVariants({ variant: "secondary" })}>
          浏览文章
        </Link>
      </div>
    </div>
  );
}
