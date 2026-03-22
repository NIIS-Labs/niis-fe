import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function ALL_METHODS(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } },
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const resolvedParams = await params;
  const path = resolvedParams.path.join("/");
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();
  const finalPath = queryString ? `${path}?${queryString}` : path;

  const headers = new Headers(request.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  headers.delete("host");

  const BASE_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL;
  const backendUrl = `${BASE_URL}/${finalPath}`;
  try {
    const res = await fetch(backendUrl, {
      method: request.method,
      headers: headers,
      body:
        request.method !== "GET" && request.method !== "HEAD"
          ? await request.text()
          : undefined,
    });

    const contentType = res.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text();
    }

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("Proxy Error:", error);
    return NextResponse.json(
      { error: "Lỗi kết nối đến Backend Rust" },
      { status: 502 },
    );
  }
}

export const GET = ALL_METHODS;
export const POST = ALL_METHODS;
export const PUT = ALL_METHODS;
export const PATCH = ALL_METHODS;
export const DELETE = ALL_METHODS;
