import Link from 'next/link';
import { PrototypeNotice } from './PrototypeNotice';

export function Footer() {
  return (
    <>
      <footer className="w-full border-t border-white/5 bg-background pt-16 pb-8 px-6 z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
          <div className="md:col-span-2 lg:col-span-3">
            <Link href="/" className="inline-flex items-center gap-3 mb-4">
              <img src="/Logo/sbp-logo.png" alt="SBP Logo" className="h-12 w-auto object-contain" />
              <div className="flex flex-col items-start gap-1">
                <span className="font-display text-2xl font-bold tracking-widest text-gold leading-none">
                  Salon Barber Premium
                </span>
                <span className="text-[9px] uppercase font-mono tracking-wider bg-white/10 border border-white/20 text-white/70 px-2 py-0.5 rounded-full mt-0.5">
                  Prototype
                </span>
              </div>
            </Link>
            <p className="text-muted max-w-sm mt-4">
              Where craft meets precision. Experience the finest grooming and styling in a premium atmosphere.
            </p>
          </div>
          
          <div className="lg:col-span-4">
            <h4 className="text-foreground font-medium mb-6 font-display tracking-wider">Quick Links</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-4 text-muted text-sm">
              <li><Link href="/services" className="hover:text-gold transition-colors">Services & Pricing</Link></li>
              <li><Link href="/our-team" className="hover:text-gold transition-colors">Our Team</Link></li>
              <li><Link href="/gallery" className="hover:text-gold transition-colors">Gallery</Link></li>
              <li><Link href="/store" className="hover:text-gold transition-colors">Shop Products</Link></li>
              <li><Link href="/faq" className="hover:text-gold transition-colors">FAQ</Link></li>
              <li><Link href="/book" className="hover:text-gold transition-colors">Book Appointment</Link></li>
            </ul>
          </div>
          
          <div className="lg:col-span-2">
            <h4 className="text-foreground font-medium mb-6 font-display tracking-wider">Hours</h4>
            <ul className="flex flex-col gap-4 text-muted text-sm">
              <li className="flex flex-col gap-1">
                <span className="text-foreground/80">Monday to Friday</span>
                <span>09:00 to 22:00</span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-foreground/80">Saturday to Sunday</span>
                <span>09:00 to 23:00</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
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
