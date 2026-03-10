import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ProductFormSchema } from "@/lib/schemas/product";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { businessId, ...rest } = body;
    if (!businessId) return NextResponse.json({ error: "businessId required" }, { status: 400 });

    const data = ProductFormSchema.parse(rest);

    const product = await prisma.product.create({
      data: {
        businessId,
        name: data.name,
        description: data.description || null,
        price: data.price ?? null,
        currency: data.currency,
        image_url: data.image_url || null,
        active: data.active,
        tags: data.tags,
        payment_link: data.payment_link || null,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
