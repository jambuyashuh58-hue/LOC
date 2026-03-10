import type { Business, Product } from "@prisma/client";

export function generateLocalBusinessJsonLd(
  business: Business & { products?: Product[] },
  siteUrl: string
) {
  const workingHours = business.working_hours as any;
  const social = business.social as any;
  const paymentOptions = business.payment_options as any;

  const openingHoursSpec = workingHours?.days
    ?.filter((d: any) => !d.closed && d.open && d.close)
    .map((d: any) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${d.day}day`,
      opens: d.open,
      closes: d.close,
    })) ?? [];

  const sameAs = [
    social?.facebook,
    social?.instagram,
    social?.twitter,
  ].filter(Boolean);

  const jsonLd: any = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: business.seo_description ?? `${business.type} in ${business.city}`,
    url: `${siteUrl}/b/${business.slug}`,
    telephone: business.phone,
    email: business.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${business.address_line}, ${business.street}`,
      addressLocality: business.city,
      postalCode: business.postal_code,
      addressCountry: business.country,
    },
    image: business.cover_image_url ?? business.logo_url,
    openingHoursSpecification: openingHoursSpec,
    sameAs,
  };

  if (business.geo_lat && business.geo_lng) {
    jsonLd.geo = {
      "@type": "GeoCoordinates",
      latitude: business.geo_lat,
      longitude: business.geo_lng,
    };
  }

  return jsonLd;
}

export function generateProductJsonLd(product: Product, businessName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image_url,
    brand: {
      "@type": "Brand",
      name: businessName,
    },
    offers: product.price
      ? {
          "@type": "Offer",
          price: product.price.toString(),
          priceCurrency: product.currency,
          availability: product.active
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        }
      : undefined,
  };
}
