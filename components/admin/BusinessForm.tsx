"use client";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BusinessFormSchema, type BusinessFormData } from "@/lib/schemas/business";
import { generateSlug } from "@/lib/utils/slugify";
import ImageUpload, { GalleryUpload } from "./ImageUpload";
import WorkingHoursEditor from "./WorkingHoursEditor";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import {
  Store, MapPin, Clock, Package, Image, Link2, CreditCard, Search, Palette, Globe, 
  ChevronRight, Save, Eye, ExternalLink, Download
} from "lucide-react";

const TABS = [
  { id: "general", label: "General", icon: Store },
  { id: "location", label: "Location & Map", icon: MapPin },
  { id: "hours", label: "Hours", icon: Clock },
  { id: "media", label: "Media", icon: Image },
  { id: "links", label: "Links", icon: Link2 },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "seo", label: "SEO", icon: Search },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "publish", label: "Publish", icon: Globe },
];

const CATEGORIES = ["restaurant", "salon", "clinic", "retail", "services", "other"];
const LAYOUT_VARIANTS = ["Classic", "Modern", "Compact"];
const FONT_OPTIONS = ["Playfair Display", "Cormorant Garamond", "Lato", "Merriweather", "Oswald", "Raleway", "Nunito", "Poppins"];

const DEFAULT_HOURS = {
  timezone: "Asia/Kolkata",
  days: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => ({ day, open: "09:00", close: "18:00", closed: false })),
};

const DEFAULT_PAYMENT = { accepts_cod: true, accepts_upi: false, upi_id: "", razorpay_link: "", stripe_payment_link: "" };
const DEFAULT_SOCIAL = { facebook: "", instagram: "", whatsapp: "", twitter: "" };
const DEFAULT_THEME = { primary: "#6366f1", secondary: "#f0f9ff", font: "Poppins", layoutVariant: "Classic" as const, showStreetView: false };

interface BusinessFormProps {
  business?: any;
}

