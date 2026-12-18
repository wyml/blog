"use client";

import { useRouter } from "next/navigation";
import { Pagination } from "@heroui/react";

interface PaginationNavProps {
  current: number;
  totalPages: number;
  /** 列表路由前缀，例如 "/posts"（第 1 页为 /posts/，第 n 页为 /posts/page/n/） */
  basePath: string;
}

export function PaginationNav({ current, totalPages, basePath }: PaginationNavProps) {
  const router = useRouter();

  if (totalPages <= 1) return null;

  const href = (page: number) =>
    page === 1 ? `${basePath}/` : `${basePath}/page/${page}/`;

  const go = (page: number) => router.push(href(page));

  return (
    <Pagination className="mt-6">
      <Pagination.Content>
        {current > 1 && (
          <Pagination.Item>
            <Pagination.Previous onPress={() => go(current - 1)}>
              上一页
            </Pagination.Previous>
          </Pagination.Item>
        )}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <Pagination.Item key={page}>
            <Pagination.Link
              isActive={page === current}
              onPress={() => go(page)}
            >
              {page}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        {current < totalPages && (
          <Pagination.Item>
            <Pagination.Next onPress={() => go(current + 1)}>
              下一页
            </Pagination.Next>
          </Pagination.Item>
        )}
      </Pagination.Content>
    </Pagination>
  );
}
