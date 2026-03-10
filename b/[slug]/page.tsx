import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { Metadata } from "next";
import PublicBusinessPage from "@/components/public/PublicBusinessPage";
import { generateLocalBusinessJsonLd, generateProductJsonLd } from "@/lib/utils/json-ld";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await prisma.business.findUnique({
    where: { slug: params.slug, published: true },
  });
  if (!business) return {};
  const title = business.seo_title ?? `${business.name} | ${business.city} ${business.category}`;
  const description = business.seo_description ?? `${business.type} in ${business.city}. ${business.phone}`;
  return {
    title,
    description,
    keywords: business.seo_keywords.join(", "),
    openGraph: { title, description, images: business.cover_image_url ? [business.cover_image_url] : [], type: "website" },
    ...(business.google_site_verification ? { verification: { google: business.google_site_verification } } : {}),
  };
}

export default async function BusinessPage({ params }: Props) {
  const business = await prisma.business.findUnique({
    where: { slug: params.slug, published: true },
    include: { products: { where: { active: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!business) notFound();

  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const businessJsonLd = generateLocalBusinessJsonLd(business as any, siteUrl);
  const productJsonLds = business.products.map((p) => generateProductJsonLd(p, business.name));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }} />
      {productJsonLds.map((p, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(p) }} />
      ))}
      <PublicBusinessPage business={JSON.parse(JSON.stringify(business))} />
    </>
  );
}

export async function generateStaticParams() {
  const businesses = await prisma.business.findMany({ where: { published: true }, select: { slug: true } });
  return businesses.map((b) => ({ slug: b.slug }));
}
