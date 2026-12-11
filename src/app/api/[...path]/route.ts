import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function ALL_METHODS(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const resolvedParams = await params;
  const path = resolvedParams.path.join("/");
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();
  const finalPath = queryString ? `${path}?${queryString}` : path;

  const headers = new Headers();
  const contentTypeHeader = request.headers.get("content-type");
  if (contentTypeHeader) {
    headers.set("Content-Type", contentTypeHeader);
  }
  headers.set("Accept", request.headers.get("accept") || "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    const incomingAuth = request.headers.get("authorization");
    if (incomingAuth) {
      headers.set("Authorization", incomingAuth);
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFIG_ERROR",
          message: "Backend URL is not configured",
        },
      },
      { status: 500 }
    );
  }

  const backendUrl = `${baseUrl}/${finalPath}`;
  try {
    const res = await fetch(backendUrl, {
      method: request.method,
      headers,
      body:
        request.method !== "GET" && request.method !== "HEAD"
          ? await request.text()
          : undefined,
      cache: "no-store",
      signal: request.signal,
    });

    if (res.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    }

    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: contentType ? { "content-type": contentType } : undefined,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return new NextResponse(null, { status: 499 });
    }
    console.error("Proxy Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "BAD_GATEWAY",
          message: "Không thể kết nối đến máy chủ Backend",
        },
      },
      { status: 502 }
    );
  }
}

export const GET = ALL_METHODS;
export const POST = ALL_METHODS;
export const PUT = ALL_METHODS;
export const PATCH = ALL_METHODS;
export const DELETE = ALL_METHODS;
