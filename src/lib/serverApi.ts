export async function serverFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  
  const url = `${BASE_URL}${endpoint}`;
  
  console.log(`📡 [Server Fetch] Calling: ${url}`);

  const res = await fetch(url, {
    ...options,
    next: { revalidate: 60, ...options.next },
  });

  if (!res.ok) {
    console.error(`❌ Fetch failed: ${res.status} for ${url}`);
    throw new Error(`Fetch failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

import { Post } from "@/types/post";

export async function getPosts(): Promise<Post[]> {
  return serverFetch<Post[]>("/posts", {
    next: { revalidate: 60 }, 
  });
}

export async function getPostBySlug(slug: string): Promise<Post> {
  return serverFetch<Post>(`/posts/${slug}`, {
    next: { revalidate: 60 },
  });
}