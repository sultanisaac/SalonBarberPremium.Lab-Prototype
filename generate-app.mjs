import fs from 'fs';
import path from 'path';

const files = {
  'src/app/globals.css': `
@import "tailwindcss";

@theme {
  --color-background: #030001;
  --color-foreground: #F5F0EB;
  --color-muted: #796F76;
  --color-warm: #554D3F;
  --color-gold: #C9A96E;
  
  --font-display: "Playfair Display", serif;
  --font-sans: "Inter", sans-serif;
  --font-mono: "DM Mono", monospace;
}

@layer base {
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-sans);
  }

  /* Grain / noise texture overlay */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    opacity: 0.03;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--color-background); }
  ::-webkit-scrollbar-thumb { background: var(--color-warm); border-radius: 3px; }

  /* Selection color */
  ::selection { background: var(--color-gold); color: var(--color-background); }
  
  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-display);
    letter-spacing: 0.02em;
  }
}

@layer components {
  .glass-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(121, 111, 118, 0.2);
    backdrop-filter: blur(12px);
    border-radius: 16px;
  }
}
`,

  'src/lib/utils.ts': `
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`,

  'src/app/layout.tsx': `
import type { Metadata } from "next";
import { Playfair_Display, Inter, DM_Mono } from "next/font/google";
import "./globals.css";
import { PrototypeNotice } from "@/components/PrototypeNotice";

const playfair = Playfair_Display({ subsets: ["latin"], variable: '--font-display' });
const inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
  title: "SBPlab | Salon Barber Premium",
  description: "Where Craft Meets Precision. Premium grooming experience tailored for you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={\`\${inter.variable} \${playfair.variable} \${dmMono.variable} antialiased relative min-h-screen\`}>
        <PrototypeNotice />
        {children}
      </body>
    </html>
  );
}
`,

  'src/app/(public)/layout.tsx': `
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen pt-12">
      <Header />
      <main className="flex-grow z-10">{children}</main>
      <Footer />
    </div>
  );
}
`,

  'src/app/(public)/page.tsx': `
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
                Premium grooming experience — tailored for you. Step into a world of sophisticated styling.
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
      <div className="w-full bg-warm/10 border-y border-white/5 py-4 overflow-hidden flex whitespace-nowrap z-10">
        <div className="animate-marquee flex gap-16 items-center text-sm font-mono text-gold/80 tracking-widest uppercase">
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
              <p className="text-sm font-mono text-muted uppercase mt-auto pt-4">- Client {i}</p>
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
`,

  'src/components/Header.tsx': `
"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'Our Team', href: '/our-team' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Contact', href: '/contact' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={cn(
      "fixed top-12 left-0 right-0 z-50 transition-all duration-300 border-b",
      scrolled ? "bg-background/80 backdrop-blur-md border-white/10 py-4" : "bg-transparent border-transparent py-6"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl font-bold tracking-wider text-gold">
          SBPlab
        </Link>
        
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-foreground/80 hover:text-gold transition-colors">
              {l.name}
            </Link>
          ))}
          <Link href="/book" className="px-5 py-2.5 bg-gold text-background hover:bg-gold/90 transition-colors ml-4">
            Book Now
          </Link>
        </nav>

        <button className="md:hidden text-foreground" onClick={() => setIsOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-sm bg-background border-l border-white/10 z-50 p-6 flex flex-col"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="font-display text-2xl font-bold text-gold">SBPlab</span>
              <button onClick={() => setIsOpen(false)}><X className="w-6 h-6 text-foreground" /></button>
            </div>
            
            <nav className="flex flex-col gap-6 text-xl font-display">
              {links.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setIsOpen(false)} className="text-foreground/80 hover:text-gold transition-colors">
                  {l.name}
                </Link>
              ))}
              <div className="pt-8 mt-4 border-t border-white/10">
                <Link href="/book" onClick={() => setIsOpen(false)} className="block text-center w-full px-6 py-4 bg-gold text-background font-sans font-medium text-base">
                  Book Now
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
`,

  'src/components/Animations.tsx': `
"use client";
import { motion, HTMLMotionProps } from 'framer-motion';

export const FadeIn = ({ children, className, delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.6, ease: "easeOut", delay }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, className, ...props }: HTMLMotionProps<"div">) => (
  <motion.div
    initial="initial"
    whileInView="animate"
    viewport={{ once: true, margin: "-100px" }}
    variants={{
      animate: {
        transition: { staggerChildren: 0.1 }
      }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);
`,
  'src/components/PrototypeNotice.tsx': `
"use client";
import { useState } from 'react';
import { X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PrototypeNotice() {
  const [visible, setVisible] = useState(true);
  
  return (
    <AnimatePresence>
      {visible && (
        <motion.div 
          initial={{ y: -50 }} animate={{ y: 0 }} exit={{ y: -50 }}
          className="fixed top-0 left-0 right-0 bg-gold text-background z-[60] px-4 py-2 flex items-center justify-center text-sm font-medium tracking-wide"
        >
          <Zap className="w-4 h-4 mr-2" />
          This is a prototype. Booking data is reset periodically.
          <button onClick={() => setVisible(false)} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
`,

  'tailwind.css.placeholder': ``
};

const createFiles = () => {
  for (const [filepath, content] of Object.entries(files)) {
    if (filepath.endsWith('placeholder')) continue;
    const fullPath = path.join(process.cwd(), filepath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.trim() + '\\n');
    console.log(\`Created \${filepath}\`);
  }
};

createFiles();
