import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PenSquare } from "lucide-react";

import { Header } from "@/components/shared/Header";
import { MyPostsView } from "@/components/blog/MyPostsView";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth-actions";

export const metadata: Metadata = {
  title: "Bài viết của tôi | niis",
  description: "Quản lý toàn bộ bài viết đã xuất bản và bản nháp của bạn.",
};

export default async function MyPostsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Header />

      <main className="container mx-auto flex-1 max-w-5xl px-4 pt-24 pb-20">
        <section className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Bài viết của tôi
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Quản lý toàn bộ bài viết đã xuất bản và bản nháp của bạn. Bật/tắt
              xuất bản, chỉnh sửa hoặc xóa nhanh tại đây.
            </p>
          </div>

          <Button size="sm" className="w-fit shrink-0 rounded-full px-4" asChild>
            <Link href="/blog/new">
              <PenSquare className="size-3.5" />
              Viết bài mới
            </Link>
          </Button>
        </section>

        <MyPostsView />
      </main>
    </div>
  );
}
