import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessFormSchema } from "@/lib/schemas/business";
import { generateSlug } from "@/lib/utils/slugify";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";

  const businesses = await prisma.business.findMany({
    where: {
      AND: [
        q ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
          ],
        } : {},
        category ? { category: category as any } : {},
      ],
    },
    include: { products: { select: { id: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(businesses);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = BusinessFormSchema.parse(body);

    // Check slug uniqueness
    const existing = await prisma.business.findUnique({ where: { slug: data.slug } });
    if (existing) {
      return NextResponse.json({ error: "Slug already taken" }, { status: 400 });
    }

    const business = await prisma.business.create({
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
    });

    return NextResponse.json(business, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Server error" }, { status: 400 });
  }
}
