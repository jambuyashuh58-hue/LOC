"use client";
import { useState } from "react";
import { getOpenStatus } from "@/lib/utils/open-now";
import ContactForm from "./ContactForm";
import {
  Phone, Mail, MapPin, Clock, ExternalLink, Globe, Instagram, Facebook, Twitter,
  MessageCircle, Calendar, ChevronRight, Map, Eye, ShoppingBag
} from "lucide-react";

interface Props {
  business: any;
}

const CURRENCY_SYMBOLS: Record<string, string> = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

export default function PublicBusinessPage({ business }: Props) {
  const [mapMode, setMapMode] = useState<"map" | "street">("map");
  const [galleryIdx, setGalleryIdx] = useState(0);

  const theme = business.theme ?? {};
  const paymentOptions = business.payment_options ?? {};
  const social = business.social ?? {};
  const workingHours = business.working_hours ?? {};
  const products = business.products ?? [];

  const primaryColor = theme.primary ?? "#6366f1";
  const secondaryColor = theme.secondary ?? "#f0f9ff";
  const fontFamily = theme.font ?? "system-ui";

  const openStatus = workingHours?.days?.length
    ? getOpenStatus(workingHours)
    : null;

  const hasMap = business.google_place_id || (business.geo_lat && business.geo_lng);
  const mapQuery = business.google_place_id
    ? `place_id:${business.google_place_id}`
    : `${business.geo_lat},${business.geo_lng}`;
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY ?? "";

  const mapEmbedUrl = hasMap
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${mapQuery}`
    : "";

  const streetViewUrl = hasMap
    ? business.google_place_id
      ? `https://www.google.com/maps/embed/v1/streetview?key=${mapsApiKey}&location=${mapQuery}&heading=210&pitch=10&fov=35`
      : `https://www.google.com/maps/embed/v1/streetview?key=${mapsApiKey}&location=${business.geo_lat},${business.geo_lng}`
    : "";

  const gmapsLink = business.geo_lat && business.geo_lng
    ? `https://maps.google.com/?q=${business.geo_lat},${business.geo_lng}`
    : business.google_place_id
    ? `https://www.google.com/maps/place/?q=place_id:${business.google_place_id}`
    : null;

  return (
    <div style={{ fontFamily }} className="min-h-screen bg-white">
      {/* Hero */}
      <header className="relative overflow-hidden" style={{ backgroundColor: primaryColor }}>
        {business.cover_image_url && (
          <div className="absolute inset-0">
            <img src={business.cover_image_url} alt="" className="w-full h-full object-cover opacity-20" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, ${primaryColor}cc, ${primaryColor})` }} />
          </div>
        )}
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center">
          {business.logo_url && (
            <div className="mb-6 flex justify-center">
              <img
                src={business.logo_url}
                alt={`${business.name} logo`}
                className="w-24 h-24 rounded-2xl object-cover shadow-2xl ring-4 ring-white/20"
              />
            </div>
          )}
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily }}>
            {business.name}
          </h1>
          <p className="text-white/80 text-lg mb-2">
            {business.type} &bull; {business.city}, {business.country}
          </p>
          <a href={`tel:${business.phone}`} className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm transition mt-1">
            <Phone className="w-4 h-4" />
            {business.phone}
          </a>

          {/* Open Status */}
          {openStatus && (
            <div className="mt-4 inline-flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold ${
                openStatus.isOpen ? "bg-green-500 text-white" : "bg-black/30 text-white/80"
              }`}>
                <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? "bg-white animate-pulse" : "bg-white/50"}`} />
                {openStatus.label}
              </span>
              {openStatus.nextChange && (
                <span className="text-white/60 text-xs">{openStatus.nextChange}</span>
              )}
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            {business.reservation_link && (
              <a href={business.reservation_link} target="_blank" rel="noopener"
                className="px-6 py-3 bg-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl transition"
                style={{ color: primaryColor }}>
                Reserve a Table
              </a>
            )}
            {business.appointment_link && (
              <a href={business.appointment_link} target="_blank" rel="noopener"
                className="px-6 py-3 bg-white/10 backdrop-blur border border-white/30 text-white text-sm font-bold rounded-xl hover:bg-white/20 transition">
                Book Appointment
              </a>
            )}
            {paymentOptions.razorpay_link && (
              <a href={paymentOptions.razorpay_link} target="_blank" rel="noopener"
                className="px-6 py-3 bg-white/10 backdrop-blur border border-white/30 text-white text-sm font-bold rounded-xl hover:bg-white/20 transition">
                Pay Now
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6">
        {/* Gallery */}
        {business.gallery_urls?.length > 0 && (
          <section className="py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ color: primaryColor }}>Gallery</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {business.gallery_urls.map((url: string, idx: number) => (
                <img
                  key={idx}
                  src={url}
                  alt={`${business.name} gallery`}
                  className="w-full h-48 object-cover rounded-xl hover:scale-[1.02] transition cursor-pointer"
                  onClick={() => setGalleryIdx(idx)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Products */}
        {products.length > 0 && (
          <section className="py-12 border-t border-gray-100">
            <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>
              {business.category === "salon" ? "Services" : business.category === "restaurant" ? "Menu" : "Products & Services"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p: any) => (
                <div key={p.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition group">
                  {p.image_url && (
                    <div className="overflow-hidden h-48">
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-bold text-gray-900 text-base mb-1">{p.name}</h3>
                    {p.description && (
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">{p.description}</p>
                    )}
                    {p.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {p.tags.map((tag: string) => (
                          <span key={tag} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      {p.price && (
                        <span className="text-xl font-bold" style={{ color: primaryColor }}>
                          {CURRENCY_SYMBOLS[p.currency] ?? p.currency}{Number(p.price).toFixed(0)}
                        </span>
                      )}
                      <div className="flex gap-2 ml-auto">
                        {p.payment_link && (
                          <a href={p.payment_link} target="_blank" rel="noopener"
                            className="px-4 py-2 text-sm font-bold text-white rounded-xl transition hover:opacity-90"
                            style={{ backgroundColor: primaryColor }}>
                            Pay Now
                          </a>
                        )}
                        {business.product_booking_link && !p.payment_link && (
                          <a href={business.product_booking_link} target="_blank" rel="noopener"
                            className="px-4 py-2 text-sm font-bold rounded-xl border-2 transition hover:opacity-90"
                            style={{ borderColor: primaryColor, color: primaryColor }}>
                            Book Now
                          </a>
                        )}
                        {business.product_booking_link && p.payment_link && (
                          <a href={business.product_booking_link} target="_blank" rel="noopener"
                            className="px-3 py-2 text-xs font-bold rounded-xl border-2 transition hover:opacity-90"
                            style={{ borderColor: primaryColor, color: primaryColor }}>
                            Book
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Working Hours */}
        {workingHours?.days?.length > 0 && (
          <section className="py-12 border-t border-gray-100">
            <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>Business Hours</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4 text-gray-700">
                  <Clock className="w-5 h-5" style={{ color: primaryColor }} />
                  <span className="text-sm text-gray-500">{workingHours.timezone}</span>
                </div>
                <table className="w-full">
                  <tbody>
                    {workingHours.days.map((d: any) => (
                      <tr key={d.day}>
                        <td className="py-1.5 pr-4 text-sm font-semibold text-gray-800 w-12">{d.day}</td>
                        <td className="py-1.5 text-sm text-gray-600">
                          {d.closed ? (
                            <span className="text-red-500 font-medium">Closed</span>
                          ) : (
                            <span>{d.open} – {d.close}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {openStatus && (
                <div className={`rounded-2xl p-5 flex flex-col justify-center items-center text-center ${openStatus.isOpen ? "bg-green-50" : "bg-gray-50"}`}>
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 ${openStatus.isOpen ? "bg-green-500" : "bg-gray-300"}`}>
                    <Clock className="w-7 h-7 text-white" />
                  </div>
                  <p className={`text-2xl font-bold ${openStatus.isOpen ? "text-green-700" : "text-gray-600"}`}>{openStatus.label}</p>
                  {openStatus.nextChange && <p className="text-sm text-gray-500 mt-1">{openStatus.nextChange}</p>}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Contact & Map */}
        <section className="py-12 border-t border-gray-100">
          <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>Find Us</h2>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl mt-0.5" style={{ backgroundColor: `${primaryColor}15` }}>
                  <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{business.address_line}</p>
                  <p className="text-gray-500 text-sm">{business.street}, {business.city} - {business.postal_code}</p>
                  <p className="text-gray-500 text-sm">{business.country}</p>
                </div>
              </div>
              <a href={`tel:${business.phone}`} className="flex items-center gap-3 group">
                <div className="p-2.5 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
                  <Phone className="w-5 h-5" style={{ color: primaryColor }} />
                </div>
                <span className="text-gray-700 group-hover:text-gray-900 font-medium">{business.phone}</span>
              </a>
              {business.email && (
                <a href={`mailto:${business.email}`} className="flex items-center gap-3 group">
                  <div className="p-2.5 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
                    <Mail className="w-5 h-5" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-gray-700 group-hover:text-gray-900 font-medium">{business.email}</span>
                </a>
              )}
              {business.website_url && (
                <a href={business.website_url} target="_blank" rel="noopener" className="flex items-center gap-3 group">
                  <div className="p-2.5 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
                    <Globe className="w-5 h-5" style={{ color: primaryColor }} />
                  </div>
                  <span className="text-gray-700 group-hover:text-gray-900 font-medium">Website</span>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                </a>
              )}
              {gmapsLink && (
                <a href={gmapsLink} target="_blank" rel="noopener"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition hover:opacity-90"
                  style={{ backgroundColor: primaryColor }}>
                  <Map className="w-4 h-4" />
                  Get Directions
                  <ChevronRight className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Map */}
            {hasMap && (
              <div>
                {theme.showStreetView && (
                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={() => setMapMode("map")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${mapMode === "map" ? "text-white" : "bg-gray-100 text-gray-600"}`}
                      style={mapMode === "map" ? { backgroundColor: primaryColor } : {}}
                    >
                      <Map className="w-4 h-4" /> Map
                    </button>
                    <button
                      onClick={() => setMapMode("street")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${mapMode === "street" ? "text-white" : "bg-gray-100 text-gray-600"}`}
                      style={mapMode === "street" ? { backgroundColor: primaryColor } : {}}
                    >
                      <Eye className="w-4 h-4" /> Street View
                    </button>
                  </div>
                )}
                <div className="rounded-2xl overflow-hidden h-64 shadow-sm">
                  <iframe
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={mapMode === "street" && theme.showStreetView ? streetViewUrl : mapEmbedUrl}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Payment & Booking */}
        <section className="py-12 border-t border-gray-100">
          <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>Payments & Booking</h2>
          <div className="flex flex-wrap gap-3 mb-6">
            {paymentOptions.accepts_cod && (
              <span className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-xl text-sm font-semibold">
                💵 Cash on Delivery
              </span>
            )}
            {paymentOptions.accepts_upi && (
              <span className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-800 rounded-xl text-sm font-semibold">
                📱 UPI{paymentOptions.upi_id ? ` · ${paymentOptions.upi_id}` : ""}
              </span>
            )}
            {paymentOptions.razorpay_link && (
              <a href={paymentOptions.razorpay_link} target="_blank" rel="noopener"
                className="flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-800 rounded-xl text-sm font-semibold hover:bg-violet-200 transition">
                💳 Pay via Razorpay <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {paymentOptions.stripe_payment_link && (
              <a href={paymentOptions.stripe_payment_link} target="_blank" rel="noopener"
                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-semibold hover:bg-blue-200 transition">
                💳 Pay via Stripe <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {business.reservation_link && (
              <a href={business.reservation_link} target="_blank" rel="noopener"
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold transition hover:opacity-90"
                style={{ backgroundColor: primaryColor }}>
                🪑 Reserve / Enquire
              </a>
            )}
            {business.appointment_link && (
              <a href={business.appointment_link} target="_blank" rel="noopener"
                className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 text-sm font-bold transition hover:opacity-90"
                style={{ borderColor: primaryColor, color: primaryColor }}>
                <Calendar className="w-4 h-4" />
                Book Appointment
              </a>
            )}
          </div>
        </section>

        {/* Contact Form */}
        {business.email || business.reservation_link ? (
          <ContactForm businessId={business.id} businessName={business.name} primaryColor={primaryColor} hasEmail={!!business.email} reservationLink={business.reservation_link} />
        ) : null}
      </div>

      {/* Footer */}
      <footer className="mt-16 py-10 border-t border-gray-100 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="font-bold text-gray-900">{business.name}</p>
              <p className="text-sm text-gray-500">{business.address_line}, {business.city}</p>
            </div>
            <div className="flex items-center gap-3">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener"
                  aria-label="Instagram"
                  className="p-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition text-pink-600">
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener"
                  aria-label="Facebook"
                  className="p-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition text-blue-600">
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} target="_blank" rel="noopener"
                  aria-label="Twitter"
                  className="p-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition text-sky-500">
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              {social.whatsapp && (
                <a href={social.whatsapp} target="_blank" rel="noopener"
                  aria-label="WhatsApp"
                  className="p-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition text-green-600">
                  <MessageCircle className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
          <div className="text-center mt-6 text-xs text-gray-400">
            © {new Date().getFullYear()} {business.name}. Built with{" "}
            <span className="font-semibold" style={{ color: primaryColor }}>LocalBiz Site Builder</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
