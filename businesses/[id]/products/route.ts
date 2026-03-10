// src/app/api/businesses/[id]/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductFormSchema } from "@/lib/schemas";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const products = await prisma.product.findMany({
    where: { businessId: params.id },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(products);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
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
  const product = await prisma.product.create({
    data: {
      businessId: params.id,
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

  return NextResponse.json(product, { status: 201 });
}
