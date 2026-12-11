import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_AVATAR_BYTES = 1 * 1024 * 1024; // 1MB after WebP compression
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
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
          message: "Vui lòng đăng nhập để đổi ảnh đại diện",
        },
      },
      { status: 401 }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_COMMENT_BUCKET || "comment-images";

  if (!supabaseUrl || !secretKey) {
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
          error: { code: "BAD_REQUEST", message: "Không tìm thấy tệp ảnh" },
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
            message: "Chỉ hỗ trợ định dạng WebP, JPG, PNG",
          },
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "BAD_REQUEST",
            message: "Ảnh đại diện quá lớn (tối đa 1MB sau khi nén)",
          },
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const folder = `avatars/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const objectPath = `${folder}/${crypto.randomUUID()}.${ext}`;
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`;

    const uploadRes = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        apikey: secretKey,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("Supabase Avatar upload failed:", uploadRes.status, errText);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UPLOAD_FAILED",
            message: "Không thể tải ảnh đại diện lên Supabase Storage",
          },
        },
        { status: 502 }
      );
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
    return NextResponse.json(
      { success: true, data: { url: publicUrl } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Avatar upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Lỗi khi xử lý tải ảnh đại diện",
        },
      },
      { status: 500 }
    );
  }
}
