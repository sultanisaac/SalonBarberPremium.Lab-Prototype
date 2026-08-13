import { FadeIn, StaggerContainer } from '@/components/Animations';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import Link from 'next/link';
import Image from 'next/image';

const transformations = [
  { 
    label: "Balayage Transformation", 
    before: "/Gallery/Balayage before.png", 
    after: "/Gallery/Balayage after.png" 
  },
  { 
    label: "Modern Mullet", 
    before: "/Gallery/Modern Mullet before.png", 
    after: "/Gallery/Modern Mullet after.png" 
  },
];

const endResults = [
  { 
    label: "Skin Fade & Texture", 
    image: "/Gallery/Skin Fade & Texture after.png",
    imagePosition: "object-[50%_20%]"
  },
  { 
    label: "Voluminous Blowout", 
    image: "/Gallery/Voluminous Blowout after.png" 
  },
  { 
    label: "Beard Reshaping", 
    image: "/Gallery/Beard Reshaping after.png" 
  },
  { 
    label: "Women's Precision Cut", 
    image: "/Gallery/Womens Precision Cut after.png" 
  },
];

export default function GalleryPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Our Work</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Take a look at the stunning final results and select signature transformations.
        </p>
      </FadeIn>

      <StaggerContainer className="grid md:grid-cols-2 gap-12 mb-20">
        {transformations.map((item, idx) => (
          <FadeIn key={idx} className="flex flex-col gap-4">
            <BeforeAfterSlider 
              beforeImage={item.before} 
              afterImage={item.after} 
            />
            <h3 className="text-center font-display text-2xl text-gold mt-2">{item.label}</h3>
          </FadeIn>
        ))}
      </StaggerContainer>

      <div className="w-full h-px bg-white/5 my-16"></div>

      <FadeIn className="text-center mb-12">
        <h2 className="text-3xl font-display text-foreground mb-4">The Final Look</h2>
      </FadeIn>

      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {endResults.map((item, idx) => (
          <FadeIn key={idx} className="flex flex-col gap-2 md:gap-4 group">
            <div className="aspect-[3/4] relative overflow-hidden rounded-lg border border-white/5 text-left">
              <Image
                src={item.image}
                alt={item.label}
                fill
                className={`object-cover transition-transform duration-700 group-hover:scale-105 ${item.imagePosition || ""}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute bottom-0 left-0 right-0 p-2 md:p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 text-center">
                <span className="text-gold font-medium font-display text-sm md:text-lg">{item.label}</span>
              </div>
            </div>
            <h3 className="text-center font-medium text-foreground/80 md:hidden text-xs">{item.label}</h3>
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
