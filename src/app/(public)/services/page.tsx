import { FadeIn, StaggerContainer } from '@/components/Animations';
import Link from 'next/link';
import Image from 'next/image';

const services = [
  {
    category: "The Barber Studio",
    image: "/WhatWeDo/barber_studio_service.png",
    items: [
      { name: "Fade / Skin Fade", price: "Rp 95.000", duration: "~60 min" },
      { name: "Classic Gentlemen's Cut", price: "Rp 85.000", duration: "~45 min" },
      { name: "Beard Trim & Design", price: "Rp 65.000", duration: "~30 min" },
      { name: "Full Shave (Hot Towel)", price: "Rp 75.000", duration: "~45 min" },
    ]
  },
  {
    category: "The Salon Suite",
    image: "/WhatWeDo/salon_suite_service.png",
    items: [
      { name: "Women's Precision Cut", price: "Rp 150.000", duration: "~60 min" },
      { name: "Balayage & Highlights", price: "Rp 450.000", duration: "~120 min" },
      { name: "Signature Blowout", price: "Rp 120.000", duration: "~45 min" },
      { name: "Keratin Treatment", price: "Rp 550.000", duration: "~120 min" },
    ]
  },
  {
    category: "Premium Treatments (Unisex)",
    image: "/WhatWeDo/premium_treatments_service.png",
    items: [
      { name: "Deep Conditioning Spa", price: "Rp 150.000", duration: "~45 min" },
      { name: "Restorative Scalp Therapy", price: "Rp 180.000", duration: "~60 min" },
      { name: "Color Correction", price: "Rp 350.000", duration: "~90 min" },
      { name: "Hair Detox & Spa", price: "Rp 200.000", duration: "~60 min" },
    ]
  }
];

export default function ServicesPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-5xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Services & Pricing</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          We offer a range of premium services to keep you looking sharp and feeling confident. All services include a complimentary consultation and beverage.
        </p>
      </FadeIn>

      <StaggerContainer className="flex flex-col gap-12">
        {services.map((section, idx) => (
          <FadeIn key={idx} className="glass-card overflow-hidden flex flex-col md:flex-row group">
            {section.image && (
              <div className="relative h-64 md:h-auto md:w-2/5 shrink-0 overflow-hidden">
                <Image 
                  src={section.image} 
                  alt={section.category} 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-background via-background/40 to-transparent" />
              </div>
            )}
            <div className="p-8 md:p-12 w-full relative z-10">
              <h2 className="text-2xl font-display text-foreground border-b border-white/10 pb-4 mb-8">
                {section.category}
              </h2>
              <div className="flex flex-col gap-6">
                {section.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-end group/item">
                    <div className="flex flex-col gap-1">
                      <span className="text-lg text-foreground/90 group-hover/item:text-gold transition-colors">{item.name}</span>
                      <span className="text-xs font-mono text-muted">{item.duration}</span>
                    </div>
                    <div className="flex-grow border-b border-dashed border-white/20 mx-4 mb-2 opacity-50"></div>
                    <span className="text-lg font-medium text-gold">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </StaggerContainer>

      <FadeIn className="mt-20 text-center">
        <Link href="/book" className="px-10 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-lg tracking-wide inline-block rounded-md">
          Book Your Appointment
        </Link>
      </FadeIn>
    </div>
  );
}
