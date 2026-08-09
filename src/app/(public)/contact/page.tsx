import { FadeIn, StaggerContainer } from '@/components/Animations';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Contact Us</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Have a question or need to get in touch? We're here to help you achieve your perfect look.
        </p>
      </FadeIn>

      <div className="grid lg:grid-cols-2 gap-12">
        <StaggerContainer className="flex flex-col gap-6">
          <FadeIn className="glass-card p-8 flex items-start gap-6">
            <MapPin className="w-8 h-8 text-gold flex-shrink-0" />
            <div>
              <h3 className="font-display text-xl text-foreground mb-2">Location</h3>
              <p className="text-muted">Jl. Sudirman No. 12<br/>Jakarta Pusat, 10220</p>
            </div>
          </FadeIn>
          <FadeIn className="glass-card p-8 flex items-start gap-6">
            <Phone className="w-8 h-8 text-gold flex-shrink-0" />
            <div>
              <h3 className="font-display text-xl text-foreground mb-2">Phone</h3>
              <p className="text-muted">+62 812-3456-7890</p>
            </div>
          </FadeIn>
          <FadeIn className="glass-card p-8 flex items-start gap-6">
            <Mail className="w-8 h-8 text-gold flex-shrink-0" />
            <div>
              <h3 className="font-display text-xl text-foreground mb-2">Email</h3>
              <p className="text-muted">hello@sbplab.com</p>
            </div>
          </FadeIn>
          <FadeIn className="glass-card p-8 flex items-start gap-6">
            <Clock className="w-8 h-8 text-gold flex-shrink-0" />
            <div>
              <h3 className="font-display text-xl text-foreground mb-2">Hours</h3>
              <p className="text-muted">Mon–Sat: 09:00 – 20:00<br/>Sun: 10:00 – 18:00</p>
            </div>
          </FadeIn>
        </StaggerContainer>

        <FadeIn className="glass-card p-2 h-full flex flex-col min-h-[400px]">
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126920.24056260279!2d106.75874835269781!3d-6.229746536965825!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3e945e34b9d%3A0x5371bf0fdad786a2!2sJakarta%20Pusat%2C%20Central%20Jakarta%20City%2C%20Jakarta!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid" 
            width="100%" 
            height="100%" 
            style={{ border: 0, minHeight: '400px' }} 
            allowFullScreen={false} 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            className="rounded-xl flex-1 w-full h-full filter grayscale-[0.8] contrast-125 opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
          ></iframe>
        </FadeIn>
      </div>

      <FadeIn className="mt-20 text-center">
        <Link href="/book" className="px-10 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-lg tracking-wide inline-block rounded-md">
          Book Your Appointment
        </Link>
      </FadeIn>
    </div>
  );
}
