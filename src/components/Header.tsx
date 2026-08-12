"use client";
import Link from 'next/link';
import { PrototypeNotice } from './PrototypeNotice';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { CartIcon } from './CartIcon';
import { CartDrawer } from './CartDrawer';

const links = [
  { name: 'Services', href: '/services' },
  { name: 'Our Team', href: '/our-team' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Store', href: '/store' },
  { name: 'FAQ', href: '/faq' },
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
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-display text-lg font-bold tracking-widest text-gold">
                  Salon Barber Premium
                </span>
                <span className="text-[9px] uppercase font-mono tracking-wider bg-white/10 border border-white/20 text-white/70 px-2 py-0.5 rounded-full whitespace-nowrap">
                  Prototype
                </span>
              </div>
            </Link>
            
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
              {links.filter(l => l.href !== '/store').map(l => (
                <Link key={l.href} href={l.href} className="text-foreground/80 hover:text-gold transition-colors">
                  {l.name}
                </Link>
              ))}
              <Link href="/store" className="text-foreground/80 hover:text-gold transition-colors">
                Store
              </Link>
              <CartIcon />
              <Link href="/book" className="px-5 py-2.5 bg-gold text-background hover:bg-gold/90 transition-colors ml-2 rounded-md">
                Book Now
              </Link>
            </nav>

            <div className="md:hidden flex items-center gap-4">
              <CartIcon />
              <button className="text-foreground" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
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
                <Link key={l.href} href={l.href} onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-foreground/80 hover:text-gold transition-colors">
                  {l.name}
                </Link>
              ))}
            </nav>

            <div className="mt-auto pb-6 flex flex-col gap-3">
              <Link href="/store" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full px-6 py-4 bg-white/5 border border-white/10 text-foreground font-sans font-medium text-base rounded-md hover:bg-white/10 transition-colors">
                Shop Now
              </Link>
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
            className="md:hidden fixed bottom-0 left-0 right-0 p-3 bg-background/80 backdrop-blur-md border-t border-white/10 z-[30]"
          >
            <div className="flex gap-2">
              <Link href="/store" className="flex items-center justify-center gap-2 flex-1 px-4 py-3.5 bg-white/5 border border-white/10 text-foreground font-sans font-medium text-sm rounded-md hover:bg-white/10 transition-colors">
                Store
              </Link>
              <Link href="/book" className="flex-[2] text-center px-4 py-3.5 bg-gold text-background font-sans font-medium text-sm rounded-md shadow-[0_0_15px_rgba(201,169,110,0.3)]">
                Book Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CartDrawer />
    </>
  );
}
