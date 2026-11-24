// src/config/brand.ts

export const BRAND_CONFIG = {
  name: "Salon Barber Premium",
  shortName: "SBPlab",
  tagline: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://salonbarberpremiumlab-prototype.vercel.app",
  supportWhatsApp: "+62 812-3456-7890",
  supportEmail: "hello@sbplab.com",
  adminEmail: process.env.ADMIN_EMAIL || "hello@sbplab.com",
  clinicAddress: "Jl. Sudirman No. 12, Level 3, Jakarta Pusat",
  googleMapsUrl: "https://maps.google.com/?q=Salon+Barber+Premium+Jakarta",
  defaultCurrency: "IDR",
  currencySymbol: "Rp",
  defaultAdminPin: process.env.NEXT_PUBLIC_ADMIN_PIN || "271302",
  openingHours: {
    weekdays: "09:00 - 22:00 WIB",
    weekends: "09:00 - 23:00 WIB",
  },
  colors: {
    gold: "#C9A96E",
    background: "#030001",
    card: "rgba(255, 255, 255, 0.03)",
    border: "rgba(121, 111, 118, 0.2)",
    muted: "#796F76",
    foreground: "#F5F0EB",
  },
};

