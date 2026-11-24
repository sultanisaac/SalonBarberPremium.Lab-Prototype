import { BookingFlow } from "@/components/booking/BookingFlow";
import { FadeIn } from "@/components/Animations";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: `Book an Appointment | ${BRAND_CONFIG.name}`,
  description: "Reserve your luxury grooming and styling appointment at Salon Barber Premium.",
};

export default function BookPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-4 sm:px-6 max-w-7xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-12 max-w-3xl mx-auto">
        <span className="text-xs font-mono uppercase tracking-widest text-gold bg-gold/10 px-3 py-1 rounded-full border border-gold/20 inline-block mb-3">
          4-Step Consultation & Reservation
        </span>
        <h1 className="text-4xl md:text-5xl font-display text-gold mb-4">
          Reserve Your Grooming Experience
        </h1>
        <p className="text-muted text-base md:text-lg">
          Select your treatments, pick your ideal time slot with real-time double-booking lockout,
          and track your live appointment status instantly.
        </p>
      </FadeIn>

      <FadeIn delay={0.15}>
        <BookingFlow />
      </FadeIn>
    </div>
  );
}
