"use client"

import { useState, useEffect } from "react" 
import { Header } from "@/components/shared/Header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LogOut, Settings, Edit3, Mail, Code2, Terminal, Cpu } from "lucide-react"

export default function ProfilePage() {
    const [user, setUser] = useState<{ username?: string; email?: string; avatar_url?: string } | null>(null)

    useEffect(() => {
        const userInfoCookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('user_info='))
            ?.split('=')[1]

        if (userInfoCookie) {
            try {
                setUser(JSON.parse(decodeURIComponent(userInfoCookie)))
            } catch (e) {
                console.error("Lỗi đọc cookie user")
            }
        }
    }, [])

    const likedCategories = [
        { name: "Rust Backend", icon: <Terminal className="w-3 h-3" /> },
        { name: "React / Next.js", icon: <Code2 className="w-3 h-3" /> },
        { name: "System Design", icon: <Cpu className="w-3 h-3" /> }
    ]

    return (
        <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black flex flex-col overflow-hidden">
            <Header />        
            
            <main className="container mx-auto px-4 py-24 max-w-5xl flex-1 flex flex-col justify-center"> 
                
                {/* BỐ CỤC CHÍNH: LƯỚI 2 CỘT */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
                    
                    {/* TRÁI: THÔNG TIN & CATEGORY */}
                    <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700 fill-mode-both">
                        
                        {/* Thông tin cá nhân */}
                        <div className="space-y-4">
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
                                Hello, {user?.username || "Developer"}!
                            </h1>
                            <p className="text-lg text-zinc-400 leading-relaxed flex items-center gap-2">
                                <Mail className="w-5 h-5 text-zinc-500" />
                                {user?.email || "thien070904@gmail.com"}
                            </p>
                            <p className="text-zinc-500 text-sm">
                                Full-stack developer & Mechanical keyboard enthusiast. I build highly scalable backend services and minimal frontend interfaces.
                            </p>
                        </div>

                        {/* Danh mục yêu thích */}
                        <div className="space-y-4 pt-4 border-t border-zinc-900/50">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                                Favorite Topics
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {likedCategories.map((cat, idx) => (
                                    <Badge 
                                        key={idx} 
                                        variant="secondary" 
                                        className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 flex items-center gap-1.5 py-1.5 px-3"
                                    >
                                        {cat.icon}
                                        {cat.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* PHẢI: ẢNH ĐẠI DIỆN CÓ GLOW EFFECT */}
                    <div className="relative flex justify-center md:justify-end items-center animate-in fade-in slide-in-from-right-8 duration-700 delay-200 fill-mode-both">
                        {/* Vòng sáng mờ phía sau ảnh (Glow effect giống ảnh mẫu) */}
                        <div className="absolute w-64 h-64 bg-zinc-600/20 rounded-full blur-3xl"></div>
                        
                        {/* Khung chứa ảnh */}
                        <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900/50 shadow-2xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                                src={user?.avatar_url || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"} 
                                alt="Profile Avatar" 
                                className="w-full h-full object-cover opacity-90 hover:opacity-100 hover:scale-105 transition-all duration-500"
                            />
                        </div>
                    </div>
                </div>

                {/* DƯỚI: ACTION BUTTONS (LOGOUT, SETTING...) */}
                <div className="flex flex-wrap items-center gap-4 pt-10 border-t border-zinc-900 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
                    <Button className="bg-white text-black hover:bg-zinc-200">
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                    </Button>
                    
                    <Button variant="outline" className="border-zinc-800 bg-transparent text-zinc-300 hover:bg-zinc-900 hover:text-white">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                    </Button>

                    <div className="flex-1"></div> {/* Đẩy nút Logout sang tít góc phải (tuỳ chọn) */}

                    <Button variant="destructive" className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-colors">
                        <LogOut className="w-4 h-4 mr-2" />
                        Log out
                    </Button>
                </div>

            </main>
        </div>
    )
}