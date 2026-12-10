import type { Metadata } from "next";
import { Header } from "@/components/shared/Header";
import { PostListView } from "@/components/blog/PostListView";

export const metadata: Metadata = {
  title: "Bài viết | niis",
  description:
    "Chia sẻ kiến thức lập trình, hướng dẫn kỹ thuật và ghi chép cá nhân.",
};

export default function BlogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Header />

      <main className="container mx-auto flex-1 max-w-6xl px-4 pt-24 pb-20">
        <section className="mb-12 space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Bài viết
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Khám phá các bài viết, ghi chép kỹ thuật và chia sẻ kinh nghiệm mới
            nhất. Chuyển đổi linh hoạt giữa chế độ lưới, danh sách dọc hoặc cuộn
            ngang.
          </p>
        </section>

        <PostListView />
      </main>
    </div>
  );
}
