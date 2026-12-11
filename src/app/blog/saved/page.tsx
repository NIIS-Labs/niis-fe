import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SavedPostsView } from "@/components/blog/SavedPostsView";
import { Header } from "@/components/shared/Header";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth-actions";

export const metadata: Metadata = {
  title: "Bài viết đã lưu | niis",
  description: "Danh sách các bài viết bạn đã lưu để đọc lại sau.",
};

export default async function SavedPostsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Header />

      <main className="container mx-auto flex-1 max-w-6xl px-4 pt-24 pb-20">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            className="group rounded-full px-3 text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/blog">
              <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Quay lại danh sách
            </Link>
          </Button>
        </div>

        <section className="mb-10 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Bài viết đã lưu
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Các bài viết bạn đã đánh dấu để xem lại nhanh bất cứ lúc nào.
          </p>
        </section>

        <SavedPostsView />
      </main>
    </div>
  );
}
