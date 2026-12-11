import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  CalendarDays,
  FileText,
  Heart,
  Pencil,
  Shield,
} from "lucide-react";

import { PostCard } from "@/components/blog/PostCard";
import { Header } from "@/components/shared/Header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth-actions";
import {
  getCategories,
  getPublicUserProfile,
  getUserPosts,
} from "@/lib/serverApi";
import type { Category, PublicUserProfile } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string }>;
}

function getInitials(displayName: string | null, username: string): string {
  const source = (displayName || username).trim();
  if (!source) return "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatMonthYear(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN", {
    month: "2-digit",
    year: "numeric",
  });
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;
  const decodedUsername = decodeURIComponent(username);
  try {
    const profile = await getPublicUserProfile(decodedUsername);
    const name = profile.display_name || profile.username;
    return {
      title: `${name} (@${profile.username}) | niis`,
      description:
        profile.bio || `Các bài viết đã xuất bản bởi ${name} trên niis.`,
    };
  } catch {
    return { title: "Hồ sơ tác giả | niis" };
  }
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: PageProps) {
  const { username } = await params;
  const { page: pageParam } = await searchParams;
  const decodedUsername = decodeURIComponent(username);
  const currentPage = Math.max(1, Number(pageParam) || 1);

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  let profile: PublicUserProfile;
  try {
    profile = await getPublicUserProfile(decodedUsername);
  } catch {
    return notFound();
  }

  const [currentUser, postsData, categories] = await Promise.all([
    getCurrentUser(),
    getUserPosts(decodedUsername, currentPage, 12, token).catch(() => ({
      items: [],
      total: 0,
      page: currentPage,
      limit: 12,
      total_pages: 0,
    })),
    getCategories().catch(() => [] as Category[]),
  ]);

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat.name);
  }

  const isOwnProfile = currentUser?.id === profile.id;
  const isAdmin = profile.role === "admin";
  const joinedDate = formatMonthYear(profile.created_at);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 pt-24 pb-20 sm:px-6">
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="group rounded-full px-3 text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/blog">
              <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Quay lại danh sách bài viết
            </Link>
          </Button>
        </div>

        {/* Author Header Card */}
        <Card className="overflow-hidden border-border/70 bg-card/85 py-0">
          <div
            className="h-32 w-full border-b border-border/60 bg-gradient-to-br from-muted via-muted/60 to-background sm:h-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="px-6 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <Avatar className="size-24 border-4 border-card bg-muted shadow-md sm:size-28">
                  {profile.avatar_url && (
                    <AvatarImage
                      src={profile.avatar_url}
                      alt={profile.display_name || profile.username}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="text-2xl font-bold">
                    {getInitials(profile.display_name, profile.username)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
                      {profile.display_name || profile.username}
                    </h1>
                    <Badge
                      variant={isAdmin ? "default" : "secondary"}
                      className="rounded-full px-2 py-0 text-[10px] uppercase"
                    >
                      {isAdmin && <Shield className="mr-0.5 size-2.5" />}
                      {profile.role}
                    </Badge>
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-0.5">
                      <AtSign className="size-3" />
                      {profile.username}
                    </span>
                    {joinedDate && (
                      <span className="inline-flex items-center gap-1">
                        · <CalendarDays className="size-3" />
                        Tham gia {joinedDate}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {isOwnProfile && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full px-4"
                  asChild
                >
                  <Link href="/profile">
                    <Pencil className="size-3.5" />
                    Chỉnh sửa hồ sơ
                  </Link>
                </Button>
              )}
            </div>

            {profile.bio && (
              <p className="mt-4 max-w-2xl whitespace-pre-wrap text-xs leading-relaxed text-foreground/85 sm:text-sm">
                {profile.bio}
              </p>
            )}

            {/* Public Stats */}
            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5" />
                <strong className="font-semibold text-foreground">
                  {profile.post_count}
                </strong>{" "}
                bài viết
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-3.5 text-rose-500" />
                <strong className="font-semibold text-foreground">
                  {profile.total_likes}
                </strong>{" "}
                lượt tim
              </span>
            </div>
          </div>
        </Card>

        {/* Published Posts */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight sm:text-xl">
              Bài viết đã xuất bản
            </h2>
            <span className="text-xs text-muted-foreground">
              {postsData.total} bài viết
            </span>
          </div>

          {postsData.items.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-12 text-center">
              <FileText className="size-6 text-muted-foreground/40" />
              <p className="text-sm font-medium text-foreground">
                Chưa có bài viết nào được xuất bản
              </p>
              <p className="text-xs text-muted-foreground">
                Tác giả này chưa đăng bài viết công khai nào.
              </p>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {postsData.items.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    layout="grid"
                    categoryName={
                      post.category_id
                        ? categoryMap.get(post.category_id)
                        : undefined
                    }
                  />
                ))}
              </div>

              {postsData.total_pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  {currentPage > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      asChild
                    >
                      <Link
                        href={`/u/${encodeURIComponent(profile.username)}?page=${currentPage - 1}`}
                      >
                        Trang trước
                      </Link>
                    </Button>
                  )}
                  <span className="px-3 text-xs text-muted-foreground">
                    Trang {currentPage} / {postsData.total_pages}
                  </span>
                  {currentPage < postsData.total_pages && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      asChild
                    >
                      <Link
                        href={`/u/${encodeURIComponent(profile.username)}?page=${currentPage + 1}`}
                      >
                        Trang sau
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
