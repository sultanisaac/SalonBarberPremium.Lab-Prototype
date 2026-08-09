import { FadeIn, StaggerContainer } from '@/components/Animations';
import Link from 'next/link';

const services = [
  {
    category: "Men's Haircut",
    items: [
      { name: "Classic Cut", price: "Rp 85.000", duration: "~60 min" },
      { name: "Fade / Skin Fade", price: "Rp 95.000", duration: "~60 min" },
      { name: "Textured / Modern Cut", price: "Rp 110.000", duration: "~60 min" },
      { name: "Kids Cut", price: "Rp 65.000", duration: "~60 min" },
    ]
  },
  {
    category: "Beard & Shave",
    items: [
      { name: "Beard Trim", price: "Rp 55.000", duration: "~60 min" },
      { name: "Full Shave (Hot Towel)", price: "Rp 75.000", duration: "~60 min" },
      { name: "Beard Design", price: "Rp 85.000", duration: "~60 min" },
    ]
  },
  {
    category: "Hair Treatment",
    items: [
      { name: "Deep Conditioning", price: "Rp 120.000", duration: "~60 min" },
      { name: "Scalp Treatment", price: "Rp 150.000", duration: "~60 min" },
      { name: "Hair Coloring (Basic)", price: "Rp 200.000", duration: "~60 min" },
      { name: "Highlights", price: "Rp 350.000", duration: "~60 min" },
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
          <FadeIn key={idx} className="glass-card p-8 md:p-12">
            <h2 className="text-2xl font-display text-foreground border-b border-white/10 pb-4 mb-8">
              {section.category}
            </h2>
            <div className="flex flex-col gap-6">
              {section.items.map((item, i) => (
                <div key={i} className="flex justify-between items-end group">
                  <div className="flex flex-col gap-1">
                    <span className="text-lg text-foreground/90 group-hover:text-gold transition-colors">{item.name}</span>
                    <span className="text-xs font-mono text-muted">{item.duration}</span>
                  </div>
                  <div className="flex-grow border-b border-dashed border-white/20 mx-4 mb-2 opacity-50"></div>
                  <span className="text-lg font-medium text-gold">{item.price}</span>
                </div>
              ))}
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
