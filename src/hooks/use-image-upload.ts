"use client";

import { useCallback } from "react";
import { nanoid } from "nanoid";
import { saveImage } from "@/lib/storage/db";
import type { ImageRecord } from "@/types";

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image"));
    img.src = dataUrl;
  });
}

async function compressImage(file: File, maxWidth = 2400, quality = 0.85): Promise<{
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
  size: number;
}> {
  const raw = await file.arrayBuffer();
  const blob = new Blob([raw], { type: file.type || "image/png" });
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });

  const img = await loadImage(rawUrl);
  let { width, height } = img;
  if (width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(img, 0, 0, width, height);

  const mimeType =
    file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
  const dataUrl = canvas.toDataURL(mimeType, quality);
  // Approximate size from base64 length.
  const size = Math.round((dataUrl.length * 3) / 4);

  return { dataUrl, width, height, mimeType, size };
}

export function useImageUpload() {
  const uploadFile = useCallback(async (file: File): Promise<ImageRecord> => {
    if (!file.type.startsWith("image/")) {
      throw new Error("Only image files are supported");
    }
    if (file.size > 25 * 1024 * 1024) {
      throw new Error("Image is larger than 25 MB");
    }
    const compressed = await compressImage(file);
    const record: ImageRecord = {
      id: nanoid(12),
      name: file.name,
      mimeType: compressed.mimeType,
      dataUrl: compressed.dataUrl,
      width: compressed.width,
      height: compressed.height,
      size: compressed.size,
      createdAt: Date.now(),
    };
    await saveImage(record);
    return record;
  }, []);

  const insertMarkdown = useCallback((image: ImageRecord, alt = "image"): string => {
    return `![${alt}|align=center](img://${image.id} "${alt}")`;
  }, []);

  return { uploadFile, insertMarkdown };
}
