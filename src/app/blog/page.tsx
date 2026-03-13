"use client" // BẮT BUỘC vì chúng ta đang dùng Hook

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/shared/Header";
import { CalendarDays, Loader2 } from "lucide-react";
import type { Post } from "@/types";
import { useFetchData } from "@/hooks/useFetchData";

export default function BlogPage() {
  const { data: posts, isLoading: loadingPosts, error: errorPosts } = useFetchData<Post[]>("/posts")

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">
      <Header />

      <div className="container mx-auto px-4 py-24 max-w-5xl flex-1">
        
        {/* Hero Section - Tách biệt hoàn toàn, load vào là hiện hiệu ứng liền */}
        <div className="text-center mb-20 space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            Writing & Thoughts
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            A place where I share my knowledge, technical guides, and mechanical keyboard building journey.
          </p>
        </div>

        {/* KHUNG CHỨA BÀI VIẾT - Cố định khung để chống giật (CLS) */}
        <div className="relative min-h-[500px] w-full">
          
          {/* Trạng thái Loading: Spinner lơ lửng chính giữa khung */}
          {loadingPosts && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 text-zinc-500 animate-spin" />
            </div>
          )}

          {/* Trạng thái Lỗi */}
          {errorPosts && (
            <div className="absolute inset-0 flex items-center justify-center text-red-500">
              Error loading data: {errorPosts}
            </div>
          )}

          {/* Trạng thái Trống */}
          {!loadingPosts && posts?.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-500 italic">
              No posts found. Let's create the first one!
            </div>
          )}

          {/* Grid bài viết từ Database */}
          {!loadingPosts && posts && posts.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, index) => (
                <Link 
                  key={post.id} 
                  href={`/blog/${post.slug}`} 
                  className="group h-full block animate-in fade-in slide-in-from-bottom-8 duration-500 fill-mode-both"
                  style={{ animationDelay: `${index * 50}ms` }} 
                >
                  <Card className="h-full bg-zinc-900/40 border-zinc-800 hover:border-zinc-600 transition-all duration-300 hover:bg-zinc-900/80 hover:-translate-y-1 flex flex-col overflow-hidden">

                    {/* Ảnh cover thật từ database */}
                    <div className="h-48 bg-zinc-900 border-b border-zinc-800 flex items-center justify-center relative overflow-hidden group-hover:bg-zinc-800/50 transition-colors">
                      {post.cover_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <span className="text-5xl opacity-20 grayscale group-hover:opacity-40 group-hover:scale-110 transition-all duration-500">
                          📝
                        </span>
                      )}
                    </div>

                    <CardHeader className="pb-3 pt-6">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-mono text-zinc-500 border border-zinc-800 px-2 py-1 rounded bg-zinc-900">
                          POST
                        </span>
                        <span className="text-xs text-zinc-600 flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <CardTitle className="text-xl font-bold text-zinc-100 group-hover:text-white leading-tight">
                        {post.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="flex-grow">
                      <p className="text-zinc-400 text-sm line-clamp-3 leading-relaxed">
                        {post.content_markdown}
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
          )}
        </div>
      </div>
    </div>
  );
}