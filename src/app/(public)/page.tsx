import Link from 'next/link';
import { ServiceCard } from '@/components/ServiceCard';
import { TeamCard } from '@/components/TeamCard';
import { FadeIn, StaggerContainer } from '@/components/Animations';
import { Scissors, Sparkles, Droplets, Star } from 'lucide-react';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full min-h-[90vh] flex items-center justify-center px-6 lg:px-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent z-10" />
          <img src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop" alt="Barbershop" className="w-full h-full object-cover opacity-40 grayscale" />
        </div>
        
        <StaggerContainer className="relative z-20 w-full max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <FadeIn>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight text-foreground">
                Where Craft <br/><span className="text-gold italic">Meets Precision.</span>
              </h1>
            </FadeIn>
            <FadeIn>
              <p className="text-lg md:text-xl text-muted max-w-md">
                Premium grooming experience tailored for you. Step into a world of sophisticated styling.
              </p>
            </FadeIn>
            <FadeIn className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link href="/book" className="px-8 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-center">
                Book an Appointment
              </Link>
              <Link href="/services" className="px-8 py-4 border border-muted text-foreground hover:border-gold hover:text-gold transition-colors text-center">
                Explore Services
              </Link>
            </FadeIn>
          </div>
        </StaggerContainer>
      </section>

      {/* Social Proof Strip */}
      <div className="w-full bg-warm/10 border-y border-white/5 py-4 overflow-hidden flex flex-nowrap z-10">
        <div className="animate-marquee flex shrink-0 gap-16 pr-16 items-center text-sm font-mono text-gold/80 tracking-widest uppercase">
          <span>500+ Happy Clients</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>5-Star Rated</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Est. 2018</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Award-Winning Stylists</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>500+ Happy Clients</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>5-Star Rated</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Est. 2018</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Award-Winning Stylists</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
        </div>
        <div className="animate-marquee flex shrink-0 gap-16 pr-16 items-center text-sm font-mono text-gold/80 tracking-widest uppercase" aria-hidden="true">
          <span>500+ Happy Clients</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>5-Star Rated</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Est. 2018</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Award-Winning Stylists</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>500+ Happy Clients</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>5-Star Rated</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Est. 2018</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Award-Winning Stylists</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold/50" />
        </div>
      </div>

      {/* Services Preview Section */}
      <section className="w-full max-w-6xl px-6 py-24 z-10">
        <FadeIn className="text-center mb-16">
          <h2 className="text-4xl text-gold mb-4">What We Do</h2>
          <p className="text-muted">Mastering the art of grooming.</p>
        </FadeIn>
        
        <StaggerContainer className="grid md:grid-cols-3 gap-6">
          <ServiceCard 
            icon={<Scissors className="w-8 h-8 text-gold" />}
            title="Haircut & Styling"
            description="Classic and modern cuts tailored to your face shape and personal style."
          />
          <ServiceCard 
            icon={<Droplets className="w-8 h-8 text-gold" />}
            title="Beard & Shave"
            description="Precision trimming and traditional hot towel shaves for the ultimate sharp look."
          />
          <ServiceCard 
            icon={<Sparkles className="w-8 h-8 text-gold" />}
            title="Color & Treatment"
            description="Premium color services and restorative scalp treatments for healthy hair."
          />
        </StaggerContainer>
      </section>

      {/* Team Preview Section */}
      <section className="w-full bg-warm/5 py-24 z-10">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-4xl text-gold mb-4">Meet Your Stylist</h2>
              <p className="text-muted">Experts dedicated to your look.</p>
            </div>
            <Link href="/our-team" className="hidden md:block text-gold hover:underline">
              View All Team →
            </Link>
          </FadeIn>
          
          <StaggerContainer className="grid md:grid-cols-3 gap-8">
            <TeamCard 
              name="Arif Rahman" 
              title="Head Barber" 
              image="https://api.dicebear.com/7.x/avataaars/svg?seed=Arif&style=circle"
              specialties={["Fade", "Skin Fade"]}
            />
            <TeamCard 
              name="Dina Kusuma" 
              title="Color Specialist" 
              image="https://api.dicebear.com/7.x/avataaars/svg?seed=Dina&style=circle"
              specialties={["Balayage", "Highlights"]}
            />
            <TeamCard 
              name="Bimo Satria" 
              title="Senior Stylist" 
              image="https://api.dicebear.com/7.x/avataaars/svg?seed=Bimo&style=circle"
              specialties={["Modern Cuts", "Texture"]}
            />
          </StaggerContainer>
          <div className="mt-8 text-center md:hidden">
            <Link href="/our-team" className="text-gold hover:underline">
              View All Team →
            </Link>
          </div>
        </div>
      </section>

      {/* Before/After Gallery Teaser */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 text-center">
        <FadeIn className="mb-16">
          <h2 className="text-4xl text-gold mb-4">The Transformation</h2>
          <p className="text-muted">Real results from our studio.</p>
        </FadeIn>
        
        <FadeIn className="max-w-4xl mx-auto mb-12">
          <BeforeAfterSlider />
        </FadeIn>
        
        <FadeIn>
          <Link href="/gallery" className="text-gold hover:underline">
            See Full Gallery →
          </Link>
        </FadeIn>
      </section>

      {/* Testimonials */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 border-t border-white/5">
        <StaggerContainer className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-8 flex flex-col gap-4">
              <div className="flex text-gold">
                {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-foreground/80 italic">"An absolute game changer. The attention to detail is unmatched. Highly recommended."</p>
              <p className="text-sm font-mono text-muted uppercase mt-auto pt-4">Client {i}</p>
            </div>
          ))}
        </StaggerContainer>
      </section>

      {/* Booking CTA Banner */}
      <section className="w-full bg-background border-y border-gold/30 py-24 relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-gold/5 blur-3xl rounded-full" />
        <FadeIn className="relative z-10 text-center flex flex-col items-center">
          <h2 className="text-4xl md:text-5xl text-foreground mb-8">Ready for your transformation?</h2>
          <Link href="/book" className="px-10 py-5 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-lg tracking-wide shadow-[0_0_30px_rgba(201,169,110,0.3)]">
            Book Now
          </Link>
        </FadeIn>
      </section>
    </div>
  );
}
