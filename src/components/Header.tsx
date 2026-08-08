"use client";
import Link from 'next/link';
import { PrototypeNotice } from './PrototypeNotice';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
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
    <>
      <div className="fixed top-0 left-0 right-0 z-50 flex flex-col">
        <PrototypeNotice />
        <header className={cn(
          "transition-all duration-300 border-b w-full",
          isOpen ? "bg-transparent border-transparent" : (scrolled ? "bg-background/80 backdrop-blur-md border-white/10" : "bg-transparent border-transparent"),
          (scrolled || isOpen) ? "py-4" : "py-6"
        )}>
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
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
              <Link href="/book" className="px-5 py-2.5 bg-gold text-background hover:bg-gold/90 transition-colors ml-4 rounded-md">
                Book Now
              </Link>
            </nav>

            <button className="md:hidden text-foreground" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 w-full h-[100dvh] bg-background z-[40] p-6 pt-32 flex flex-col"
          >
            <nav className="flex flex-1 flex-col justify-center items-center gap-8 text-2xl font-display">
              {links.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setIsOpen(false)} className="text-foreground/80 hover:text-gold transition-colors">
                  {l.name}
                </Link>
              ))}
            </nav>

            <div className="mt-auto pb-6">
              <Link href="/book" onClick={() => setIsOpen(false)} className="block text-center w-full px-6 py-4 bg-gold text-background font-sans font-medium text-base rounded-md">
                Book Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bottom Book Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-white/10 z-[30]"
          >
            <Link href="/book" className="block text-center w-full px-6 py-4 bg-gold text-background font-sans font-medium text-base rounded-md shadow-[0_0_15px_rgba(201,169,110,0.3)]">
              Book Now
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