export default function BusinessForm({ business }: BusinessFormProps) {
  const router = useRouter();
  const [tab, setTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const isEdit = !!business;

  const { register, control, handleSubmit, watch, setValue, getValues, formState: { errors } } = useForm<BusinessFormData>({
    resolver: zodResolver(BusinessFormSchema),
    defaultValues: business ? {
      ...business,
      geo_lat: business.geo_lat ?? undefined,
      geo_lng: business.geo_lng ?? undefined,
      working_hours: business.working_hours ?? DEFAULT_HOURS,
      payment_options: business.payment_options ?? DEFAULT_PAYMENT,
      social: business.social ?? DEFAULT_SOCIAL,
      theme: business.theme ?? DEFAULT_THEME,
      gallery_urls: business.gallery_urls ?? [],
      seo_keywords: business.seo_keywords ?? [],
    } : {
      name: "", slug: "", category: "restaurant" as const, type: "", phone: "", email: "",
      website_url: "", address_line: "", city: "", street: "", postal_code: "", country: "India",
      gallery_urls: [], working_hours: DEFAULT_HOURS, payment_options: DEFAULT_PAYMENT,
      seo_keywords: [], social: DEFAULT_SOCIAL, theme: DEFAULT_THEME, published: false,
    },
  });

  const watchedName = watch("name");

  // Auto-generate slug
  useEffect(() => {
    if (!isEdit && watchedName) {
      setValue("slug", generateSlug(watchedName));
    }
  }, [watchedName, isEdit]);

  const onSubmit = async (data: BusinessFormData) => {
    setSaving(true);
    try {
      const url = isEdit ? `/api/businesses/${business.id}` : "/api/businesses";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Save failed");
      toast({ title: isEdit ? "Business updated!" : "Business created!" });
      if (!isEdit) router.push(`/businesses/${result.id}`);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const paymentOptions = watch("payment_options");
  const theme = watch("theme");
  const [keywordInput, setKeywordInput] = useState("");
  const keywords = watch("seo_keywords") ?? [];

  const addKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setValue("seo_keywords", [...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const removeKeyword = (k: string) => setValue("seo_keywords", keywords.filter((kw) => kw !== k));

  const InputField = ({ label, name, placeholder, type = "text", required = false }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        {...register(name)}
        type={type}
        placeholder={placeholder}
        className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors[name as keyof BusinessFormData] ? "border-red-400" : "border-gray-200"}`}
      />
      {errors[name as keyof BusinessFormData] && (
        <p className="text-red-500 text-xs mt-1">{(errors[name as keyof BusinessFormData] as any)?.message}</p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Header Actions */}
      {isEdit && (
        <div className="flex items-center gap-3 mb-6 p-4 bg-white rounded-xl border border-gray-100">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-500">Public URL</p>
            <a href={`/b/${business.slug}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-indigo-600 text-sm font-medium hover:underline">
              /b/{business.slug} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <a href={`/api/export/${business.slug}`} className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            <Download className="w-4 h-4" /> Download ZIP
          </a>
          <a href={`/b/${business.slug}`} target="_blank" rel="noopener" className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            <Eye className="w-4 h-4" /> Preview
          </a>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 overflow-x-auto">
          <div className="flex min-w-max">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                    tab === t.id ? "border-indigo-500 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6">
          {/* GENERAL TAB */}
          {tab === "general" && (
            <div className="space-y-5 max-w-2xl">
              <InputField label="Business Name" name="name" placeholder="Shree Sai Veg Restaurant" required />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Slug (URL) <span className="text-red-500">*</span></label>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
                  <span className="px-3 py-2.5 bg-gray-50 text-gray-400 text-sm border-r border-gray-200">/b/</span>
                  <input {...register("slug")} className="flex-1 px-3 py-2.5 text-sm focus:outline-none" />
                </div>
                {errors.slug && <p className="text-red-500 text-xs mt-1">{errors.slug.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category <span className="text-red-500">*</span></label>
                  <select {...register("category")} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white capitalize">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
                <InputField label="Type" name="type" placeholder="Pure Veg Restaurant" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Phone" name="phone" placeholder="+91 98765 43210" required />
                <InputField label="Email" name="email" type="email" placeholder="info@business.com" />
              </div>
              <InputField label="Website URL" name="website_url" placeholder="https://mybusiness.com" />
            </div>
          )}

          {/* LOCATION TAB */}
          {tab === "location" && (
            <div className="space-y-5 max-w-2xl">
              <InputField label="Address Line" name="address_line" placeholder="12, Alkapuri Society" required />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Street" name="street" placeholder="Race Course Road" required />
                <InputField label="City" name="city" placeholder="Vadodara" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Postal Code" name="postal_code" placeholder="390007" required />
                <InputField label="Country" name="country" placeholder="India" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Latitude" name="geo_lat" type="number" placeholder="22.3119" />
                <InputField label="Longitude" name="geo_lng" type="number" placeholder="73.1723" />
              </div>
              <InputField label="Google Place ID" name="google_place_id" placeholder="ChIJ..." />
              <InputField label="Location ID (internal)" name="location_id" placeholder="Optional internal ID" />

              <div className="p-4 bg-indigo-50 rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                  <Controller
                    name="theme.showStreetView"
                    control={control}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(!field.value)}
                        className={`relative inline-flex h-6 w-11 rounded-full transition ${field.value ? "bg-indigo-600" : "bg-gray-300"}`}
                      >
                        <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transform transition mt-1 ${field.value ? "translate-x-6" : "translate-x-1"}`} />
                      </button>
                    )}
                  />
                  <div>
                    <span className="font-medium text-gray-900 text-sm">Show Street View on public page</span>
                    <p className="text-xs text-gray-500 mt-0.5">Requires Google Place ID or lat/lng</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* HOURS TAB */}
          {tab === "hours" && (
            <Controller
              name="working_hours"
              control={control}
              render={({ field }) => (
                <WorkingHoursEditor value={field.value as any} onChange={field.onChange} />
              )}
            />
          )}

          {/* MEDIA TAB */}
          {tab === "media" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
                <Controller
                  name="logo_url"
                  control={control}
                  render={({ field }) => (
                    <ImageUpload value={field.value ?? ""} onChange={field.onChange} label="Upload Logo" folder="localbiz/logos" />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
                <Controller
                  name="cover_image_url"
                  control={control}
                  render={({ field }) => (
                    <ImageUpload value={field.value ?? ""} onChange={field.onChange} label="Upload Cover" folder="localbiz/covers" />
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gallery</label>
                <Controller
                  name="gallery_urls"
                  control={control}
                  render={({ field }) => (
                    <GalleryUpload value={field.value ?? []} onChange={field.onChange} folder="localbiz/gallery" />
                  )}
                />
              </div>
            </div>
          )}

          {/* LINKS TAB */}
          {tab === "links" && (
            <div className="space-y-5 max-w-2xl">
              <InputField label="Reservation / Inquiry Link" name="reservation_link" placeholder="https://wa.me/91..." />
              <InputField label="Appointment Booking Link" name="appointment_link" placeholder="https://calendly.com/..." />
              <InputField label="Product Booking Link" name="product_booking_link" placeholder="https://..." />
              <hr className="border-gray-100" />
              <h3 className="font-semibold text-gray-800">Social Media</h3>
              <InputField label="Facebook" name="social.facebook" placeholder="https://facebook.com/..." />
              <InputField label="Instagram" name="social.instagram" placeholder="https://instagram.com/..." />
              <InputField label="WhatsApp" name="social.whatsapp" placeholder="https://wa.me/91..." />
              <InputField label="Twitter / X" name="social.twitter" placeholder="https://twitter.com/..." />
            </div>
          )}

          {/* PAYMENT TAB */}
          {tab === "payment" && (
            <div className="space-y-5 max-w-2xl">
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" {...register("payment_options.accepts_cod")} className="w-4 h-4 rounded text-indigo-600" />
                  <div>
                    <span className="font-medium text-gray-800 text-sm">Cash on Delivery</span>
                    <p className="text-xs text-gray-500">Accept cash payments</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" {...register("payment_options.accepts_upi")} className="w-4 h-4 rounded text-indigo-600" />
                  <div>
                    <span className="font-medium text-gray-800 text-sm">UPI Payment</span>
                    <p className="text-xs text-gray-500">Accept UPI transfers</p>
                  </div>
                </label>
              </div>
              {paymentOptions?.accepts_upi && (
                <InputField label="UPI ID" name="payment_options.upi_id" placeholder="business@upi" required />
              )}
              <InputField label="Razorpay Payment Link" name="payment_options.razorpay_link" placeholder="https://rzp.io/l/..." />
              <InputField label="Stripe Payment Link (fallback)" name="payment_options.stripe_payment_link" placeholder="https://buy.stripe.com/..." />
            </div>
          )}

          {/* SEO TAB */}
          {tab === "seo" && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">SEO Title <span className="text-gray-400">(max 60 chars)</span></label>
                <input {...register("seo_title")} maxLength={60} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <p className="text-xs text-gray-400 mt-1">{watch("seo_title")?.length ?? 0}/60</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Description <span className="text-gray-400">(max 160 chars)</span></label>
                <textarea {...register("seo_description")} maxLength={160} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                <p className="text-xs text-gray-400 mt-1">{watch("seo_description")?.length ?? 0}/160</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Keywords</label>
                <div className="flex gap-2 mb-2">
                  <input
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addKeyword(); } }}
                    placeholder="Type keyword and press Enter"
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button type="button" onClick={addKeyword} className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((k) => (
                    <span key={k} className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                      {k}
                      <button type="button" onClick={() => removeKeyword(k)} className="hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <InputField label="Google Site Verification" name="google_site_verification" placeholder="Meta tag value" />
            </div>
          )}

          {/* THEME TAB */}
          {tab === "theme" && (
            <div className="space-y-5 max-w-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Primary Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" {...register("theme.primary")} className="w-10 h-10 rounded cursor-pointer border border-gray-200" />
                    <input {...register("theme.primary")} placeholder="#6366f1" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Secondary Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" {...register("theme.secondary")} className="w-10 h-10 rounded cursor-pointer border border-gray-200" />
                    <input {...register("theme.secondary")} placeholder="#f0f9ff" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Font</label>
                <select {...register("theme.font")} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                  {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Layout Variant</label>
                <div className="flex gap-3">
                  {LAYOUT_VARIANTS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setValue("theme.layoutVariant", v as any)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border-2 transition ${theme?.layoutVariant === v ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              {/* Preview */}
              <div className="p-4 rounded-xl border border-gray-200">
                <p className="text-xs text-gray-500 mb-3">Preview</p>
                <div className="p-3 rounded-lg text-white text-sm font-medium text-center" style={{ backgroundColor: theme?.primary ?? "#6366f1", fontFamily: theme?.font }}>
                  {watch("name") || "Business Name"}
                </div>
                <div className="p-3 mt-2 rounded-lg text-sm text-center" style={{ backgroundColor: theme?.secondary ?? "#f0f9ff", fontFamily: theme?.font }}>
                  <span style={{ color: theme?.primary ?? "#6366f1", fontWeight: 600 }}>Book Now</span>
                </div>
              </div>
            </div>
          )}

          {/* PUBLISH TAB */}
          {tab === "publish" && (
            <div className="max-w-lg space-y-6">
              <div className="p-5 border-2 border-dashed border-gray-200 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">Publish Status</h3>
                    <p className="text-sm text-gray-500">Make this business publicly visible</p>
                  </div>
                  <Controller
                    name="published"
                    control={control}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(!field.value)}
                        className={`relative inline-flex h-7 w-14 rounded-full transition ${field.value ? "bg-green-500" : "bg-gray-300"}`}
                      >
                        <span className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition mt-1 ${field.value ? "translate-x-8" : "translate-x-1"}`} />
                      </button>
                    )}
                  />
                </div>
                <div className={`text-sm px-3 py-2 rounded-lg ${watch("published") ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-500"}`}>
                  {watch("published") ? "✅ Published – visible to the public" : "📝 Draft – only admins can see this"}
                </div>
              </div>

              {isEdit && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Export</h3>
                  <p className="text-sm text-gray-500">Download a static HTML export of the public page.</p>
                  <a
                    href={`/api/export/${business.slug}`}
                    className="flex items-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition w-fit"
                  >
                    <Download className="w-4 h-4" /> Download ZIP
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Save */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
          <button type="button" onClick={() => router.push("/businesses")} className="text-sm text-gray-500 hover:text-gray-700">
            ← Back to list
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Business"}
          </button>
        </div>
      </div>
    </form>
  );
}
