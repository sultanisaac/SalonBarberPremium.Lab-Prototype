import { FadeIn, StaggerContainer } from '@/components/Animations';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="pt-24 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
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

        <FadeIn className="glass-card p-8 md:p-12 h-full flex flex-col justify-center">
          <h2 className="text-2xl font-display text-gold mb-6">Send a Message</h2>
          <form className="flex flex-col gap-6">
            <div>
              <input type="text" placeholder="Your Name" className="w-full bg-background/50 border border-white/10 px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors" />
            </div>
            <div>
              <input type="email" placeholder="Your Email" className="w-full bg-background/50 border border-white/10 px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors" />
            </div>
            <div>
              <textarea placeholder="Your Message" rows={5} className="w-full bg-background/50 border border-white/10 px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors resize-none"></textarea>
            </div>
            <button type="button" className="px-8 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors w-full">
              Send Message
            </button>
          </form>
        </FadeIn>
      </div>
    </div>
  );
}
