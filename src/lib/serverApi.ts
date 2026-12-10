import type { ApiResponse, PaginatedResponse, Post, PostSummary } from "@/types";

export async function serverFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
  }

  const url = `${baseUrl}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
    next: { revalidate: 60, ...options.next },
  });

  if (!res.ok) {
    throw new Error(`Fetch failed: ${res.status} for ${url}`);
  }

  const json = (await res.json()) as ApiResponse<T> | T;
  if (
    json &&
    typeof json === "object" &&
    "success" in json &&
    "data" in json
  ) {
    return (json as { success: true; data: T }).data;
  }

  return json as T;
}

export async function getPosts(
  page = 1,
  limit = 10
): Promise<PaginatedResponse<PostSummary>> {
  return serverFetch<PaginatedResponse<PostSummary>>(
    `/posts?page=${page}&limit=${limit}`,
    { next: { revalidate: 60 } }
  );
}

export async function getPostBySlug(slug: string): Promise<Post> {
  return serverFetch<Post>(`/posts/slug/${slug}`, {
    next: { revalidate: 60 },
  });
}
