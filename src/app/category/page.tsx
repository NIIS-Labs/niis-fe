"use client"

import { useState, useEffect } from "react"
import { useFetchData } from "@/hooks/useFetchData"
import type { Category, Post } from "@/types"

import { Header } from "@/components/shared/Header"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    Pagination,
    PaginationContent,
} from "@/components/ui/pagination"
import { ScrollArea } from "@/components/ui/scroll-area"

import { Terminal, Loader2 } from "lucide-react"
import Link from "next/link"

export default function CategoryPage() {
    const { data: categories, isLoading: loadingCats, error: errorCats } = useFetchData<Category[]>("/categories")

    const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")
    const [isAppReady, setIsAppReady] = useState(false)

    useEffect(() => {
        if (categories && categories.length > 0 && !selectedCategoryId) {
            setSelectedCategoryId(categories[0].id)
        }
    }, [categories, selectedCategoryId])

    const postUrl = selectedCategoryId ? `/categories/${selectedCategoryId}/posts` : ""
    const { data: posts, isLoading: loadingPosts, error: errorPosts } = useFetchData<Post[]>(postUrl)

    useEffect(() => {
        if (
            errorCats || errorPosts ||
            (categories && categories.length === 0) ||
            (categories && posts)
        ) {
            setIsAppReady(true)
        }
    }, [categories, posts, errorCats, errorPosts])

    return (
        <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col">
            <Header />

            <main className="flex-1 container mx-auto px-4 py-24 max-w-6xl">
                <header className="mb-12 space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent">
                        Browse by Category
                    </h1>
                </header>

                {!isAppReady ? (
                    <div className="flex flex-col items-center justify-center min-h-[500px] w-full gap-4 animate-in fade-in duration-500">
                        <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
                    </div>
                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

                        <aside className="md:col-span-4 lg:col-span-3 space-y-4">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-2 animate-in fade-in duration-700">
                                Topics
                            </h2>

                            <ScrollArea className="h-[400px] pr-4 relative">
                                {errorCats && (
                                    <div className="text-sm text-destructive px-2 text-center">Error: {errorCats}</div>
                                )}

                                {categories && (
                                    <div className="flex flex-col gap-3">
                                        {categories.map((cat, index) => {
                                            const isActive = cat.id === selectedCategoryId;

                                            return (
                                                <div
                                                    key={cat.id}
                                                    onClick={() => setSelectedCategoryId(cat.id)}
                                                    className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer group animate-in fade-in slide-in-from-left-4 duration-500 fill-mode-both
                                                    ${isActive
                                                            ? "bg-accent border-border shadow-sm"
                                                            : "bg-card border-border hover:border-muted-foreground hover:bg-accent/50"
                                                        }`}
                                                    style={{ animationDelay: `${index * 50}ms` }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Terminal className={`h-4 w-4 ${isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`} />
                                                        <span className={`text-sm font-medium ${isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                                                            {cat.name}
                                                        </span>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </ScrollArea>
                        </aside>

                        <section className="md:col-span-8 lg:col-span-9 space-y-6">
                            <div className="flex items-center gap-4 animate-in fade-in duration-700 delay-200 fill-mode-both">
                                <Field orientation="horizontal" className="w-full max-w-md">
                                    <Input type="search" placeholder="Search..." className="bg-muted border-border focus-visible:ring-ring" />
                                    <Button>Search</Button>
                                </Field>
                            </div>

                            <div className="relative min-h-[500px] w-full">

                                {loadingPosts && (
                                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-background/40 backdrop-blur-[2px] rounded-xl animate-in fade-in">
                                        <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
                                    </div>
                                )}

                                {errorPosts && (
                                    <div className="absolute inset-0 flex items-center justify-center text-destructive">
                                        Error: {errorPosts}
                                    </div>
                                )}

                                {!loadingPosts && posts?.length === 0 && (
                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground italic">
                                        No posts found in this category.
                                    </div>
                                )}

                                {!loadingPosts && posts && posts.length > 0 && (
                                    <div className="grid gap-4 content-start">
                                        {posts.map((post, index) => (
                                            <Link href={`/blog/${post.slug}`} key={post.id} className="block group animate-in fade-in slide-in-from-bottom-8 duration-500 fill-mode-both" style={{ animationDelay: `${index * 50}ms` }}>
                                                <Card className="bg-card border-border hover:border-muted-foreground transition-all duration-300 hover:bg-accent/30 hover:-translate-y-1 shadow-sm hover:shadow-md">
                                                    <CardHeader className="p-6">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <CardTitle className="text-xl text-foreground group-hover:text-primary transition-colors">{post.title}</CardTitle>
                                                            <span className="text-xs text-muted-foreground font-mono shrink-0 ml-4">
                                                                {post.created_at
                                                                  ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                                                  : ""}
                                                            </span>
                                                        </div>
                                                        <CardDescription className="text-muted-foreground leading-relaxed line-clamp-2">
                                                            {post.content_markdown}
                                                        </CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="pt-8">
                                <Pagination>
                                    <PaginationContent>
                                    </PaginationContent>
                                </Pagination>
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    )
}