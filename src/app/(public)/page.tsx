import Link from 'next/link';
import { ServiceCard } from '@/components/ServiceCard';
import { TeamCard } from '@/components/TeamCard';
import { FadeIn, StaggerContainer } from '@/components/Animations';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { HeroBackground } from '@/components/HeroBackground';
import { TestimonialSlider } from '@/components/TestimonialSlider';
import Image from 'next/image';
import { MapPin, Clock, Phone, Mail } from 'lucide-react';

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
export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full min-h-[90vh] flex items-center justify-center px-6 lg:px-20 overflow-hidden">
        <HeroBackground />
        
        <StaggerContainer className="relative z-20 w-full max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <FadeIn>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight text-foreground">
                Where Craft <br/>
                Meets Precision <br/>
                <span className="text-gold italic">& Beauty.</span>
              </h1>
            </FadeIn>
            <FadeIn>
              <p className="text-lg md:text-xl text-muted max-w-md">
                The ultimate premium grooming and beauty experience tailored for you. Step into a world of sophisticated styling.
              </p>
            </FadeIn>
            <FadeIn className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link href="/book" className="px-8 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-center rounded-md">
                Book an Appointment
              </Link>
              <Link href="/services" className="px-8 py-4 border border-muted text-foreground hover:border-gold hover:text-gold transition-colors text-center rounded-md">
                Explore Services
              </Link>
            </FadeIn>
          </div>
        </StaggerContainer>
      </section>

      {/* Social Proof Strip */}
      <div className="w-full bg-warm/10 border-y border-white/5 py-6 z-10">
        <div className="flex flex-wrap justify-center gap-x-8 md:gap-x-16 gap-y-4 px-6 items-center text-xs md:text-sm font-mono text-gold/80 tracking-widest uppercase">
          <span>500+ Happy Clients</span>
          <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>5-Star Rated</span>
          <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Est. 2018</span>
          <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-gold/50" />
          <span>Award-Winning Stylists</span>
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
            image="/WhatWeDo/barber_studio_service.png"
            title="The Barber Studio"
            description="Precision cuts, fades, and traditional hot towel shaves for the ultimate sharp look."
          />
          <ServiceCard 
            image="/WhatWeDo/salon_suite_service.png"
            title="The Salon Suite"
            description="Balayage, signature blowouts, and women's precision cuts tailored to your personal style."
          />
          <ServiceCard 
            image="/WhatWeDo/premium_treatments_service.png"
            title="Premium Treatments"
            description="Keratin treatments, premium coloring, and restorative scalp therapies for healthy hair."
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
              image="/OurTeam/Stylish Men Black T Shirt Outfit _ Smart Casual Look for Men.jpeg"
              imagePosition="object-[50%_20%]"
              specialties={["Fade", "Skin Fade"]}
            />
            <TeamCard 
              name="Dina Kusuma" 
              title="Master Stylist" 
              image="/OurTeam/𝙈𝙞𝙙𝙣𝙞𝙜𝙝𝙩 𝘼𝙪𝙧𝙖 🖤🥀.jpeg"
              imagePosition="object-[50%_20%]"
              specialties={["Balayage", "Highlights"]}
            />
            <TeamCard 
              name="Maya Wijaya" 
              title="Color Specialist" 
              image="/OurTeam/maya.png"
              specialties={["Vivid Colors", "Color Correction"]}
            />
          </StaggerContainer>
          <div className="mt-8 text-center md:hidden">
            <Link href="/our-team" className="text-gold hover:underline">
              View All Team →
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 text-center">
        <FadeIn className="mb-16">
          <h2 className="text-4xl text-gold mb-4">Gallery</h2>
          <p className="text-muted">Real results from our studio.</p>
        </FadeIn>
        
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
          {endResults.map((item, idx) => (
            <FadeIn key={idx} className="flex flex-col gap-2 md:gap-4 group">
              <Link 
                href="/gallery"
                className="aspect-[3/4] relative overflow-hidden rounded-lg border border-white/5 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-gold/50 block"
              >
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
              </Link>
              <h3 className="text-center font-medium text-foreground/80 md:hidden text-xs">{item.label}</h3>
            </FadeIn>
          ))}
        </StaggerContainer>
        
        <FadeIn>
          <Link href="/gallery" className="text-gold hover:underline">
            See Full Gallery →
          </Link>
        </FadeIn>
      </section>

      {/* Testimonials */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 border-t border-white/5">
        <FadeIn className="text-center mb-16">
          <h2 className="text-4xl text-gold mb-4">What Our Clients Say</h2>
          <p className="text-muted">The premium experience, verified.</p>
        </FadeIn>
        <FadeIn>
          <TestimonialSlider />
        </FadeIn>
      </section>

      {/* Visit Us / Contact Section */}
      <section className="w-full max-w-6xl px-6 py-24 z-10 border-t border-white/5">
        <FadeIn className="text-center mb-16">
          <h2 className="text-4xl text-gold mb-4">Visit Us</h2>
          <p className="text-muted">Experience the premium difference in person.</p>
        </FadeIn>
        
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <FadeIn className="glass-card p-8 flex flex-col items-center md:items-start gap-4">
            <div className="p-4 rounded-full bg-gold/10 text-gold mb-2">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-xl text-foreground font-medium">Location</h3>
            <p className="text-muted text-sm md:text-base leading-relaxed">
              123 Premium Boulevard<br />
              Suite 400<br />
              New York, NY 10001
            </p>
          </FadeIn>

          <FadeIn className="glass-card p-8 flex flex-col items-center md:items-start gap-4">
            <div className="p-4 rounded-full bg-gold/10 text-gold mb-2">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-xl text-foreground font-medium">Hours</h3>
            <div className="text-muted text-sm md:text-base leading-relaxed w-full">
              <div className="flex justify-between w-full mb-1">
                <span>Mon - Fri</span>
                <span className="text-foreground text-right">9:00 AM - 8:00 PM</span>
              </div>
              <div className="flex justify-between w-full mb-1">
                <span>Saturday</span>
                <span className="text-foreground text-right">10:00 AM - 6:00 PM</span>
              </div>
              <div className="flex justify-between w-full">
                <span>Sunday</span>
                <span className="text-gold text-right">Closed</span>
              </div>
            </div>
          </FadeIn>

          <FadeIn className="glass-card p-8 flex flex-col items-center md:items-start gap-4">
            <div className="p-4 rounded-full bg-gold/10 text-gold mb-2">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="text-xl text-foreground font-medium">Contact</h3>
            <div className="text-muted text-sm md:text-base leading-relaxed">
              <p className="mb-2 flex items-center gap-2 justify-center md:justify-start">
                <Phone className="w-4 h-4" /> +1 (555) 123-4567
              </p>
              <p className="flex items-center gap-2 justify-center md:justify-start">
                <Mail className="w-4 h-4" /> hello@salonbarber.com
              </p>
            </div>
          </FadeIn>
        </StaggerContainer>
      </section>

      {/* Booking CTA Banner */}
      <section className="w-full bg-background border-y border-gold/30 py-12 relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-gold/5 blur-3xl rounded-full" />
        <FadeIn className="relative z-10 text-center flex flex-col items-center">
          <h2 className="text-4xl md:text-5xl text-foreground mb-6">Ready for your transformation?</h2>
          <Link href="/book" className="px-10 py-5 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-lg tracking-wide shadow-[0_0_30px_rgba(201,169,110,0.3)] rounded-md">
            Book Now
          </Link>
        </FadeIn>
      </section>
    </div>
  );
}
