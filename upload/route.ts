import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { file, folder = "localbiz" } = body;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    // Validate base64 size
    const sizeInBytes = (file.length * 3) / 4;
    if (sizeInBytes > MAX_SIZE) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    // Validate type
    if (!file.startsWith("data:image/")) {
      return NextResponse.json({ error: "Only image files allowed" }, { status: 400 });
    }

    const url = await uploadToCloudinary(file, folder);
    return NextResponse.json({ url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Upload failed" }, { status: 500 });
  }
}
