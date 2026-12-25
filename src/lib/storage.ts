"use client";

import { createClient } from "@/lib/supabase/client";
import { extractStoragePath } from "@/lib/utils";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB raw limit before optimization

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return "Only JPG, JPEG, PNG, and WebP images are supported.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "Image file must be smaller than 10 MB.";
  }
  return null;
}

/**
 * Compresses and converts large raster images to WebP in the browser
 * before uploading to Supabase Storage for faster portfolio loads.
 */
export async function optimizeImageForUpload(
  file: File,
  maxWidth = 1920,
  quality = 0.84
): Promise<File> {
  if (typeof window === "undefined") return file;
  if (file.type === "image/webp" && file.size < 600_000) return file;

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${baseName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            })
          );
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadPortfolioImage(
  file: File,
  bucket: "profile-assets" | "project-assets",
  folder = "general"
): Promise<{ publicUrl: string; path: string }> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const optimized = await optimizeImageForUpload(
    file,
    bucket === "profile-assets" ? 1200 : 1920
  );

  const supabase = createClient();
  const ext = optimized.name.split(".").pop()?.toLowerCase() || "webp";
  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `${safeFolder}/${uniqueName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, optimized, {
    cacheControl: "31536000",
    upsert: false,
    contentType: optimized.type,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { publicUrl: data.publicUrl, path };
}

export async function deletePortfolioImageByUrl(
  publicUrl: string,
  bucket: "profile-assets" | "project-assets"
): Promise<void> {
  const path = extractStoragePath(publicUrl, bucket);
  if (!path) return;

  const supabase = createClient();
  await supabase.storage.from(bucket).remove([path]);
}
