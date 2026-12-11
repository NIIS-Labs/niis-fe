"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  AtSign,
  Bookmark,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Heart,
  Loader2,
  LogOut,
  PenSquare,
  Save,
  Shield,
  User,
} from "lucide-react";

import { useAuth } from "@/components/providers/AuthProvider";
import { Header } from "@/components/shared/Header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { syncUserCookieAction } from "@/lib/auth-actions";
import clientApi from "@/lib/clientApi";
import { compressImageToBlob } from "@/lib/image-utils";
import type {
  ApiResponse,
  PaginatedResponse,
  PostSummary,
  UserInfo,
} from "@/types";

function getInitials(displayName: string | null, username: string): string {
  const source = (displayName || username).trim();
  if (!source) return "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage() {
  const { user, isAdmin, setUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoggingOut, startLogout] = useTransition();

  const [displayName, setDisplayName] = useState(user?.display_name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    totalLikes: 0,
    savedPosts: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Sync fresh profile from /auth/me + load user stats
  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadProfileAndStats() {
      setLoadingStats(true);
      try {
        const [meRes, myPostsRes, savedRes] = await Promise.all([
          clientApi.get("/auth/me") as unknown as Promise<ApiResponse<UserInfo>>,
          clientApi.get("/posts/me", {
            params: { page: 1, limit: 100 },
          }) as unknown as Promise<ApiResponse<PaginatedResponse<PostSummary>>>,
          clientApi.get("/posts/saved", {
            params: { page: 1, limit: 1 },
          }) as unknown as Promise<ApiResponse<PaginatedResponse<PostSummary>>>,
        ]);

        if (!active) return;

        if (meRes.success) {
          setUser(meRes.data);
          setDisplayName(meRes.data.display_name ?? "");
          setBio(meRes.data.bio ?? "");
          void syncUserCookieAction(meRes.data);
        }

        const myItems = myPostsRes.success ? myPostsRes.data.items : [];
        const totalPosts = myPostsRes.success ? myPostsRes.data.total : 0;
        const publishedPosts = myItems.filter((p) => p.published).length;
        const totalLikes = myItems.reduce(
          (sum, p) => sum + (p.like_count ?? 0),
          0
        );
        const savedPosts = savedRes.success ? savedRes.data.total : 0;

        setStats({ totalPosts, publishedPosts, totalLikes, savedPosts });
      } catch {
        // Keep cached user info if request fails
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    void loadProfileAndStats();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleLogout = () => {
    startLogout(async () => {
      await logout();
    });
  };

  const handleAvatarChange = async (file: File) => {
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const { blob, contentType, extension } = await compressImageToBlob(
        file,
        400,
        0.85
      );
      const formData = new FormData();
      formData.append(
        "file",
        new File([blob], `avatar.${extension}`, { type: contentType })
      );

      const uploadRes = (await clientApi.post(
        "/upload/avatar",
        formData
      )) as unknown as ApiResponse<{ url: string }>;

      if (!uploadRes.success) {
        throw new Error(uploadRes.error?.message || "Không thể tải ảnh đại diện");
      }

      const updateRes = (await clientApi.patch("/auth/me", {
        avatar_url: uploadRes.data.url,
      })) as unknown as ApiResponse<UserInfo>;

      if (!updateRes.success) {
        throw new Error(updateRes.error?.message || "Không thể lưu ảnh đại diện");
      }

      setUser(updateRes.data);
      await syncUserCookieAction(updateRes.data);
      setFeedback({ type: "success", text: "Đã cập nhật ảnh đại diện!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Lỗi khi cập nhật ảnh đại diện",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;

    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = (await clientApi.patch("/auth/me", {
        display_name: displayName.trim(),
        bio: bio.trim(),
      })) as unknown as ApiResponse<UserInfo>;

      if (!res.success) {
        throw new Error(res.error?.message || "Không thể cập nhật hồ sơ");
      }

      setUser(res.data);
      setDisplayName(res.data.display_name ?? "");
      setBio(res.data.bio ?? "");
      await syncUserCookieAction(res.data);
      setFeedback({ type: "success", text: "Đã lưu thông tin hồ sơ!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Không thể cập nhật hồ sơ",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCopyId = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Header />
        <main className="container mx-auto flex max-w-md flex-1 items-center justify-center px-4 py-24">
          <Card className="w-full text-center">
            <CardHeader>
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-muted">
                <User className="size-6 text-muted-foreground" />
              </div>
              <CardTitle>Bạn chưa đăng nhập</CardTitle>
              <CardDescription>
                Đăng nhập để xem hồ sơ cá nhân và quản lý bài viết của bạn.
              </CardDescription>
            </CardHeader>
            <CardFooter className="justify-center gap-2.5">
              <Button className="rounded-full px-5" asChild>
                <Link href="/auth/login">Đăng nhập</Link>
              </Button>
              <Button variant="outline" className="rounded-full px-5" asChild>
                <Link href="/auth/register">Đăng ký</Link>
              </Button>
            </CardFooter>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pt-24 pb-20 sm:px-6">
        {/* Hero Profile Card with Cover Banner & Avatar Upload */}
        <Card className="overflow-hidden border-border/70 bg-card/85 py-0">
          {/* Minimalist Dot-Grid Cover Banner */}
          <div
            className="relative h-32 w-full border-b border-border/60 bg-gradient-to-br from-muted via-muted/60 to-background sm:h-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="px-6 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              {/* Avatar + Upload Button */}
              <div className="flex items-end gap-4">
                <div className="relative">
                  <Avatar className="size-24 border-4 border-card bg-muted shadow-md sm:size-28">
                    {user.avatar_url && (
                      <AvatarImage
                        src={user.avatar_url}
                        alt={user.display_name || user.username}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="text-2xl font-bold">
                      {getInitials(user.display_name, user.username)}
                    </AvatarFallback>
                  </Avatar>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void handleAvatarChange(file);
                    }}
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    title="Đổi ảnh đại diện"
                    aria-label="Đổi ảnh đại diện"
                    className="absolute right-0 bottom-0 size-8 rounded-full border-2 border-card shadow-sm"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Camera className="size-3.5" />
                    )}
                  </Button>
                </div>

                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
                      {user.display_name || user.username}
                    </h1>
                    <Badge
                      variant={isAdmin ? "default" : "secondary"}
                      className="rounded-full px-2 py-0 text-[10px] uppercase"
                    >
                      {isAdmin && <Shield className="mr-0.5 size-2.5" />}
                      {user.role}
                    </Badge>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <AtSign className="size-3" />
                    {user.username}
                    <span className="mx-1">·</span>
                    <CheckCircle2 className="size-3 text-emerald-500" />
                    <span className="capitalize">{user.status}</span>
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" className="rounded-full px-4" asChild>
                  <Link href="/blog/new">
                    <PenSquare className="size-3.5" />
                    Viết bài mới
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full px-3.5"
                  asChild
                >
                  <Link href="/blog/me">
                    <FileText className="size-3.5" />
                    Bài của tôi
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full px-3.5"
                  asChild
                >
                  <Link href={`/u/${encodeURIComponent(user.username)}`}>
                    <ExternalLink className="size-3.5" />
                    Trang công khai
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full px-3.5"
                  asChild
                >
                  <Link href="/blog/saved">
                    <Bookmark className="size-3.5" />
                    Đã lưu
                  </Link>
                </Button>
              </div>
            </div>

            {user.bio && (
              <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {user.bio}
              </p>
            )}
          </div>
        </Card>

        {/* Stats Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="border-border/70 bg-card/80 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Bài viết của bạn</span>
              <FileText className="size-4" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {loadingStats ? "—" : stats.totalPosts}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {loadingStats
                ? "Đang tải..."
                : `${stats.publishedPosts} đã xuất bản · ${Math.max(0, stats.totalPosts - stats.publishedPosts)} bản nháp`}
            </p>
          </Card>

          <Card className="border-border/70 bg-card/80 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Tổng lượt tim</span>
              <Heart className="size-4 text-rose-500" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {loadingStats ? "—" : stats.totalLikes}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Từ tất cả bài viết đã đăng
            </p>
          </Card>

          <Link href="/blog/saved" className="group block">
            <Card className="h-full border-border/70 bg-card/80 p-5 transition-colors hover:border-border hover:bg-accent/20">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Bài viết đã lưu</span>
                <Bookmark className="size-4 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">
                {loadingStats ? "—" : stats.savedPosts}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground group-hover:text-foreground">
                Xem danh sách đã lưu →
              </p>
            </Card>
          </Link>
        </div>

        {/* Edit Profile Form */}
        <Card className="border-border/70 bg-card/80">
          <CardHeader>
            <CardTitle className="text-base">Chỉnh sửa hồ sơ</CardTitle>
            <CardDescription className="text-xs">
              Cập nhật tên hiển thị và đoạn giới thiệu ngắn về bạn.
            </CardDescription>
          </CardHeader>

          <form onSubmit={(e) => void handleSaveProfile(e)}>
            <CardContent className="space-y-4">
              {feedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    feedback.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-xs">
                    Tên hiển thị
                  </Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="VD: Thiện Nguyễn"
                    maxLength={100}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">ID tài khoản</Label>
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={user.id}
                      readOnly
                      className="bg-muted/40 text-xs text-muted-foreground"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => void handleCopyId()}
                      title="Sao chép ID"
                    >
                      {copiedId ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="bio" className="text-xs">
                    Giới thiệu ngắn (Bio)
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    {bio.length}/500
                  </span>
                </div>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Full-stack developer, đam mê Rust, Linux và bàn phím cơ..."
                  className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-xs leading-relaxed focus:border-ring focus:outline-none"
                />
              </div>
            </CardContent>

            <Separator className="my-2" />

            <CardFooter className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-full px-4"
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Đang đăng xuất...
                  </>
                ) : (
                  <>
                    <LogOut className="size-3.5" />
                    Đăng xuất
                  </>
                )}
              </Button>

              <Button
                type="submit"
                size="sm"
                disabled={savingProfile}
                className="rounded-full px-5"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save className="size-3.5" />
                    Lưu thay đổi
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  );
}
