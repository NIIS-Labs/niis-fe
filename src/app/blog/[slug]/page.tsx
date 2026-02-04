import { notFound } from "next/navigation";
import Link from "next/link";
import { getPostBySlug, BLOG_POSTS } from "@/lib/blog-data";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Header } from "@/components/shared/Header";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPostPage({ params }: PageProps) {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">

      <div className="container mx-auto px-4 py-12 max-w-3xl flex-1">
        {/* Nút Quay lại */}
        <div className="mb-8">
          <Link href="/blog">
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-2 hover:bg-zinc-900 hover:text-white transition-all text-zinc-400">
              <ArrowLeft className="w-4 h-4" /> Back to blog
            </Button>
          </Link>
        </div>

        {/* Khung bài viết */}
        <article className="bg-zinc-900/30 rounded-2xl border border-zinc-800 p-8 md:p-12 shadow-sm">
          {/* Header bài viết */}
          <header className="mb-10 border-b border-zinc-800 pb-8">
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 mb-6">
              <span className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-300 px-3 py-1 rounded-full font-medium">
                <Calendar className="w-3.5 h-3.5" /> {post.date}
              </span>
              <span className="flex items-center gap-1 text-zinc-500">
                <Clock className="w-3.5 h-3.5" /> {post.readTime}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6 tracking-tight">
              {post.title}
            </h1>
            <p className="text-xl text-zinc-400 font-light leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          {/* Body bài viết - Render từng đoạn văn thật */}
          <div className="prose prose-lg prose-invert max-w-none text-zinc-300 leading-8">
            {post.content.map((paragraph, index) => (
              <p key={index} className="mb-6">
                {paragraph}
              </p>
            ))}
            
            {/* Chữ ký cuối bài */}
            <div className="mt-12 pt-8 border-t border-zinc-800">
              <p className="text-sm text-zinc-500 italic">
                Thanks for reading! Check out the source code on my Github.
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}