"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertCircle,
  FileText,
  GalleryHorizontalEnd,
  LayoutGrid,
  RefreshCw,
  Rows3,
  Search,
  X,
} from "lucide-react";

import clientApi from "@/lib/clientApi";
import { PostCard, type PostLayoutMode } from "@/components/blog/PostCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import type {
  ApiResponse,
  Category,
  PaginatedResponse,
  PostSummary,
} from "@/types";

const LAYOUT_STORAGE_KEY = "niis_blog_layout";
const LAYOUT_CHANGE_EVENT = "niis-blog-layout-change";
const PAGE_LIMIT = 12;

function isValidLayout(value: string | null): value is PostLayoutMode {
  return value === "grid" || value === "list" || value === "horizontal";
}

function subscribeLayout(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LAYOUT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LAYOUT_CHANGE_EVENT, callback);
  };
}

function getLayoutSnapshot(): PostLayoutMode {
  try {
    const stored = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    return isValidLayout(stored) ? stored : "grid";
  } catch {
    return "grid";
  }
}

function getServerLayoutSnapshot(): PostLayoutMode {
  return "grid";
}

function setStoredLayout(next: PostLayoutMode) {
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in private mode
  }
  window.dispatchEvent(new Event(LAYOUT_CHANGE_EVENT));
}

const LAYOUT_OPTIONS: Array<{
  mode: PostLayoutMode;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { mode: "grid", label: "Lưới", icon: LayoutGrid },
  { mode: "list", label: "Dọc", icon: Rows3 },
  { mode: "horizontal", label: "Ngang", icon: GalleryHorizontalEnd },
];

