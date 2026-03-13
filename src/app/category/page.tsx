"use client"

import { useState, useEffect } from "react"
import { useFetchData } from "@/hooks/useFetchData"
import type { Category, Post } from "@/types"

import { Header } from "@/components/shared/Header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Terminal } from "lucide-react"

export default function CategoryPage() {
    const { data: categories, isLoading: loadingCats, error: errorCats } = useFetchData<Category[]>("/categories")
    
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")

    useEffect(() => {
        if (categories && categories.length > 0 && !selectedCategoryId) {
            setSelectedCategoryId(categories[0].id)
        }
    }, [categories, selectedCategoryId])

    const postUrl = selectedCategoryId ? `/categories/${selectedCategoryId}/posts` : ""
    const { data: posts, isLoading: loadingPosts, error: errorPosts } = useFetchData<Post[]>(postUrl)

    return (
        <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col">
            <Header />

            <main className="flex-1 container mx-auto px-4 py-24 max-w-6xl">
                <header className="mb-12 space-y-4">
                    <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
                        Browse by Category
                    </h1>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* TRÁI: Danh sách Category (Topics) */}
                    <aside className="md:col-span-4 lg:col-span-3 space-y-4">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 px-2">Topics</h2>
                        <ScrollArea className="h-[400px] pr-4">
                            
                            {/* --- SKELETON CHO CATEGORIES --- */}
                            {loadingCats && (
                                <div className="space-y-2">
                                    {/* Render giả 5 khối nhấp nháy */}
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div key={i} className="h-12 w-full bg-zinc-900/80 border border-zinc-800 rounded-lg animate-pulse" />
                                    ))}
                                </div>
                            )}

                            {errorCats && <p className="text-sm text-red-500 px-2">Error: {errorCats}</p>}
                            
                            {!loadingCats && (
                                <div className="space-y-1">
                                    {categories?.map((cat) => {
                                        const isActive = cat.id === selectedCategoryId;
                                        
                                        return (
                                            <div
                                                key={cat.id}
                                                onClick={() => setSelectedCategoryId(cat.id)}
                                                className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer group
                                                    ${isActive 
                                                        ? "bg-zinc-800 border-zinc-500" 
                                                        : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/80"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Terminal className={`h-4 w-4 ${isActive ? "text-zinc-100" : "text-zinc-500 group-hover:text-zinc-100"}`} />
                                                    <span className={`text-sm font-medium ${isActive ? "text-zinc-100" : "text-zinc-300 group-hover:text-zinc-100"}`}>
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

                    {/* PHẢI: Danh sách Post */}
                    <section className="md:col-span-8 lg:col-span-9 space-y-6">
                        <div className="flex items-center gap-4">
                            <Field orientation="horizontal">
                                <Input type="search" placeholder="Search..." />
                                <Button>Search</Button>
                            </Field>
                        </div>

                        <div className="grid gap-4">
                            
                            {/* --- SKELETON CHO POSTS --- */}
                            {loadingPosts && (
                                <>
                                    {[1, 2, 3].map((i) => (
                                        <Card key={i} className="bg-zinc-900/20 border-zinc-800">
                                            <CardHeader className="p-6">
                                                <div className="flex justify-between items-start mb-4">
                                                    {/* Giả lập Title */}
                                                    <div className="h-6 w-2/3 bg-zinc-800 rounded animate-pulse" />
                                                    {/* Giả lập Date */}
                                                    <div className="h-4 w-20 bg-zinc-800 rounded animate-pulse" />
                                                </div>
                                                {/* Giả lập Description (2 dòng) */}
                                                <div className="space-y-2 mt-4">
                                                    <div className="h-4 w-full bg-zinc-800/60 rounded animate-pulse" />
                                                    <div className="h-4 w-4/5 bg-zinc-800/60 rounded animate-pulse" />
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    ))}
                                </>
                            )}

                            {errorPosts && <p className="text-red-500">Error: {errorPosts}</p>}
                            
                            {!loadingPosts && posts?.length === 0 && (
                                <p className="text-zinc-500 italic">No posts found in this category.</p>
                            )}

                            {!loadingPosts && posts?.map((post) => (
                                <Card key={post.id} className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-colors">
                                    <CardHeader className="p-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <CardTitle className="text-xl text-zinc-100">{post.title}</CardTitle>
                                            <span className="text-xs text-zinc-500 font-mono">
                                                {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </div>
                                        <CardDescription className="text-zinc-400 leading-relaxed line-clamp-2">
                                            {post.content_markdown}
                                        </CardDescription>
                                    </CardHeader>
                                </Card>
                            ))}
                        </div>

                        {/* Pagination Component */}
                        <div className="pt-8">
                            <Pagination>
                                <PaginationContent>
                                    {/* ... Pagination của bạn ... */}
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    )
}