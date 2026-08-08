import { BookingForm } from '@/components/BookingForm';
import { FadeIn } from '@/components/Animations';

export default function BookPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-3xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-16">
        <h1 className="text-5xl font-display text-gold mb-6">Book an Appointment</h1>
        <p className="text-muted text-lg">
          Reserve your spot at Salon Barber Premium. Please fill out the form below and we will confirm your appointment shortly.
        </p>
      </FadeIn>

      <FadeIn delay={0.2}>
        <BookingForm />
      </FadeIn>
    </div>
  );
}
