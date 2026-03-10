import { z } from "zod";

export const WorkingHoursDaySchema = z.object({
  day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
  open: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  close: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  closed: z.boolean().optional(),
});

export const WorkingHoursSchema = z.object({
  timezone: z.string().min(1),
  days: z.array(WorkingHoursDaySchema),
});

export const PaymentOptionsSchema = z.object({
  accepts_cod: z.boolean(),
  accepts_upi: z.boolean(),
  upi_id: z.string().optional(),
  razorpay_link: z.string().url().optional().or(z.literal("")),
  stripe_payment_link: z.string().url().optional().or(z.literal("")),
}).refine(
  (data) => !data.accepts_upi || !!data.upi_id,
  { message: "UPI ID is required when UPI is enabled", path: ["upi_id"] }
);

export const SocialSchema = z.object({
  facebook: z.string().url().optional().or(z.literal("")),
  instagram: z.string().url().optional().or(z.literal("")),
  whatsapp: z.string().optional().or(z.literal("")),
  twitter: z.string().url().optional().or(z.literal("")),
});

export const ThemeSchema = z.object({
  primary: z.string().default("#6366f1"),
  secondary: z.string().default("#f0f9ff"),
  font: z.string().default("Inter"),
  layoutVariant: z.enum(["Classic", "Modern", "Compact"]).default("Classic"),
  showStreetView: z.boolean().default(false),
});

export const BusinessFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  category: z.enum(["restaurant", "salon", "clinic", "retail", "services", "other"]),
  type: z.string().min(2, "Type is required").max(100),
  phone: z.string().min(7, "Valid phone required").max(20),
  email: z.string().email().optional().or(z.literal("")),
  website_url: z.string().url().optional().or(z.literal("")),
  address_line: z.string().min(3, "Address required"),
  city: z.string().min(2, "City required"),
  street: z.string().min(2, "Street required"),
  postal_code: z.string().min(4, "Postal code required"),
  country: z.string().default("India"),
  geo_lat: z.number().optional().nullable(),
  geo_lng: z.number().optional().nullable(),
  google_place_id: z.string().optional().or(z.literal("")),
  location_id: z.string().optional().or(z.literal("")),
  logo_url: z.string().optional().or(z.literal("")),
  cover_image_url: z.string().optional().or(z.literal("")),
  gallery_urls: z.array(z.string()).default([]),
  working_hours: WorkingHoursSchema,
  reservation_link: z.string().url().optional().or(z.literal("")),
  appointment_link: z.string().url().optional().or(z.literal("")),
  product_booking_link: z.string().url().optional().or(z.literal("")),
  payment_options: PaymentOptionsSchema,
  seo_title: z.string().max(60).optional().or(z.literal("")),
  seo_description: z.string().max(160).optional().or(z.literal("")),
  seo_keywords: z.array(z.string()).default([]),
  google_site_verification: z.string().optional().or(z.literal("")),
  social: SocialSchema,
  theme: ThemeSchema,
  published: z.boolean().default(false),
}).refine(
  (data) => {
    if (data.theme?.showStreetView) {
      return !!data.google_place_id || (!!data.geo_lat && !!data.geo_lng);
    }
    return true;
  },
  { message: "Street View requires a Google Place ID or lat/lng coordinates", path: ["google_place_id"] }
);

export type BusinessFormData = z.infer<typeof BusinessFormSchema>;
