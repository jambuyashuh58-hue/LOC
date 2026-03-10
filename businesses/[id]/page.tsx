import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import BusinessEditPage from "@/components/admin/BusinessEditPage";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const biz = await prisma.business.findUnique({ where: { id: params.id }, select: { name: true } });
  return { title: biz ? `Edit: ${biz.name} | LocalBiz Builder` : "Not Found" };
}

export default async function BusinessPage({ params }: { params: { id: string } }) {
  const business = await prisma.business.findUnique({
    where: { id: params.id },
    include: { products: { orderBy: { createdAt: "asc" } } },
  });
  if (!business) notFound();
  return <BusinessEditPage business={JSON.parse(JSON.stringify(business))} />;
}
