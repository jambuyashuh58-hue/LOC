import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const schema = z.object({
  businessId: z.string(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().min(10),
});

// Simple in-memory rate limit
const rateLimitMap = new Map<string, number[]>();

function rateLimit(ip: string, max = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= max) return false;
  rateLimitMap.set(ip, [...timestamps, now]);
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const data = schema.parse(body);

    const business = await prisma.business.findUnique({
      where: { id: data.businessId },
      select: { email: true, name: true },
    });

    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    // If Resend is configured
    if (process.env.RESEND_API_KEY && business.email) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "LocalBiz <noreply@localbiz.dev>",
          to: business.email,
          subject: `New inquiry from ${data.name} via LocalBiz`,
          html: `
            <h2>New Inquiry for ${business.name}</h2>
            <p><strong>Name:</strong> ${data.name}</p>
            <p><strong>Email:</strong> ${data.email}</p>
            ${data.phone ? `<p><strong>Phone:</strong> ${data.phone}</p>` : ""}
            <p><strong>Message:</strong></p>
            <p>${data.message.replace(/\n/g, "<br>")}</p>
          `,
        });
      } catch (emailErr) {
        console.error("Email send failed:", emailErr);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
