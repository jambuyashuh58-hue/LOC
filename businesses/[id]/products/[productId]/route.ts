// src/app/api/businesses/[id]/products/[productId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductFormSchema } from "@/lib/schemas";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  const product = await prisma.product.findFirst({
    where: { id: params.productId, businessId: params.id },
  });
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProductFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const product = await prisma.product.update({
    where: { id: params.productId },
    data: {
      name: data.name,
      description: data.description || null,
      price: data.price ? data.price : null,
      currency: data.currency || "INR",
      image_url: data.image_url || null,
      active: data.active ?? true,
      tags: data.tags || [],
      payment_link: data.payment_link || null,
    },
  });

  return NextResponse.json(product);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; productId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.product.delete({ where: { id: params.productId } });
  return NextResponse.json({ success: true });
}
