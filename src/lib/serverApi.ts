import type {
  ApiResponse,
  Category,
  PaginatedResponse,
  Post,
  PostSummary,
  PublicUserProfile,
} from "@/types";

export async function serverFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
  }

  const url = `${baseUrl}${endpoint}`;

  const fetchOptions: RequestInit = {
    ...options,
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
  };

  if (options.cache !== "no-store") {
    fetchOptions.next = { revalidate: 60, ...options.next };
  }

  const res = await fetch(url, fetchOptions);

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

export async function getCategories(): Promise<Category[]> {
  return serverFetch<Category[]>("/categories", {
    next: { revalidate: 60 },
  });
}

export async function getPostBySlug(
  slug: string,
  token?: string
): Promise<Post> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return serverFetch<Post>(`/posts/slug/${slug}`, {
    headers,
    cache: "no-store",
  });
}

export async function getPublicUserProfile(
  username: string
): Promise<PublicUserProfile> {
  return serverFetch<PublicUserProfile>(
    `/users/${encodeURIComponent(username)}`,
    { cache: "no-store" }
  );
}

export async function getUserPosts(
  username: string,
  page = 1,
  limit = 12,
  token?: string
): Promise<PaginatedResponse<PostSummary>> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return serverFetch<PaginatedResponse<PostSummary>>(
    `/users/${encodeURIComponent(username)}/posts?page=${page}&limit=${limit}`,
    {
      headers,
      cache: "no-store",
    }
  );
}
