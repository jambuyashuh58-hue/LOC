import { generateSlug, ensureUniqueSlug } from "../lib/utils/slugify";
import { getOpenStatus } from "../lib/utils/open-now";

// ----- SLUGIFY TESTS -----
describe("generateSlug", () => {
  test("converts to lowercase", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
  });

  test("removes special characters", () => {
    expect(generateSlug("Shree Sai's Veg Restaurant!")).toBe("shree-sais-veg-restaurant");
  });

  test("collapses multiple spaces", () => {
    expect(generateSlug("Urban  Cut   Salon")).toBe("urban-cut-salon");
  });

  test("handles Indian names", () => {
    expect(generateSlug("Rajesh & Sons")).toBe("rajesh-and-sons");
  });

  test("returns empty string for empty input", () => {
    expect(generateSlug("")).toBe("");
  });
});

describe("ensureUniqueSlug", () => {
  test("returns base slug when not taken", () => {
    expect(ensureUniqueSlug("my-biz", [])).toBe("my-biz");
  });

  test("appends counter when slug is taken", () => {
    expect(ensureUniqueSlug("my-biz", ["my-biz"])).toBe("my-biz-1");
  });

  test("increments counter until unique", () => {
    expect(ensureUniqueSlug("my-biz", ["my-biz", "my-biz-1", "my-biz-2"])).toBe("my-biz-3");
  });
});

// ----- OPEN STATUS TESTS -----
const makeHours = (timezone = "Asia/Kolkata") => ({
  timezone,
  days: [
    { day: "Mon", open: "09:00", close: "18:00" },
    { day: "Tue", open: "09:00", close: "18:00" },
    { day: "Wed", open: "09:00", close: "18:00" },
    { day: "Thu", open: "09:00", close: "18:00" },
    { day: "Fri", open: "09:00", close: "18:00" },
    { day: "Sat", open: "10:00", close: "20:00" },
    { day: "Sun", open: "10:00", close: "20:00", closed: true },
  ],
});

describe("getOpenStatus", () => {
  test("returns an object with isOpen boolean and label string", () => {
    const status = getOpenStatus(makeHours());
    expect(typeof status.isOpen).toBe("boolean");
    expect(typeof status.label).toBe("string");
  });

  test("returns closed for closed day", () => {
    // Make all days closed
    const hours = {
      timezone: "Asia/Kolkata",
      days: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => ({
        day, open: "09:00", close: "18:00", closed: true,
      })),
    };
    const status = getOpenStatus(hours);
    expect(status.isOpen).toBe(false);
    expect(status.label).toMatch(/closed/i);
  });

  test("handles invalid/empty working hours gracefully", () => {
    const status = getOpenStatus({ timezone: "Asia/Kolkata", days: [] });
    expect(typeof status.isOpen).toBe("boolean");
  });

  test("returns label for different timezones", () => {
    const statusIST = getOpenStatus(makeHours("Asia/Kolkata"));
    const statusUTC = getOpenStatus(makeHours("UTC"));
    expect(typeof statusIST.label).toBe("string");
    expect(typeof statusUTC.label).toBe("string");
  });

  test("nextChange is string when present", () => {
    const status = getOpenStatus(makeHours());
    if (status.nextChange) {
      expect(typeof status.nextChange).toBe("string");
    }
  });
});

// ----- SCHEMA VALIDATION TESTS -----
import { BusinessFormSchema } from "../lib/schemas/business";
import { ProductFormSchema } from "../lib/schemas/product";

