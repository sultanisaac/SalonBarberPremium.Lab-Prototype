// src/data/servicesData.ts

export interface ServiceItem {
  id: string;
  name: string;
  category: "The Barber Studio" | "The Salon Suite" | "Premium Treatments (Unisex)" | "Consultation";
  price: string;
  numericPrice: number;
  originalPrice?: string;
  duration: string;
  numericMinutes: number;
  overview: string;
  image?: string;
  popular?: boolean;
}

export const SERVICES_DATA: ServiceItem[] = [
  // Consultation
  {
    id: "master-consultation",
    name: "Master Stylist Consultation",
    category: "Consultation",
    price: "FREE",
    numericPrice: 0,
    originalPrice: "Rp 150.000",
    duration: "15 mins",
    numericMinutes: 15,
    overview: "Personalized scalp and hair analysis, style diagnosis, and expert treatment recommendation.",
    image: "/WhatWeDo/barber_studio_service.png",
    popular: true,
  },

  // The Barber Studio
  {
    id: "fade-skin-fade",
    name: "Fade / Skin Fade",
    category: "The Barber Studio",
    price: "Rp 95.000",
    numericPrice: 95000,
    duration: "60 mins",
    numericMinutes: 60,
    overview: "Precision taper or skin fade executed with foil shaver detailing, neck shave, and hot towel finish.",
    image: "/WhatWeDo/barber_studio_service.png",
    popular: true,
  },
  {
    id: "classic-gentlemen-cut",
    name: "Classic Gentlemen's Cut",
    category: "The Barber Studio",
    price: "Rp 85.000",
    numericPrice: 85000,
    duration: "45 mins",
    numericMinutes: 45,
    overview: "Timeless gentleman's scissor and clipper cut, styled to perfection with pomade or matte paste.",
    image: "/WhatWeDo/barber_studio_service.png",
  },
  {
    id: "beard-trim-design",
    name: "Beard Trim & Design",
    category: "The Barber Studio",
    price: "Rp 65.000",
    numericPrice: 65000,
    duration: "30 mins",
    numericMinutes: 30,
    overview: "Precision beard sculpting, straight razor cheek outlining, and conditioning beard oil application.",
    image: "/WhatWeDo/barber_studio_service.png",
  },
  {
    id: "full-shave-hot-towel",
    name: "Full Shave (Hot Towel)",
    category: "The Barber Studio",
    price: "Rp 75.000",
    numericPrice: 75000,
    duration: "45 mins",
    numericMinutes: 45,
    overview: "Traditional straight razor wet shave with pre-shave oil, double hot towels, and soothing balm.",
    image: "/WhatWeDo/barber_studio_service.png",
  },

  // The Salon Suite
  {
    id: "womens-precision-cut",
    name: "Women's Precision Cut",
    category: "The Salon Suite",
    price: "Rp 150.000",
    numericPrice: 150000,
    duration: "60 mins",
    numericMinutes: 60,
    overview: "Custom haircut tailored to face shape, hair density, and lifestyle, including wash and signature blowout.",
    image: "/WhatWeDo/salon_suite_service.png",
    popular: true,
  },
  {
    id: "balayage-highlights",
    name: "Balayage & Highlights",
    category: "The Salon Suite",
    price: "Rp 450.000",
    numericPrice: 450000,
    duration: "120 mins",
    numericMinutes: 120,
    overview: "Hand-painted sun-kissed dimension or seamless foil highlights with custom gloss toning.",
    image: "/WhatWeDo/salon_suite_service.png",
  },
  {
    id: "signature-blowout",
    name: "Signature Blowout",
    category: "The Salon Suite",
    price: "Rp 120.000",
    numericPrice: 120000,
    duration: "45 mins",
    numericMinutes: 45,
    overview: "Invigorating scalp shampoo, conditioning treatment, and high-volume round-brush styling.",
    image: "/WhatWeDo/salon_suite_service.png",
  },
  {
    id: "keratin-treatment",
    name: "Keratin Treatment",
    category: "The Salon Suite",
    price: "Rp 550.000",
    numericPrice: 550000,
    duration: "120 mins",
    numericMinutes: 120,
    overview: "Intensive anti-frizz smoothing treatment sealing strands for up to 3 months of brilliant shine.",
    image: "/WhatWeDo/salon_suite_service.png",
  },

  // Premium Treatments (Unisex)
  {
    id: "deep-conditioning-spa",
    name: "Deep Conditioning Spa",
    category: "Premium Treatments (Unisex)",
    price: "Rp 150.000",
    numericPrice: 150000,
    duration: "45 mins",
    numericMinutes: 45,
    overview: "Nutrient-rich hair mask infused under steam ozone mist to rebuild moisture and elasticity.",
    image: "/WhatWeDo/premium_treatments_service.png",
  },
  {
    id: "restorative-scalp-therapy",
    name: "Restorative Scalp Therapy",
    category: "Premium Treatments (Unisex)",
    price: "Rp 180.000",
    numericPrice: 180000,
    duration: "60 mins",
    numericMinutes: 60,
    overview: "Detoxifying micro-exfoliation, high-frequency stimulation, and soothing botanical serums.",
    image: "/WhatWeDo/premium_treatments_service.png",
    popular: true,
  },
  {
    id: "color-correction",
    name: "Color Correction",
    category: "Premium Treatments (Unisex)",
    price: "Rp 350.000",
    numericPrice: 350000,
    duration: "90 mins",
    numericMinutes: 90,
    overview: "Specialized color neutralization and repair formula to restore unwanted brassiness or tones.",
    image: "/WhatWeDo/premium_treatments_service.png",
  },
  {
    id: "hair-detox-spa",
    name: "Hair Detox & Spa",
    category: "Premium Treatments (Unisex)",
    price: "Rp 200.000",
    numericPrice: 200000,
    duration: "60 mins",
    numericMinutes: 60,
    overview: "Removes product buildup, hard water minerals, and pollutants with deep head and neck massage.",
    image: "/WhatWeDo/premium_treatments_service.png",
  },
];

export const SERVICE_CATEGORIES = [
  "All",
  "Consultation",
  "The Barber Studio",
  "The Salon Suite",
  "Premium Treatments (Unisex)",
] as const;

export const AVAILABLE_BARBERS = [
  "Any Specialist",
  "Arif Rahman (Master Barber)",
  "Dina Kusuma (Senior Colorist)",
  "Bimo Satria (Fade Specialist)",
  "Hana Pratiwi (Stylist & Spa)",
  "Reza Fauzan (Senior Barber)",
  "Maya Wijaya (Creative Director)",
];

export const TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

export function formatIDR(amount: number): string {
  if (amount === 0) return "FREE";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace("IDR", "Rp");
}

