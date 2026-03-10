import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const businesses = await prisma.business.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });

  const urls = businesses.map((b) =>
    `  <url>
    <loc>${siteUrl}/b/${b.slug}</loc>
    <lastmod>${b.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  );

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
${urls.join("\n")}
</urlset>`;

  return new NextResponse(sitemap, { headers: { "Content-Type": "application/xml" } });
}
