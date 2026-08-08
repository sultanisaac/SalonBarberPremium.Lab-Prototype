import { FadeIn, StaggerContainer } from '@/components/Animations';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';

const galleryItems = [
  { label: "Skin Fade & Texture" },
  { label: "Color Correction" },
  { label: "Classic Scissor Cut" },
  { label: "Beard Reshaping" },
  { label: "Highlights & Styling" },
  { label: "Modern Mullet" },
];

export default function GalleryPage() {
  return (
    <div className="pt-24 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Before & After</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Witness the transformation. Swipe to see the difference our expert stylists and barbers make.
        </p>
      </FadeIn>

      <StaggerContainer className="grid md:grid-cols-2 gap-12">
        {galleryItems.map((item, idx) => (
          <FadeIn key={idx} className="flex flex-col gap-4">
            <BeforeAfterSlider />
            <h3 className="text-center font-display text-xl text-foreground/90">{item.label}</h3>
          </FadeIn>
        ))}
      </StaggerContainer>
    </div>
  );
}