describe("BusinessFormSchema", () => {
  const validBusiness = {
    name: "Test Biz",
    slug: "test-biz",
    category: "restaurant",
    type: "Veg Restaurant",
    phone: "+91 98765 43210",
    address_line: "123 Main St",
    city: "Mumbai",
    street: "Main Street",
    postal_code: "400001",
    country: "India",
    gallery_urls: [],
    working_hours: {
      timezone: "Asia/Kolkata",
      days: [{ day: "Mon", open: "09:00", close: "18:00" }],
    },
    payment_options: { accepts_cod: true, accepts_upi: false },
    seo_keywords: [],
    social: {},
    theme: { primary: "#6366f1", secondary: "#f0f9ff", font: "Inter", layoutVariant: "Classic", showStreetView: false },
    published: false,
  };

  test("accepts valid business", () => {
    expect(() => BusinessFormSchema.parse(validBusiness)).not.toThrow();
  });

  test("rejects short name", () => {
    expect(() => BusinessFormSchema.parse({ ...validBusiness, name: "A" })).toThrow();
  });

  test("rejects invalid category", () => {
    expect(() => BusinessFormSchema.parse({ ...validBusiness, category: "invalid" })).toThrow();
  });

  test("rejects street view without location data", () => {
    expect(() => BusinessFormSchema.parse({
      ...validBusiness,
      theme: { ...validBusiness.theme, showStreetView: true },
      google_place_id: "",
      geo_lat: undefined,
      geo_lng: undefined,
    })).toThrow();
  });

  test("allows street view with place_id", () => {
    expect(() => BusinessFormSchema.parse({
      ...validBusiness,
      theme: { ...validBusiness.theme, showStreetView: true },
      google_place_id: "ChIJtest123",
    })).not.toThrow();
  });

  test("seo_title max length 60", () => {
    const longTitle = "A".repeat(61);
    expect(() => BusinessFormSchema.parse({ ...validBusiness, seo_title: longTitle })).toThrow();
  });

  test("requires upi_id when accepts_upi is true", () => {
    expect(() => BusinessFormSchema.parse({
      ...validBusiness,
      payment_options: { accepts_cod: false, accepts_upi: true, upi_id: "" },
    })).toThrow();
  });

  test("valid with upi_id when accepts_upi is true", () => {
    expect(() => BusinessFormSchema.parse({
      ...validBusiness,
      payment_options: { accepts_cod: false, accepts_upi: true, upi_id: "test@upi" },
    })).not.toThrow();
  });
});

describe("ProductFormSchema", () => {
  test("accepts valid product", () => {
    expect(() => ProductFormSchema.parse({ name: "Dal Tadka", price: 120, currency: "INR", active: true, tags: [] })).not.toThrow();
  });

  test("rejects short product name", () => {
    expect(() => ProductFormSchema.parse({ name: "A", currency: "INR", active: true, tags: [] })).toThrow();
  });

  test("rejects negative price", () => {
    expect(() => ProductFormSchema.parse({ name: "Dal Tadka", price: -5, currency: "INR", active: true, tags: [] })).toThrow();
  });

  test("allows optional price", () => {
    expect(() => ProductFormSchema.parse({ name: "Free Sample", currency: "INR", active: true, tags: [] })).not.toThrow();
  });

  test("rejects invalid payment link URL", () => {
    expect(() => ProductFormSchema.parse({ name: "Product", currency: "INR", active: true, tags: [], payment_link: "not-a-url" })).toThrow();
  });
});

// ----- JSON-LD TESTS -----
import { generateLocalBusinessJsonLd, generateProductJsonLd } from "../lib/utils/json-ld";

describe("JSON-LD generators", () => {
  const mockBusiness: any = {
    id: "1",
    slug: "test",
    name: "Test Biz",
    category: "restaurant",
    type: "Veg",
    phone: "+91 98765",
    email: null,
    website_url: null,
    address_line: "123 St",
    city: "Mumbai",
    street: "Main St",
    postal_code: "400001",
    country: "India",
    geo_lat: 19.076,
    geo_lng: 72.877,
    seo_description: "Test description",
    cover_image_url: "https://example.com/img.jpg",
    logo_url: null,
    social: { instagram: "https://instagram.com/test" },
    working_hours: { timezone: "Asia/Kolkata", days: [{ day: "Mon", open: "09:00", close: "18:00" }] },
  };

  test("generates valid LocalBusiness JSON-LD", () => {
    const ld = generateLocalBusinessJsonLd(mockBusiness, "http://localhost:3000");
    expect(ld["@type"]).toBe("LocalBusiness");
    expect(ld.name).toBe("Test Biz");
    expect(ld.address["@type"]).toBe("PostalAddress");
    expect(ld.geo.latitude).toBe(19.076);
  });

  test("includes sameAs from social links", () => {
    const ld = generateLocalBusinessJsonLd(mockBusiness, "http://localhost:3000");
    expect(ld.sameAs).toContain("https://instagram.com/test");
  });

  test("generates valid Product JSON-LD", () => {
    const product: any = {
      id: "p1",
      businessId: "1",
      name: "Dal Tadka",
      description: "Creamy lentil soup",
      price: 120,
      currency: "INR",
      image_url: "https://example.com/dal.jpg",
      active: true,
      tags: [],
    };
    const ld = generateProductJsonLd(product, "Test Biz");
    expect(ld["@type"]).toBe("Product");
    expect(ld.offers.priceCurrency).toBe("INR");
    expect(ld.offers.availability).toBe("https://schema.org/InStock");
  });

  test("product with no price has no offers", () => {
    const product: any = { id: "p2", businessId: "1", name: "Free Item", price: null, currency: "INR", active: true, tags: [] };
    const ld = generateProductJsonLd(product, "Test Biz");
    expect(ld.offers).toBeUndefined();
  });
});
