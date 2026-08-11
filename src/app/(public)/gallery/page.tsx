import { FadeIn, StaggerContainer } from '@/components/Animations';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import Link from 'next/link';

const galleryItems = [
  { 
    label: "Balayage Transformation", 
    before: "/Gallery/Balayage before.png", 
    after: "/Gallery/Balayage after.png" 
  },
  { 
    label: "Skin Fade & Texture", 
    before: "/Gallery/Skin Fade & Texture before.png", 
    after: "/Gallery/Skin Fade & Texture after.png",
    imagePosition: "object-[50%_20%]"
  },
  { 
    label: "Voluminous Blowout", 
    before: "/Gallery/Voluminous Blowout before.png", 
    after: "/Gallery/Voluminous Blowout after.png" 
  },
  { 
    label: "Beard Reshaping", 
    before: "/Gallery/Beard Reshaping before.png", 
    after: "/Gallery/Beard Reshaping after.png" 
  },
  { 
    label: "Women's Precision Cut", 
    before: "/Gallery/Womens Precision Cut before.png", 
    after: "/Gallery/Womens Precision Cut after.png" 
  },
  { 
    label: "Modern Mullet", 
    before: "/Gallery/Modern Mullet before.png", 
    after: "/Gallery/Modern Mullet after.png" 
  },
];

export default function GalleryPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Before & After</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Witness the transformation. Swipe to see the difference our expert stylists and barbers make.
        </p>
      </FadeIn>

      <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {galleryItems.map((item, idx) => (
          <FadeIn key={idx} className="flex flex-col gap-4">
            <BeforeAfterSlider 
              beforeImage={item.before} 
              afterImage={item.after} 
              imagePosition={item.imagePosition}
            />
            <h3 className="text-center font-display text-xl text-foreground/90">{item.label}</h3>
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
