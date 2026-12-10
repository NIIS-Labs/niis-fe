"use client"

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/shared/Header";
import { CalendarDays, Loader2 } from "lucide-react";
import type { Post } from "@/types";
import { useFetchData } from "@/hooks/useFetchData";

export default function BlogPage() {
  const { data: posts, isLoading: loadingPosts, error: errorPosts } = useFetchData<Post[]>("/posts")

  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col">
      <Header />

      <div className="container mx-auto px-4 py-24 max-w-5xl flex-1">
        
        <div className="text-center mb-20 space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
            Writing & Thoughts
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A place where I share my knowledge, technical guides, and mechanical keyboard building journey.
          </p>
        </div>

        <div className="relative min-h-[500px] w-full">
          {loadingPosts && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
            </div>
          )}

          {errorPosts && (
            <div className="absolute inset-0 flex items-center justify-center text-destructive">
              Error loading data: {errorPosts}
            </div>
          )}

          {!loadingPosts && posts?.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground italic">
              No posts found. Let's create the first one!
            </div>
          )}

          {!loadingPosts && posts && posts.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, index) => (
                <Link 
                  key={post.id} 
                  href={`/blog/${post.slug}`} 
                  className="group h-full block animate-in fade-in slide-in-from-bottom-8 duration-500 fill-mode-both"
                  style={{ animationDelay: `${index * 50}ms` }} 
                >
                  <Card className="h-full bg-card border-border hover:border-muted-foreground transition-all duration-300 hover:bg-accent/50 hover:-translate-y-1 flex flex-col overflow-hidden">
                    <div className="h-48 bg-muted border-b border-border flex items-center justify-center relative overflow-hidden group-hover:bg-muted/80 transition-colors">
                      {post.cover_image_url ? (
                        <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <span className="text-5xl opacity-20 grayscale group-hover:opacity-40 group-hover:scale-110 transition-all duration-500">
                          📝
                        </span>
                      )}
                    </div>

                    <CardHeader className="pb-3 pt-6">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-mono text-muted-foreground border border-border px-2 py-1 rounded bg-muted/50">
                          POST
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          {post.created_at
                            ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : ""}
                        </span>
                      </div>
                      <CardTitle className="text-xl font-bold text-foreground group-hover:text-primary leading-tight">
                        {post.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="flex-grow">
                      <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                        {post.content_markdown}
                      </p>
                    </CardContent>

                    <CardFooter className="pt-0 pb-6">
                      <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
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