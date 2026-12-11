"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Bookmark, RefreshCw } from "lucide-react";

import { PostCard } from "@/components/blog/PostCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { usePageLoader } from "@/components/providers/LoadingProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import clientApi from "@/lib/clientApi";
import { cn } from "@/lib/utils";
import type { ApiResponse, PaginatedResponse, PostSummary } from "@/types";

const PAGE_LIMIT = 12;

export function SavedPostsView() {
  const { locale, t } = useLanguage();
  const isEn = locale === "en";
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<PostSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageLoader(
    "saved-posts",
    loading,
    isEn ? "Loading saved posts..." : "Đang tải bài đã lưu..."
  );

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await clientApi.get("/posts/saved", {
        params: { page, limit: PAGE_LIMIT },
      })) as unknown as ApiResponse<PaginatedResponse<PostSummary>>;

      if (res.success) {
        setData(res.data);
      } else {
        setError(
          res.error?.message ||
            (isEn
              ? "Unable to load saved posts."
              : "Không thể tải danh sách bài đã lưu.")
        );
      }
    } catch {
      setError(
        isEn
          ? "Unable to connect to the server."
          : "Không thể kết nối đến máy chủ."
      );
    } finally {
      setLoading(false);
    }
  }, [page, isEn]);

  useEffect(() => {
    void fetchSaved();
  }, [fetchSaved]);

  if (loading) {
    return <div className="min-h-[360px]" aria-hidden="true" />;
  }

  if (error) {
    return (
      <Card className="flex flex-col items-center justify-center gap-4 border-destructive/30 bg-destructive/5 p-10 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-5" />
        </div>
        <p className="text-xs text-muted-foreground">{error}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchSaved()}
          className="rounded-full"
        >
          <RefreshCw className="size-3.5" />
          {t.blog.retry}
        </Button>
      </Card>
    );
  }

  const items = data?.items ?? [];
  const totalPages = data?.total_pages ?? 0;

  if (items.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-12 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Bookmark className="size-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            {t.saved.emptyTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {t.saved.emptyDesc}
          </p>
        </div>
        <Button size="sm" variant="outline" className="mt-1 rounded-full" asChild>
          <Link href="/blog">{t.saved.explore}</Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((post) => (
          <PostCard key={post.id} post={post} layout="grid" />
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) setPage(page - 1);
                }}
                aria-disabled={page <= 1}
                className={cn(
                  "rounded-full",
                  page <= 1 && "pointer-events-none opacity-40"
                )}
              />
            </PaginationItem>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  href="#"
                  isActive={p === page}
                  onClick={(e) => {
                    e.preventDefault();
                    setPage(p);
                  }}
                  className="rounded-full"
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < totalPages) setPage(page + 1);
                }}
                aria-disabled={page >= totalPages}
                className={cn(
                  "rounded-full",
                  page >= totalPages && "pointer-events-none opacity-40"
                )}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
