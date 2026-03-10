"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  message: z.string().min(10, "Please write at least 10 characters"),
});

type FormData = z.infer<typeof schema>;

interface Props {
  businessId: string;
  businessName: string;
  primaryColor: string;
  hasEmail: boolean;
  reservationLink?: string;
}

export default function ContactForm({ businessId, businessName, primaryColor, hasEmail, reservationLink }: Props) {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    if (!hasEmail && reservationLink) {
      window.open(reservationLink, "_blank");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, businessId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Failed to send message");
      setSent(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <section className="py-12 border-t border-gray-100">
        <div className="text-center py-8 bg-green-50 rounded-2xl">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-bold text-gray-900 text-xl mb-2">Message Sent!</h3>
          <p className="text-gray-500">We'll get back to you shortly.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 border-t border-gray-100">
      <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>Send an Inquiry</h2>
      <div className="max-w-lg">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <input {...register("name")} placeholder="Your Name *" className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition ${errors.name ? "border-red-300 focus:ring-red-500" : "border-gray-200 focus:ring-indigo-500"}`} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <input {...register("email")} type="email" placeholder="Email Address *" className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition ${errors.email ? "border-red-300 focus:ring-red-500" : "border-gray-200 focus:ring-indigo-500"}`} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
          </div>
          <input {...register("phone")} placeholder="Phone (optional)" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <div>
            <textarea {...register("message")} rows={4} placeholder="Your message..." className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition resize-none ${errors.message ? "border-red-300 focus:ring-red-500" : "border-gray-200 focus:ring-indigo-500"}`} />
            {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-3 text-white font-bold rounded-xl transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            <Send className="w-4 h-4" />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </section>
  );
}
