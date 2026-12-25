import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requirePermission } from "@/server/auth/authorization";
import { getServerEnv } from "@/server/env";

export async function POST(request: NextRequest) {
  await requirePermission("products:write", request.headers);

  const env = getServerEnv();
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({
      error: "Product image upload is not configured. Configure Cloudinary or use an image URL.",
    }, { status: 503 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Image files must be 10 MB or smaller." }, { status: 413 });
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return NextResponse.json({ error: "Use a JPEG, PNG or WebP image." }, { status: 415 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=maydo/products&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`)
    .digest("hex");

  const bytes = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");
  const uploadForm = new FormData();
  uploadForm.set("file", `data:${file.type};base64,${base64}`);
  uploadForm.set("api_key", env.CLOUDINARY_API_KEY);
  uploadForm.set("timestamp", String(timestamp));
  uploadForm.set("folder", "maydo/products");
  uploadForm.set("signature", signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: uploadForm },
  );
  const upload = await uploadResponse.json() as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!uploadResponse.ok || !upload.secure_url || !upload.public_id) {
    return NextResponse.json({
      error: upload.error?.message ?? "The image could not be uploaded.",
    }, { status: 502 });
  }

  return NextResponse.json({
    secureUrl: upload.secure_url,
    publicId: upload.public_id,
  });
}
