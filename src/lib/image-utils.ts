const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10MB

function isEnLocale(): boolean {
  return (
    typeof document !== "undefined" &&
    /(?:^|;\s*)niis_locale=en(?:;|$)/.test(document.cookie)
  );
}

export interface CompressedImageResult {
  dataUrl: string;
  sizeKb: number;
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<CompressedImageResult> {
  const isEn = isEnLocale();

  if (!file.type.startsWith("image/")) {
    throw new Error(
      isEn
        ? "Please select a valid image file (PNG, JPG, WebP, GIF)."
        : "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP, GIF)."
    );
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(
      isEn
        ? "Image is too large (max 10MB). Please choose a smaller image."
        : "Ảnh quá lớn (tối đa 10MB). Vui lòng chọn ảnh nhẹ hơn."
    );
  }

  const imageBitmapUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(
          new Error(
            isEn ? "Unable to read this image file." : "Không thể đọc tệp ảnh này."
          )
        );
      element.src = imageBitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(
        isEn
          ? "Your browser does not support image processing."
          : "Trình duyệt không hỗ trợ xử lý ảnh."
      );
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let dataUrl = canvas.toDataURL("image/webp", quality);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }

    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    if (approxBytes > 900 * 1024) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.65);
    }

    const sizeKb = Math.max(1, Math.round(((dataUrl.length * 3) / 4) / 1024));
    return { dataUrl, sizeKb };
  } finally {
    URL.revokeObjectURL(imageBitmapUrl);
  }
}

export interface CompressedBlobResult {
  blob: Blob;
  contentType: string;
  extension: string;
  sizeKb: number;
}

export async function compressImageToBlob(
  file: File,
  maxWidth = 1200,
  quality = 0.78
): Promise<CompressedBlobResult> {
  const isEn = isEnLocale();

  if (!file.type.startsWith("image/")) {
    throw new Error(
      isEn
        ? "Please select a valid image file (PNG, JPG, WebP, GIF)."
        : "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WebP, GIF)."
    );
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(
      isEn
        ? "Image is too large (max 10MB). Please choose a smaller image."
        : "Ảnh quá lớn (tối đa 10MB). Vui lòng chọn ảnh nhẹ hơn."
    );
  }

  const imageBitmapUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(
          new Error(
            isEn ? "Unable to read this image file." : "Không thể đọc tệp ảnh này."
          )
        );
      element.src = imageBitmapUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(
        isEn
          ? "Your browser does not support image processing."
          : "Trình duyệt không hỗ trợ xử lý ảnh."
      );
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const toBlob = (type: string, q: number) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q));

    let blob = await toBlob("image/webp", quality);
    let contentType = "image/webp";
    let extension = "webp";

    if (!blob || blob.type !== "image/webp") {
      blob = await toBlob("image/jpeg", quality);
      contentType = "image/jpeg";
      extension = "jpg";
    }

    if (!blob) {
      throw new Error(
        isEn ? "Unable to compress image." : "Không thể nén hình ảnh."
      );
    }

    const sizeKb = Math.max(1, Math.round(blob.size / 1024));
    return { blob, contentType, extension, sizeKb };
  } finally {
    URL.revokeObjectURL(imageBitmapUrl);
  }
}
