import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { Header } from "@/components/shared/Header";
import { serverFetch } from "@/lib/serverApi"; 
import type { Post } from "@/types";
import { userAgent } from "next/server";
import { userInfo } from "os";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getReadTime(content: string) {
  const words = content.trim().split(/\s+/).length;
  const time = Math.ceil(words / 200);
  return `${time} min read`;
}

// 1. Build tĩnh danh sách slug (SSG)
export async function generateStaticParams() {
  try {
    const posts = await serverFetch<Post[]>("/posts");
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

export async function getAuthorName(authorId: string): Promise<string> {
  try {
    const user = await serverFetch<{ name: string }>(`/users/${authorId}`);
    return user.name;
  } catch {
    return "Unknown Author";
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  
  // 2. Lấy dữ liệu bài viết qua serverFetch
  // Code bây giờ không còn URL hardcode, cực kỳ Clean!
  let post: Post;
  try {
    post = await serverFetch<Post>(`/posts/slug/${slug}`);
  } catch (error) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">
      <Header />

      <div className="container mx-auto px-4 py-12 max-w-3xl flex-1 mt-14">
        <div className="mb-8">
          <Link href="/blog">
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-2 text-zinc-400 transition-all">
              <ArrowLeft className="w-4 h-4" /> Back to blog
            </Button>
          </Link>
        </div>

        <article className="bg-zinc-900/30 rounded-2xl border border-zinc-800 p-8 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700">
          <header className="mb-10 border-b border-zinc-800 pb-8">
            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 mb-6">
              <span className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-300 px-3 py-1 rounded-full font-medium">
                <Calendar className="w-3.5 h-3.5" /> 
                {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {getReadTime(post.content_markdown)}
              </span>
<span className="flex items-center gap-1">
  <User className="w-3.5 h-3.5" /> 
  {/* Nếu bạn đã JOIN ở Rust, dùng post.author_name. Nếu chưa, dùng tạm id */}
  {post.author_name || post.author_id.slice(0, 8)}
</span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6 tracking-tight">
              {post.title}
            </h1>

            {post.cover_image_url && (
                <div className="mb-8 w-full h-64 md:h-96 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                    <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
                </div>
            )}
          </header>

          <div className="prose prose-lg prose-invert max-w-none text-zinc-300 leading-8">
            {/* Tạm thời dùng whitespace-pre-wrap, sau này thay bằng react-markdown */}
            <div className="whitespace-pre-wrap font-sans">
                {post.content_markdown}
            </div>
            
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