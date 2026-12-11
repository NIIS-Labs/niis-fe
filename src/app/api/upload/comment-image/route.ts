import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2MB (after client WebP compression)
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Vui lòng đăng nhập để tải ảnh lên",
        },
      },
      { status: 401 }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_COMMENT_BUCKET || "comment-images";

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFIG_ERROR",
          message: "Thiếu cấu hình SUPABASE_URL hoặc SUPABASE_SECRET_KEY",
        },
      },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "BAD_REQUEST",
            message: "Không tìm thấy tệp hình ảnh",
          },
        },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "BAD_REQUEST",
            message: "Định dạng ảnh không được hỗ trợ (chỉ hỗ trợ WebP, JPG, PNG, GIF)",
          },
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "BAD_REQUEST",
            message: "Ảnh sau khi nén vượt quá giới hạn 2MB",
          },
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const objectPath = `${folder}/${crypto.randomUUID()}.${ext}`;
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`;

    const buffer = await file.arrayBuffer();
    const uploadRes = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body: buffer,
      cache: "no-store",
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("Supabase Storage upload failed:", uploadRes.status, errText);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UPLOAD_FAILED",
            message: "Không thể tải ảnh lên Supabase Storage",
          },
        },
        { status: 502 }
      );
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
    return NextResponse.json(
      {
        success: true,
        data: { url: publicUrl },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Comment image upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Lỗi khi xử lý tải ảnh lên",
        },
      },
      { status: 500 }
    );
  }
}
