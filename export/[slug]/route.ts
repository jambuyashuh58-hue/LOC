import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const business = await prisma.business.findUnique({
    where: { slug: params.slug },
    include: { products: { where: { active: true } } },
  });

  if (!business) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const theme = (business.theme as any) ?? {};
  const paymentOptions = (business.payment_options as any) ?? {};
  const social = (business.social as any) ?? {};
  const workingHours = (business.working_hours as any) ?? {};

  const productsHtml = (business.products as any[]).map((p) => `
    <div class="product-card">
      ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}" class="product-img" loading="lazy">` : ""}
      <div class="product-body">
        <h3>${p.name}</h3>
        ${p.description ? `<p class="desc">${p.description}</p>` : ""}
        ${p.price ? `<p class="price">₹${p.price} ${p.currency}</p>` : ""}
        <div class="product-actions">
          ${p.payment_link ? `<a href="${p.payment_link}" target="_blank" rel="noopener" class="btn btn-primary">Pay Now</a>` : ""}
          ${business.product_booking_link ? `<a href="${business.product_booking_link}" target="_blank" rel="noopener" class="btn btn-outline">Book Now</a>` : ""}
        </div>
      </div>
    </div>`).join("");

  const hoursHtml = workingHours.days?.map((d: any) =>
    `<tr><td>${d.day}</td><td>${d.closed ? "Closed" : `${d.open} – ${d.close}`}</td></tr>`
  ).join("") ?? "";

  const galleryHtml = (business.gallery_urls as string[])?.map((url) =>
    `<img src="${url}" alt="Gallery" class="gallery-img" loading="lazy">`
  ).join("") ?? "";

  const primaryColor = theme.primary ?? "#6366f1";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${business.seo_title ?? `${business.name} | ${business.city}`}</title>
  <meta name="description" content="${business.seo_description ?? `${business.type} in ${business.city}`}">
  <meta property="og:title" content="${business.name}">
  <meta property="og:type" content="business.business">
  ${business.cover_image_url ? `<meta property="og:image" content="${business.cover_image_url}">` : ""}
  <style>
    *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
    :root { --primary: ${primaryColor}; --secondary: ${theme.secondary ?? "#f0f9ff"}; }
    body { font-family: system-ui, -apple-system, sans-serif; color: #111827; line-height:1.6; }
    a { color: var(--primary); }
    .hero { background: var(--primary); color: white; padding: 5rem 1.5rem; text-align: center; }
    .hero img.logo { width:90px; height:90px; border-radius:50%; object-fit:cover; border:3px solid rgba(255,255,255,0.3); margin-bottom:1.25rem; }
    .hero h1 { font-size: clamp(1.75rem, 5vw, 3rem); font-weight:800; }
    .hero .subtitle { font-size:1.1rem; opacity:0.85; margin-top:0.5rem; }
    .hero .phone { font-size:0.9rem; opacity:0.7; margin-top:0.5rem; }
    nav.links { background: rgba(0,0,0,0.15); padding: 0.75rem 1.5rem; display:flex; gap:1rem; flex-wrap:wrap; justify-content:center; }
    nav.links a { color:white; text-decoration:none; font-size:0.875rem; opacity:0.85; hover:opacity:1; }
    .container { max-width: 1100px; margin: 0 auto; padding: 0 1.5rem; }
    section { padding: 3rem 0; border-bottom: 1px solid #f3f4f6; }
    section:last-child { border-bottom: none; }
    h2 { font-size:1.75rem; font-weight:700; margin-bottom:1.5rem; color:var(--primary); }
    .gallery { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:1rem; }
    .gallery-img { width:100%; height:200px; object-fit:cover; border-radius:0.75rem; }
    .products { display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:1.5rem; }
    .product-card { border:1px solid #e5e7eb; border-radius:1rem; overflow:hidden; transition: box-shadow .2s; }
    .product-card:hover { box-shadow: 0 10px 25px rgba(0,0,0,0.08); }
    .product-img { width:100%; height:180px; object-fit:cover; }
    .product-body { padding:1.25rem; }
    .product-body h3 { font-weight:700; font-size:1.1rem; margin-bottom:0.375rem; }
    .desc { font-size:0.875rem; color:#6b7280; margin-bottom:0.75rem; }
    .price { font-size:1.125rem; font-weight:800; color:var(--primary); margin:0.5rem 0; }
    .product-actions { display:flex; gap:0.5rem; margin-top:0.75rem; flex-wrap:wrap; }
    .btn { padding:0.5rem 1.25rem; border-radius:0.5rem; font-size:0.875rem; font-weight:600; text-decoration:none; cursor:pointer; }
    .btn-primary { background:var(--primary); color:white; }
    .btn-outline { border:2px solid var(--primary); color:var(--primary); }
    .hours-table { width:100%; border-collapse:collapse; }
    .hours-table td { padding:0.75rem 0.5rem; border-bottom:1px solid #f3f4f6; font-size:0.9375rem; }
    .hours-table td:first-child { font-weight:600; width:60px; }
    .contact-grid { display:grid; grid-template-columns:1fr 1fr; gap:2rem; }
    @media(max-width:640px){ .contact-grid { grid-template-columns:1fr; } }
    .contact-info p { padding:0.5rem 0; font-size:0.9375rem; }
    .map-wrap { border-radius:0.75rem; overflow:hidden; margin-top:1rem; }
    .badges { display:flex; flex-wrap:wrap; gap:0.625rem; margin-top:1rem; }
    .badge { padding:0.375rem 0.875rem; border-radius:9999px; font-size:0.8rem; font-weight:600; text-decoration:none; }
    .badge-upi { background:#fef3c7; color:#92400e; }
    .badge-cod { background:#d1fae5; color:#065f46; }
    .badge-rzp { background:#ede9fe; color:#5b21b6; }
    .badge-stripe { background:#dbeafe; color:#1e40af; }
    .booking-links { margin-top:1.25rem; display:flex; flex-direction:column; gap:0.5rem; }
    .booking-links a { font-size:0.9375rem; }
    footer { background:#111827; color:#d1d5db; text-align:center; padding:2.5rem 1.5rem; }
    footer .social { display:flex; gap:1rem; justify-content:center; margin-bottom:1rem; }
    footer .social a { color:#9ca3af; text-decoration:none; font-size:0.875rem; }
  </style>
</head>
<body>
  <header class="hero">
    ${business.logo_url ? `<img src="${business.logo_url}" alt="${business.name}" class="logo">` : ""}
    <h1>${business.name}</h1>
    <p class="subtitle">${business.type} &bull; ${business.city}, ${business.country}</p>
    <p class="phone">📞 <a href="tel:${business.phone}" style="color:rgba(255,255,255,0.85)">${business.phone}</a></p>
    ${business.cover_image_url && !business.logo_url ? `<img src="${business.cover_image_url}" alt="" style="width:100%;max-height:300px;object-fit:cover;position:absolute;top:0;left:0;opacity:0.2;z-index:0;">` : ""}
  </header>

  <div class="container">
    ${galleryHtml ? `<section><h2>Gallery</h2><div class="gallery">${galleryHtml}</div></section>` : ""}

    ${business.products.length > 0 ? `<section><h2>Our Offerings</h2><div class="products">${productsHtml}</div></section>` : ""}

    <section>
      <h2>Business Hours</h2>
      <table class="hours-table">${hoursHtml}</table>
    </section>

    <section>
      <h2>Find Us</h2>
      <div class="contact-grid">
        <div class="contact-info">
          <p>📍 ${business.address_line}, ${business.street}</p>
          <p>${business.city} - ${business.postal_code}, ${business.country}</p>
          <p>📞 <a href="tel:${business.phone}">${business.phone}</a></p>
          ${business.email ? `<p>✉️ <a href="mailto:${business.email}">${business.email}</a></p>` : ""}
          ${business.website_url ? `<p>🌐 <a href="${business.website_url}" target="_blank">Website</a></p>` : ""}
          ${business.geo_lat && business.geo_lng ? `<p style="margin-top:1rem;"><a href="https://maps.google.com/?q=${business.geo_lat},${business.geo_lng}" target="_blank" class="btn btn-outline">Get Directions →</a></p>` : ""}
        </div>
        ${(business.google_place_id || (business.geo_lat && business.geo_lng)) ? `
        <div>
          <div class="map-wrap">
            <iframe width="100%" height="280" style="border:0" loading="lazy" allowfullscreen
              src="https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=${business.google_place_id ? `place_id:${business.google_place_id}` : `${business.geo_lat},${business.geo_lng}`}">
            </iframe>
          </div>
        </div>` : ""}
      </div>
    </section>

    <section>
      <h2>Payments & Booking</h2>
      <div class="badges">
        ${paymentOptions.accepts_cod ? `<span class="badge badge-cod">💵 Cash on Delivery</span>` : ""}
        ${paymentOptions.accepts_upi ? `<span class="badge badge-upi">📱 UPI${paymentOptions.upi_id ? ` · ${paymentOptions.upi_id}` : ""}</span>` : ""}
        ${paymentOptions.razorpay_link ? `<a href="${paymentOptions.razorpay_link}" target="_blank" class="badge badge-rzp">💳 Razorpay</a>` : ""}
        ${paymentOptions.stripe_payment_link ? `<a href="${paymentOptions.stripe_payment_link}" target="_blank" class="badge badge-stripe">💳 Stripe</a>` : ""}
      </div>
      <div class="booking-links">
        ${business.reservation_link ? `<a href="${business.reservation_link}" target="_blank">🪑 Reserve / Enquire</a>` : ""}
        ${business.appointment_link ? `<a href="${business.appointment_link}" target="_blank">📅 Book an Appointment</a>` : ""}
      </div>
    </section>
  </div>

  <footer>
    <div class="social">
      ${social.instagram ? `<a href="${social.instagram}" target="_blank">Instagram</a>` : ""}
      ${social.facebook ? `<a href="${social.facebook}" target="_blank">Facebook</a>` : ""}
      ${social.twitter ? `<a href="${social.twitter}" target="_blank">Twitter</a>` : ""}
      ${social.whatsapp ? `<a href="${social.whatsapp}" target="_blank">WhatsApp</a>` : ""}
    </div>
    <p>&copy; ${new Date().getFullYear()} ${business.name}. All rights reserved.</p>
    <p style="margin-top:0.5rem;font-size:0.75rem;opacity:0.5;">Built with LocalBiz Site Builder</p>
  </footer>
</body>
</html>`;

  // Use archiver to create ZIP
  const { default: archiver } = await import("archiver");
  const { Readable } = await import("stream");

  const chunks: Buffer[] = [];
  const archive = archiver("zip", { zlib: { level: 9 } });
  archive.on("data", (chunk: Buffer) => chunks.push(chunk));
  const ready = new Promise<void>((resolve, reject) => {
    archive.on("end", resolve);
    archive.on("error", reject);
  });

  archive.append(html, { name: "index.html" });
  archive.append(`# ${business.name} - Static Site\n\nOpen index.html in a browser or deploy to Vercel/Netlify.\n\n## Quick Deploy\n\`\`\`\nnpx vercel\n\`\`\`\n`, { name: "README.md" });
  archive.finalize();
  await ready;

  const buffer = Buffer.concat(chunks);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${params.slug}-site.zip"`,
    },
  });
}
