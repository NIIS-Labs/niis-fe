"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  FileText,
  FolderOpen,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import clientApi from "@/lib/clientApi";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { usePageLoader } from "@/components/providers/LoadingProvider";
import { PostCard } from "@/components/blog/PostCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type {
  ApiResponse,
  Category,
  CreateCategoryPayload,
  PaginatedResponse,
  PostSummary,
  UpdateCategoryPayload,
} from "@/types";

const POSTS_LIMIT = 8;

function buildPageRange(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) pages.push(p);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function CategoryView() {
  const { isAdmin } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoadingCats, setIsLoadingCats] = useState(true);
  const [catsError, setCatsError] = useState<string | null>(null);

  const [postsData, setPostsData] =
    useState<PaginatedResponse<PostSummary> | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [postsError, setPostsError] = useState<string | null>(null);

  // Create / Edit Dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catDescription, setCatDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete Dialog state
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  usePageLoader(
    "category-view",
    isLoadingCats || isLoadingPosts,
    isEn ? "Loading categories..." : "Đang tải danh mục..."
  );

  const fetchCategories = useCallback(async () => {
    setIsLoadingCats(true);
    setCatsError(null);
    try {
      const res = (await clientApi.get(
        "/categories"
      )) as unknown as ApiResponse<Category[]>;

      if (!res.success) {
        setCatsError(
          res.error?.message ||
            (isEn ? "Could not load categories." : "Không thể tải danh mục.")
        );
        return;
      }

      setCategories(res.data);
      if (res.data.length > 0) {
        setIsLoadingPosts(true);
      }
      setSelectedId((prev) => {
        if (prev && res.data.some((c) => c.id === prev)) return prev;
        return res.data[0]?.id ?? null;
      });
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
        message?: string;
      };
      setCatsError(
        axiosErr.response?.data?.error?.message ||
          axiosErr.message ||
          (isEn
            ? "Could not connect to server."
            : "Không thể kết nối đến máy chủ.")
      );
    } finally {
      setIsLoadingCats(false);
    }
  }, [isEn]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const fetchCategoryPosts = useCallback(async () => {
    if (!selectedId) {
      setPostsData(null);
      return;
    }

    setIsLoadingPosts(true);
    setPostsError(null);
    try {
      const res = (await clientApi.get(`/categories/${selectedId}/posts`, {
        params: { page, limit: POSTS_LIMIT },
      })) as unknown as ApiResponse<PaginatedResponse<PostSummary>>;

      if (!res.success) {
        setPostsError(
          res.error?.message ||
            (isEn
              ? "Could not load posts in this category."
              : "Không thể tải bài viết trong danh mục này.")
        );
        return;
      }

      setPostsData(res.data);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
        message?: string;
      };
      setPostsError(
        axiosErr.response?.data?.error?.message ||
          axiosErr.message ||
          (isEn
            ? "Could not connect to server."
            : "Không thể kết nối đến máy chủ.")
      );
    } finally {
      setIsLoadingPosts(false);
    }
  }, [selectedId, page, isEn]);

  useEffect(() => {
    fetchCategoryPosts();
  }, [fetchCategoryPosts]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? null,
    [categories, selectedId]
  );

  const filteredPosts = useMemo(() => {
    const items = postsData?.items ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q)
    );
  }, [postsData, searchQuery]);

  const openCreateDialog = () => {
    setEditingCategory(null);
    setCatName("");
    setCatDescription("");
    setFormError("");
    setFormOpen(true);
  };

  const openEditDialog = (cat: Category) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatDescription(cat.description || "");
    setFormError("");
    setFormOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = catName.trim();
    const trimmedDesc = catDescription.trim();

    if (!trimmedName || trimmedName.length > 255) {
      setFormError(
        isEn
          ? "Category name must be between 1 and 255 characters."
          : "Tên danh mục phải từ 1 đến 255 ký tự."
      );
      return;
    }

    setIsSaving(true);
    try {
      if (editingCategory) {
        const payload: UpdateCategoryPayload = {
          name: trimmedName,
          description: trimmedDesc || null,
        };
        const res = (await clientApi.patch(
          `/categories/${editingCategory.id}`,
          payload
        )) as unknown as ApiResponse<Category>;

        if (!res.success) {
          setFormError(
            res.error?.message ||
              (isEn
                ? "Could not update category."
                : "Không thể cập nhật danh mục.")
          );
          return;
        }

        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? res.data : c))
        );
      } else {
        const payload: CreateCategoryPayload = {
          name: trimmedName,
          description: trimmedDesc || null,
        };
        const res = (await clientApi.post(
          "/categories",
          payload
        )) as unknown as ApiResponse<Category>;

        if (!res.success) {
          setFormError(
            res.error?.message ||
              (isEn ? "Could not create category." : "Không thể tạo danh mục.")
          );
          return;
        }

        setCategories((prev) => [...prev, res.data]);
        setSelectedId(res.data.id);
        setPage(1);
      }

      setFormOpen(false);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: {
          status?: number;
          data?: { error?: { message?: string } };
        };
        message?: string;
      };
      const status = axiosErr.response?.status;
      if (status === 409) {
        setFormError(
          isEn
            ? "A category with this name/slug already exists."
            : "Tên danh mục/slug này đã tồn tại."
        );
      } else if (status === 403) {
        setFormError(
          isEn
            ? "Only administrators can manage categories."
            : "Chỉ quản trị viên (admin) mới có quyền quản lý danh mục."
        );
      } else {
        setFormError(
          axiosErr.response?.data?.error?.message ||
            axiosErr.message ||
            (isEn ? "Could not save category." : "Không thể lưu danh mục.")
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      await clientApi.delete(`/categories/${deletingCategory.id}`);
      const remaining = categories.filter((c) => c.id !== deletingCategory.id);
      setCategories(remaining);
      if (selectedId === deletingCategory.id) {
        setSelectedId(remaining[0]?.id ?? null);
        setPage(1);
      }
      setDeletingCategory(null);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
        message?: string;
      };
      setCatsError(
        axiosErr.response?.data?.error?.message ||
          axiosErr.message ||
          (isEn ? "Could not delete category." : "Không thể xóa danh mục.")
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSelectCategory = (id: string) => {
    setSelectedId(id);
    setPage(1);
    setSearchQuery("");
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

  return (
    <div className="space-y-8">
      {/* Header Row with Admin Action */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t.category.title}
            </h1>
            {isAdmin && (
              <Badge variant="secondary" className="gap-1 rounded-full text-xs">
                <Shield className="size-3" />
                Admin
              </Badge>
            )}
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {locale === "en"
              ? isAdmin
                ? "Explore articles by topic. You can create, edit, and delete categories."
                : "Explore articles by topic. Pick a category below to browse related posts."
              : isAdmin
                ? "Khám phá bài viết theo từng chủ đề. Bạn có quyền thêm, sửa và xóa danh mục."
                : "Khám phá bài viết theo từng chủ đề. Chọn một danh mục bên dưới để xem các bài viết liên quan."}
          </p>
        </div>

        {isAdmin && (
          <Button
            type="button"
            size="sm"
            onClick={openCreateDialog}
            className="w-fit shrink-0 rounded-full px-4"
          >
            <Plus className="size-4" />
            {locale === "en" ? "New category" : "Thêm danh mục"}
          </Button>
        )}
      </section>

      {catsError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{catsError}</span>
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={fetchCategories}
            className="rounded-full text-destructive"
          >
            <RefreshCw className="size-3" />
            {isEn ? "Retry" : "Thử lại"}
          </Button>
        </div>
      )}

      {isLoadingCats ? (
        <div className="min-h-[380px]" aria-hidden="true" />
      ) : categories.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <FolderOpen className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">
              {isEn ? "No categories yet" : "Chưa có danh mục nào"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAdmin
                ? isEn
                  ? "Create the first category to organize articles."
                  : "Tạo danh mục đầu tiên để phân loại bài viết."
                : isEn
                  ? "Categories will be added by the administrator soon."
                  : "Danh mục sẽ sớm được quản trị viên cập nhật."}
            </p>
          </div>
          {isAdmin && (
            <Button
              size="sm"
              onClick={openCreateDialog}
              className="mt-1 rounded-full px-4"
            >
              <Plus className="size-4" />
              {isEn ? "Create first category" : "Tạo danh mục đầu tiên"}
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Categories Sidebar */}
          <aside className="md:col-span-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {isEn ? "Topics" : "Chủ đề"} ({categories.length})
              </h2>
            </div>

            <ScrollArea className="max-h-[480px] pr-2">
              <div className="flex flex-col gap-1.5">
                {categories.map((cat) => {
                  const active = cat.id === selectedId;
                  return (
                    <div
                      key={cat.id}
                      className={cn(
                        "group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all duration-200",
                        active
                          ? "border-border bg-accent/80 shadow-2xs"
                          : "border-transparent bg-card/50 hover:border-border/60 hover:bg-accent/40"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        <Tag
                          className={cn(
                            "size-3.5 shrink-0",
                            active
                              ? "text-foreground"
                              : "text-muted-foreground group-hover:text-foreground"
                          )}
                        />
                        <span
                          className={cn(
                            "truncate text-sm",
                            active
                              ? "font-semibold text-foreground"
                              : "font-medium text-muted-foreground group-hover:text-foreground"
                          )}
                        >
                          {cat.name}
                        </span>
                      </button>

                      {isAdmin && (
                        <div className="flex shrink-0 items-center gap-0.5 opacity-70 transition-opacity group-hover:opacity-100">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => openEditDialog(cat)}
                            title={isEn ? "Edit category" : "Sửa danh mục"}
                            className="rounded-full text-muted-foreground hover:text-foreground"
                          >
                            <Pencil className="size-3" />
                            <span className="sr-only">
                              {isEn ? "Edit" : "Sửa"}
                            </span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setDeletingCategory(cat)}
                            title={isEn ? "Delete category" : "Xóa danh mục"}
                            className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3" />
                            <span className="sr-only">
                              {isEn ? "Delete" : "Xóa"}
                            </span>
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </aside>

          {/* Selected Category Details & Posts */}
          <section className="space-y-6 md:col-span-8 lg:col-span-9">
            {selectedCategory && (
              <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold tracking-tight">
                      {selectedCategory.name}
                    </h2>
                    <span className="font-mono text-xs text-muted-foreground/80">
                      /{selectedCategory.slug}
                    </span>
                  </div>
                  {selectedCategory.description && (
                    <p className="text-sm text-muted-foreground">
                      {selectedCategory.description}
                    </p>
                  )}
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isEn ? "Search in category..." : "Tìm trong danh mục..."
                    }
                    className="h-8 rounded-full bg-background/80 pl-8 pr-7 text-xs"
                  />
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setSearchQuery("")}
                      className="absolute top-1/2 right-1 -translate-y-1/2 rounded-full"
                    >
                      <X className="size-3" />
                    </Button>
                  )}
                </div>
              </div>
            )}

            {isLoadingPosts ? (
              <div className="min-h-[320px]" aria-hidden="true" />
            ) : postsError ? (
              <Card className="flex flex-col items-center justify-center gap-3 border-destructive/30 bg-destructive/5 p-8 text-center">
                <AlertCircle className="size-5 text-destructive" />
                <p className="text-sm text-destructive">{postsError}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchCategoryPosts}
                  className="rounded-full"
                >
                  <RefreshCw className="size-3.5" />
                  {isEn ? "Retry" : "Thử lại"}
                </Button>
              </Card>
            ) : filteredPosts.length === 0 ? (
              <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-12 text-center">
                <FileText className="size-6 text-muted-foreground/50" />
                <p className="text-sm font-medium text-foreground">
                  {isEn
                    ? "No posts in this category yet"
                    : "Chưa có bài viết nào trong danh mục này"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {searchQuery
                    ? isEn
                      ? "Try searching with a different keyword."
                      : "Thử tìm với từ khóa khác."
                    : isEn
                      ? "Published posts in this category will appear here."
                      : "Các bài viết đã xuất bản thuộc danh mục này sẽ hiện ở đây."}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    layout="grid"
                    categoryName={selectedCategory?.name}
                  />
                ))}
              </div>
            )}

            {!isLoadingPosts && totalPages > 1 && (
              <div className="pt-2">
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
          </section>
        </div>
      )}

      {/* Create / Edit Category Dialog (Admin) */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? isEn
                  ? "Edit category"
                  : "Chỉnh sửa danh mục"
                : isEn
                  ? "New category"
                  : "Thêm danh mục mới"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? isEn
                  ? "Update the name or description for this category."
                  : "Cập nhật tên hoặc mô tả cho danh mục này."
                : isEn
                  ? "The slug will be generated automatically from the category name."
                  : "Slug sẽ được tự động tạo từ tên danh mục."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(formError)}>
                <FieldLabel htmlFor="cat-name">
                  {isEn ? "Category name" : "Tên danh mục"}{" "}
                  <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="cat-name"
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder={
                    isEn ? "e.g. Rust Programming" : "Ví dụ: Lập trình Rust"
                  }
                  maxLength={255}
                  disabled={isSaving}
                  required
                />
                {formError && <FieldError>{formError}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="cat-desc">
                  {isEn ? "Description" : "Mô tả"}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({isEn ? "optional" : "tùy chọn"})
                  </span>
                </FieldLabel>
                <textarea
                  id="cat-desc"
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder={
                    isEn
                      ? "Short description about this topic..."
                      : "Mô tả ngắn về chủ đề này..."
                  }
                  rows={3}
                  disabled={isSaving}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={isSaving}
                className="rounded-full"
              >
                {isEn ? "Cancel" : "Hủy"}
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    {isEn ? "Saving..." : "Đang lưu..."}
                  </>
                ) : editingCategory ? (
                  isEn ? (
                    "Save changes"
                  ) : (
                    "Lưu thay đổi"
                  )
                ) : isEn ? (
                  "Create category"
                ) : (
                  "Tạo danh mục"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Category Dialog (Admin) */}
      <Dialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => {
          if (!open) setDeletingCategory(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEn ? "Delete category?" : "Xóa danh mục?"}
            </DialogTitle>
            <DialogDescription>
              {isEn ? (
                <>
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-foreground">
                    &ldquo;{deletingCategory?.name}&rdquo;
                  </span>
                  ? Posts in this category will remain intact (only unlinked).
                </>
              ) : (
                <>
                  Bạn có chắc muốn xóa danh mục{" "}
                  <span className="font-medium text-foreground">
                    &ldquo;{deletingCategory?.name}&rdquo;
                  </span>
                  ? Các bài viết thuộc danh mục này vẫn được giữ lại (chỉ bỏ gắn
                  danh mục).
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingCategory(null)}
              disabled={isDeleting}
              className="rounded-full"
            >
              {isEn ? "Cancel" : "Hủy"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmDelete()}
              disabled={isDeleting}
              className="rounded-full"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {isEn ? "Deleting..." : "Đang xóa..."}
                </>
              ) : isEn ? (
                "Delete category"
              ) : (
                "Xóa danh mục"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