function buildPageRange(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

function PostSkeletons({ layout }: { layout: PostLayoutMode }) {
  if (layout === "list") {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card
            key={idx}
            className="overflow-hidden border-border/60 py-0"
          >
            <div className="flex flex-col sm:flex-row">
              <div className="aspect-[16/9] w-full animate-pulse bg-muted sm:aspect-auto sm:h-40 sm:w-56" />
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-2.5">
                  <div className="h-4 w-28 animate-pulse rounded-full bg-muted" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                </div>
                <div className="flex justify-between pt-3">
                  <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-3.5 w-20 animate-pulse rounded bg-muted" />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (layout === "horizontal") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Card key={idx} className="overflow-hidden border-border/60 py-0">
            <div className="aspect-[16/10] w-full animate-pulse bg-muted" />
            <div className="space-y-3 p-4">
              <div className="flex justify-between">
                <div className="h-4 w-20 animate-pulse rounded-full bg-muted" />
                <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden border-border/60 py-0">
          <div className="aspect-[16/9] w-full animate-pulse bg-muted" />
          <div className="space-y-3 p-4">
            <div className="flex justify-between">
              <div className="h-4 w-16 animate-pulse rounded-full bg-muted" />
              <div className="h-3.5 w-14 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function PostListView() {
  const layout = useSyncExternalStore(
    subscribeLayout,
    getLayoutSnapshot,
    getServerLayoutSnapshot
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [postsData, setPostsData] =
    useState<PaginatedResponse<PostSummary> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const res = (await clientApi.get(
          "/categories"
        )) as unknown as ApiResponse<Category[]>;
        if (active && res.success) {
          setCategories(res.data);
        }
      } catch {
        // Categories are optional for displaying posts
      }
    }
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const endpoint = selectedCategoryId
        ? `/categories/${selectedCategoryId}/posts`
        : "/posts";

      const res = (await clientApi.get(endpoint, {
        params: { page, limit: PAGE_LIMIT },
      })) as unknown as ApiResponse<PaginatedResponse<PostSummary>>;

      if (!res.success) {
        setError(res.error?.message || "Không thể tải danh sách bài viết.");
        return;
      }

      setPostsData(res.data);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
        message?: string;
      };
      setError(
        axiosErr.response?.data?.error?.message ||
          axiosErr.message ||
          "Không thể kết nối đến máy chủ."
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategoryId, page]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  const filteredPosts = useMemo(() => {
    const items = postsData?.items ?? [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) return items;
    return items.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        post.author_name.toLowerCase().includes(query)
    );
  }, [postsData, searchQuery]);

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!postsData) return;
    if (nextPage < 1 || nextPage > postsData.total_pages || nextPage === page) {
      return;
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalPages = postsData?.total_pages ?? 0;
  const totalPosts = postsData?.total ?? 0;

  return (
    <div className="space-y-8">
      {/* Toolbar: Search + Layout Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề, tác giả..."
            className="h-9 rounded-full bg-muted/40 pl-9 pr-8 text-sm"
            aria-label="Tìm kiếm bài viết"
          />
          {searchQuery && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Xóa từ khóa"
            >
              <X className="size-3.5" />
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {!isLoading && postsData && (
            <span className="text-xs text-muted-foreground">
              {filteredPosts.length} / {totalPosts} bài viết
            </span>
          )}

          {/* Segmented Layout Switcher */}
          <div
            role="group"
            aria-label="Chọn kiểu hiển thị bài viết"
            className="inline-flex items-center gap-0.5 rounded-full border border-border/70 bg-muted/50 p-1"
          >
            {LAYOUT_OPTIONS.map(({ mode, label, icon: Icon }) => {
              const active = layout === mode;
              return (
                <Button
                  key={mode}
                  type="button"
                  variant={active ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setStoredLayout(mode)}
                  aria-pressed={active}
                  title={`Hiển thị kiểu ${label.toLowerCase()}`}
                  className={cn(
                    "h-7 rounded-full px-2.5 text-xs transition-all duration-200",
                    active
                      ? "shadow-xs"
                      : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" />
                  <span className="hidden xs:inline sm:inline">{label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Button
            type="button"
            variant={selectedCategoryId === null ? "default" : "outline"}
            size="sm"
            onClick={() => handleSelectCategory(null)}
            className="h-7 shrink-0 rounded-full px-3 text-xs"
          >
            Tất cả
          </Button>
          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <Button
                key={cat.id}
                type="button"
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectCategory(cat.id)}
                className="h-7 shrink-0 rounded-full px-3 text-xs"
              >
                {cat.name}
              </Button>
            );
          })}
        </div>
      )}

      {/* Content Area */}
      {isLoading ? (
        <PostSkeletons layout={layout} />
      ) : error ? (
        <Card className="flex flex-col items-center justify-center gap-4 border-destructive/30 bg-destructive/5 p-10 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Không thể tải danh sách bài viết
            </p>
            <p className="text-xs text-muted-foreground">{error}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchPosts}
            className="rounded-full"
          >
            <RefreshCw className="size-3.5" />
            Thử lại
          </Button>
        </Card>
      ) : filteredPosts.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <FileText className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Không tìm thấy bài viết nào
            </p>
            <p className="text-xs text-muted-foreground">
              {searchQuery || selectedCategoryId
                ? "Thử xóa bộ lọc hoặc tìm với từ khóa khác."
                : "Chưa có bài viết nào được xuất bản."}
            </p>
          </div>
          {(searchQuery || selectedCategoryId) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                handleSelectCategory(null);
              }}
              className="mt-1 rounded-full"
            >
              Đặt lại bộ lọc
            </Button>
          )}
        </Card>
      ) : layout === "horizontal" ? (
        <Carousel
          opts={{ align: "start", dragFree: true }}
          className="w-full space-y-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Kéo hoặc bấm mũi tên để cuộn ngang qua các bài viết
            </p>
            <div className="flex items-center gap-1.5">
              <CarouselPrevious className="static translate-y-0" />
              <CarouselNext className="static translate-y-0" />
            </div>
          </div>

          <CarouselContent className="-ml-4 py-1">
            {filteredPosts.map((post) => (
              <CarouselItem
                key={post.id}
                className="basis-[84%] pl-4 sm:basis-1/2 lg:basis-1/3"
              >
                <PostCard
                  post={post}
                  layout="horizontal"
                  categoryName={
                    post.category_id
                      ? categoryMap.get(post.category_id)
                      : undefined
                  }
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      ) : layout === "list" ? (
        <div className="flex flex-col gap-4">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              layout="list"
              categoryName={
                post.category_id ? categoryMap.get(post.category_id) : undefined
              }
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              layout="grid"
              categoryName={
                post.category_id ? categoryMap.get(post.category_id) : undefined
              }
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && totalPages > 1 && (
        <div className="pt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageChange(page - 1);
                  }}
                  aria-disabled={page <= 1}
                  className={cn(
                    "rounded-full",
                    page <= 1 && "pointer-events-none opacity-40"
                  )}
                />
              </PaginationItem>

              {buildPageRange(page, totalPages).map((item, idx) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      href="#"
                      isActive={item === page}
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(item);
                      }}
                      className="rounded-full"
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageChange(page + 1);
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
        </div>
      )}
    </div>
  );
}
