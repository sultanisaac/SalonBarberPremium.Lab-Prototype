import Link from 'next/link';
import { PrototypeNotice } from './PrototypeNotice';

export function Footer() {
  return (
    <>
      <footer className="w-full border-t border-white/5 bg-background pt-16 pb-8 px-6 z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 mb-4">
              <img src="/Logo/sbp-logo.png" alt="SBP Logo" className="h-12 w-auto object-contain" />
              <span className="font-display text-2xl font-bold tracking-widest text-gold">
                Salon Barber Premium
              </span>
            </Link>
            <p className="text-muted max-w-sm mt-4">
              Where craft meets precision. Experience the finest grooming and styling in a premium atmosphere.
            </p>
          </div>
          
          <div>
            <h4 className="text-foreground font-medium mb-6 font-display tracking-wider">Quick Links</h4>
            <ul className="flex flex-col gap-4 text-muted text-sm">
              <li><Link href="/services" className="hover:text-gold transition-colors">Services & Pricing</Link></li>
              <li><Link href="/our-team" className="hover:text-gold transition-colors">Our Team</Link></li>
              <li><Link href="/gallery" className="hover:text-gold transition-colors">Gallery</Link></li>
              <li><Link href="/store" className="hover:text-gold transition-colors">Shop Products</Link></li>
              <li><Link href="/book" className="hover:text-gold transition-colors">Book Appointment</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-foreground font-medium mb-6 font-display tracking-wider">Contact</h4>
            <ul className="flex flex-col gap-4 text-muted text-sm">
              <li>Jl. Sudirman No. 12, Jakarta Pusat</li>
              <li>+62 812-3456-7890</li>
              <li>hello@sbplab.com</li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted font-mono uppercase">
          <p>© {new Date().getFullYear()} SBPlab. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-gold transition-colors">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-gold transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
      <PrototypeNotice />
    </>
  );
}
