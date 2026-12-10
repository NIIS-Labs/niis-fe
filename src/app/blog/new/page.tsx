import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-actions";
import { PostEditor } from "@/components/blog/PostEditor";

export const metadata: Metadata = {
  title: "Viết bài mới | niis",
  description: "Soạn thảo và xuất bản bài viết mới bằng Markdown.",
};

export default async function NewBlogPostPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  return <PostEditor />;
}
