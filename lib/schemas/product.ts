import { z } from "zod";

export const ProductFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 chars").max(100),
  description: z.string().optional().or(z.literal("")),
  price: z.number().min(0).optional().nullable(),
  currency: z.string().default("INR"),
  image_url: z.string().optional().or(z.literal("")),
  active: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
  payment_link: z.string().url().optional().or(z.literal("")),
});

export type ProductFormData = z.infer<typeof ProductFormSchema>;
