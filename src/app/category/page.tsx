import type { Metadata } from "next";
import { Header } from "@/components/shared/Header";
import { CategoryView } from "@/components/category/CategoryView";

export const metadata: Metadata = {
  title: "Danh mục | niis",
  description: "Duyệt bài viết theo chủ đề và quản lý danh mục.",
};

export default function CategoryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Header />

      <main className="container mx-auto flex-1 max-w-6xl px-4 pt-24 pb-20">
        <CategoryView />
      </main>
    </div>
  );
}
