/**
 * CLI script to export a static site for a given slug
 * Usage: npx tsx scripts/export-site.ts <slug>
 */
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  const slug = process.argv[2];
  if (!slug) {
    console.error("Usage: tsx scripts/export-site.ts <slug>");
    process.exit(1);
  }

  const business = await prisma.business.findUnique({
    where: { slug },
    include: { products: { where: { active: true } } },
  });

  if (!business) {
    console.error(`Business with slug "${slug}" not found.`);
    process.exit(1);
  }

  const exportDir = path.join(process.cwd(), "exports", slug);
  fs.mkdirSync(exportDir, { recursive: true });

  // Fetch static export from API
  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const res = await fetch(`${siteUrl}/api/export/${slug}`, {
    headers: { Cookie: `next-auth.session-token=dummy` },
  });

  if (!res.ok) {
    console.error("Export API returned error:", await res.text());
    process.exit(1);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  const outPath = path.join(exportDir, `${slug}-site.zip`);
  fs.writeFileSync(outPath, buffer);

  console.log(`✅ Exported to: ${outPath}`);
  await prisma.$disconnect();
}

main().catch(console.error);
