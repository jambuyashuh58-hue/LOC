import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessFormSchema } from "@/lib/schemas/business";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const business = await prisma.business.findUnique({
    where: { id: params.id },
    include: { products: true },
  });

  if (!business) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(business);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = BusinessFormSchema.parse(body);

    // Check slug uniqueness (excluding this business)
    const existing = await prisma.business.findFirst({
      where: { slug: data.slug, NOT: { id: params.id } },
    });
    if (existing) return NextResponse.json({ error: "Slug already taken" }, { status: 400 });

    const business = await prisma.business.update({
      where: { id: params.id },
      data: {
        slug: data.slug,
        name: data.name,
        category: data.category,
        type: data.type,
        phone: data.phone,
        email: data.email || null,
        website_url: data.website_url || null,
        address_line: data.address_line,
        city: data.city,
        street: data.street,
        postal_code: data.postal_code,
        country: data.country,
        geo_lat: data.geo_lat,
        geo_lng: data.geo_lng,
        google_place_id: data.google_place_id || null,
        location_id: data.location_id || null,
        logo_url: data.logo_url || null,
        cover_image_url: data.cover_image_url || null,
        gallery_urls: data.gallery_urls,
        working_hours: data.working_hours as any,
        reservation_link: data.reservation_link || null,
        appointment_link: data.appointment_link || null,
        product_booking_link: data.product_booking_link || null,
        payment_options: data.payment_options as any,
        seo_title: data.seo_title || null,
        seo_description: data.seo_description || null,
        seo_keywords: data.seo_keywords,
        google_site_verification: data.google_site_verification || null,
        social: data.social as any,
        theme: data.theme as any,
        published: data.published,
      },
      include: { products: true },
    });

    return NextResponse.json(business);
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Server error" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.business.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
