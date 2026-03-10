import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadToCloudinary(
  base64Data: string,
  folder: string = "localbiz"
): Promise<string> {
  const result = await cloudinary.uploader.upload(base64Data, {
    folder,
    resource_type: "image",
    max_bytes: 5 * 1024 * 1024,
    allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
  });
  return result.secure_url;
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export function getPublicIdFromUrl(url: string): string {
  const parts = url.split("/");
  const uploadIndex = parts.indexOf("upload");
  return parts.slice(uploadIndex + 2).join("/").replace(/\.[^/.]+$/, "");
}

export default cloudinary;
