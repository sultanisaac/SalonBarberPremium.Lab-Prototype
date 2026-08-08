"use client";
import Link from 'next/link';
import { PrototypeNotice } from './PrototypeNotice';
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
    <div className="fixed top-0 left-0 right-0 z-50 flex flex-col">
      <PrototypeNotice />
      <header className={cn(
        "transition-all duration-300 border-b w-full",
        scrolled ? "bg-background/80 backdrop-blur-md border-white/10 py-4" : "bg-transparent border-transparent py-6"
      )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/Logo/sbp-logo.png" alt="SBP Logo" className="h-10 w-auto object-contain" />
          <span className="font-display text-lg font-bold tracking-widest text-gold hidden sm:inline-block">
            Salon Barber Premium
          </span>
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
              <img src="/Logo/sbp-logo.png" alt="SBP Logo" className="h-8 w-auto object-contain" />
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
    </div>
  );
}
