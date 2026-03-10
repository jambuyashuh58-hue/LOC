import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@localbiz.dev" },
    update: {},
    create: {
      email: "admin@localbiz.dev",
      password: hashedPassword,
      name: "Admin User",
      role: "admin",
    },
  });

  // Business 1: Shree Sai Veg Restaurant
  const restaurant = await prisma.business.upsert({
    where: { slug: "shree-sai-veg-restaurant" },
    update: {},
    create: {
      slug: "shree-sai-veg-restaurant",
      name: "Shree Sai Veg Restaurant",
      category: "restaurant",
      type: "Pure Veg Restaurant",
      phone: "+91 98765 43210",
      email: "info@shreesai.in",
      address_line: "12, Alkapuri Society, Near Race Course",
      city: "Vadodara",
      street: "Race Course Road",
      postal_code: "390007",
      country: "India",
      geo_lat: 22.3119,
      geo_lng: 73.1723,
      google_place_id: "ChIJexample1234567890vadodara",
      logo_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/food/spices",
      cover_image_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/food/fish-vegetables",
      gallery_urls: [
        "https://res.cloudinary.com/demo/image/upload/v1/samples/food/spices",
        "https://res.cloudinary.com/demo/image/upload/v1/samples/food/fish-vegetables",
        "https://res.cloudinary.com/demo/image/upload/v1/samples/food/dessert",
      ],
      working_hours: {
        timezone: "Asia/Kolkata",
        days: [
          { day: "Mon", open: "10:00", close: "22:00", closed: true },
          { day: "Tue", open: "10:00", close: "22:00" },
          { day: "Wed", open: "10:00", close: "22:00" },
          { day: "Thu", open: "10:00", close: "22:00" },
          { day: "Fri", open: "10:00", close: "22:00" },
          { day: "Sat", open: "10:00", close: "22:00" },
          { day: "Sun", open: "10:00", close: "22:00" },
        ],
      },
      reservation_link: "https://wa.me/919876543210?text=Table+Reservation",
      payment_options: {
        accepts_cod: true,
        accepts_upi: true,
        upi_id: "shreesai@upi",
        razorpay_link: "https://rzp.io/l/shree-sai-demo",
      },
      seo_title: "Shree Sai Veg Restaurant | Pure Veg | Vadodara",
      seo_description: "Best pure vegetarian restaurant in Vadodara. Enjoy authentic Gujarati thali, snacks and sweets. Open Tue–Sun 10am to 10pm.",
      seo_keywords: ["veg restaurant vadodara", "gujarati thali", "pure veg food"],
      social: {
        instagram: "https://instagram.com/shreesaiveg",
        whatsapp: "https://wa.me/919876543210",
        facebook: "https://facebook.com/shreesaiveg",
      },
      theme: {
        primary: "#f97316",
        secondary: "#fef3c7",
        font: "Playfair Display",
        layoutVariant: "Classic",
        showStreetView: true,
      },
      published: true,
    },
  });

  // Products for Restaurant
  const restaurantProducts = [
    { name: "Gujarati Thali", description: "Complete meal with dal, shaak, roti, rice, khichdi, kadhi, and dessert", price: 180, tags: ["thali", "lunch", "dinner"] },
    { name: "Pav Bhaji", description: "Spiced mashed vegetables served with butter pav", price: 80, tags: ["snacks", "street food"] },
    { name: "Dhokla Platter", description: "Steamed soft dhokla with green chutney and oil tadka", price: 60, tags: ["breakfast", "snacks", "gujarati"] },
    { name: "Masala Chai", description: "Freshly brewed tea with ginger and cardamom", price: 20, tags: ["beverages", "tea"] },
    { name: "Gulab Jamun (2 pcs)", description: "Soft milk solid dumplings in rose sugar syrup", price: 40, tags: ["dessert", "sweets"] },
    { name: "Dal Baati Churma", description: "Traditional Rajasthani-Gujarati dish with baked wheat balls and sweet churma", price: 220, tags: ["special", "rajasthani", "dinner"] },
  ];

  for (const p of restaurantProducts) {
    await prisma.product.create({
      data: {
        businessId: restaurant.id,
        name: p.name,
        description: p.description,
        price: p.price,
        currency: "INR",
        active: true,
        tags: p.tags,
        payment_link: "https://rzp.io/l/shree-sai-demo",
        image_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/food/spices",
      },
    });
  }

  // Business 2: Urban Cut Salon
  const salon = await prisma.business.upsert({
    where: { slug: "urban-cut-salon" },
    update: {},
    create: {
      slug: "urban-cut-salon",
      name: "Urban Cut Salon",
      category: "salon",
      type: "Unisex Hair & Beauty Salon",
      phone: "+91 90000 12345",
      email: "bookings@urbancutsalon.in",
      address_line: "A-4, Prahladnagar Corporate Road",
      city: "Ahmedabad",
      street: "Prahladnagar Road",
      postal_code: "380015",
      country: "India",
      geo_lat: 23.0225,
      geo_lng: 72.5714,
      google_place_id: "ChIJexample9876543210ahmedabad",
      logo_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/kitchen-bar",
      cover_image_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/smiling-man",
      gallery_urls: [
        "https://res.cloudinary.com/demo/image/upload/v1/samples/people/jazz",
        "https://res.cloudinary.com/demo/image/upload/v1/samples/people/smiling-man",
      ],
      working_hours: {
        timezone: "Asia/Kolkata",
        days: [
          { day: "Mon", open: "10:00", close: "20:00" },
          { day: "Tue", open: "10:00", close: "20:00" },
          { day: "Wed", open: "10:00", close: "20:00" },
          { day: "Thu", open: "10:00", close: "20:00" },
          { day: "Fri", open: "10:00", close: "20:00" },
          { day: "Sat", open: "09:00", close: "21:00" },
          { day: "Sun", open: "10:00", close: "18:00" },
        ],
      },
      appointment_link: "https://calendly.com/urbancutsalon",
      payment_options: {
        accepts_cod: false,
        accepts_upi: true,
        upi_id: "urbancut@ybl",
        stripe_payment_link: "https://buy.stripe.com/test_urbancut_demo",
      },
      seo_title: "Urban Cut Salon | Unisex Hair & Beauty | Ahmedabad",
      seo_description: "Premium unisex salon in Prahladnagar, Ahmedabad. Expert haircuts, colour, and beauty treatments. Book your appointment online.",
      seo_keywords: ["salon ahmedabad", "haircut ahmedabad", "unisex salon prahladnagar"],
      social: {
        instagram: "https://instagram.com/urbancutsalon",
        whatsapp: "https://wa.me/919000012345",
      },
      theme: {
        primary: "#18181b",
        secondary: "#f4f4f5",
        font: "Cormorant Garamond",
        layoutVariant: "Modern",
        showStreetView: false,
      },
      published: true,
    },
  });

  const salonProducts = [
    { name: "Men's Haircut", description: "Expert cut + wash + blow-dry by senior stylist", price: 350, tags: ["mens", "haircut"] },
    { name: "Women's Haircut & Style", description: "Shampoo, cut and blow-dry finish for women", price: 600, tags: ["womens", "haircut", "styling"] },
    { name: "Hair Colour (Global)", description: "Full global hair colour with professional Loreal/Schwarzkopf products", price: 2500, tags: ["colour", "womens", "premium"] },
    { name: "Spa Manicure + Pedicure Combo", description: "Relaxing spa treatment for hands and feet with scrub and massage", price: 1200, tags: ["manicure", "pedicure", "spa"] },
  ];

  for (const p of salonProducts) {
    await prisma.product.create({
      data: {
        businessId: salon.id,
        name: p.name,
        description: p.description,
        price: p.price,
        currency: "INR",
        active: true,
        tags: p.tags,
        payment_link: "https://buy.stripe.com/test_urbancut_demo",
        image_url: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/jazz",
      },
    });
  }

  console.log("✅ Seeded 2 businesses, products, and admin user");
  console.log("   Admin: admin@localbiz.dev / admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
