import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blog-data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/shared/Header"; // Import Header để có menu
import { CalendarDays } from "lucide-react";

export const metadata = {
  title: "Blog | Niis",
  description: "Sharing knowledge about System Admin, Mechanical Keyboards, and Web Development.",
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">
      {/* 1. Header giữ nguyên để điều hướng */}
      <Header />

      <div className="container mx-auto px-4 py-24 max-w-5xl flex-1">
        {/* Hero Section của trang Blog */}
        <div className="text-center mb-20 space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            Writing & Thoughts
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Nơi tôi lưu trữ kiến thức, hướng dẫn kỹ thuật và hành trình xây dựng bàn phím cơ.
          </p>
        </div>

        {/* Grid bài viết */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group h-full block">
              <Card className="h-full bg-zinc-900/40 border-zinc-800 hover:border-zinc-600 transition-all duration-300 hover:bg-zinc-900/80 hover:-translate-y-1 flex flex-col overflow-hidden">
                
                {/* Phần ảnh thumbnail giả lập */}
                <div className="h-48 bg-zinc-900 border-b border-zinc-800 flex items-center justify-center relative overflow-hidden group-hover:bg-zinc-800/50 transition-colors">
                   {/* Dùng text icon hoặc sau này thay bằng Image của Next.js */}
                   <span className="text-5xl opacity-20 grayscale group-hover:opacity-40 group-hover:scale-110 transition-all duration-500">
                    📝
                   </span>
                </div>
                
                <CardHeader className="pb-3 pt-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-mono text-zinc-500 border border-zinc-800 px-2 py-1 rounded bg-zinc-900">
                      TUTORIAL
                    </span>
                    <span className="text-xs text-zinc-600 flex items-center gap-1">
                      <CalendarDays className="w-3 h-3" />
                      {post.date}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-bold text-zinc-100 group-hover:text-white leading-tight">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="flex-grow">
                  <p className="text-zinc-400 text-sm line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </CardContent>
                
                <CardFooter className="pt-0 pb-6">
                  <span className="text-sm font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors flex items-center gap-2">
                    Read article <span className="text-lg leading-none">→</span>
                  </span>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}