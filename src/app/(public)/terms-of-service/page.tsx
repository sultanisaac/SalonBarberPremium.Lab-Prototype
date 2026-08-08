import { FadeIn } from '@/components/Animations';

export default function TermsOfServicePage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <FadeIn className="mb-12">
        <h1 className="text-4xl font-display text-gold mb-4">Terms of Service</h1>
        <p className="text-muted">Last updated: {new Date().toLocaleDateString()}</p>
      </FadeIn>

      <FadeIn className="glass-card p-8 md:p-12 text-foreground/90 leading-relaxed space-y-8">
        <div className="bg-gold/10 border border-gold/30 p-6 rounded-lg text-gold text-sm md:text-base text-center font-medium shadow-[0_0_20px_rgba(201,169,110,0.1)]">
          <span className="uppercase tracking-widest font-display block mb-1">Prototype Notice</span>
          This website is a demonstration prototype. Prices, services, and staff availability are for demonstration purposes only.
        </div>
        <section>
          <h2 className="text-2xl text-gold font-display mb-4">1. Agreement to Terms</h2>
          <p>
            By accessing and using the Salon Barber Premium (SBPlab) website and services, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access our services.
          </p>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">2. Appointments and Cancellations</h2>
          <p>
            We value your time and ours. When booking an appointment:
          </p>
          <ul className="list-disc pl-6 mt-4 space-y-2 text-muted">
            <li>Please arrive at least 10 minutes prior to your scheduled time.</li>
            <li>We require at least 24 hours notice for any cancellations or rescheduling.</li>
            <li>Late arrivals may result in a shortened service time or rescheduling, subject to availability.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">3. Services and Pricing</h2>
          <p className="text-muted">
            All prices listed on our website are subject to change without prior notice. The final price for services may vary depending on hair length, thickness, and the specific requirements of the client. A consultation will be provided before any service begins.
          </p>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">4. Code of Conduct</h2>
          <p className="text-muted">
            We maintain a premium, relaxing environment for all our clients. We reserve the right to refuse service to anyone who demonstrates inappropriate behavior, uses offensive language, or disturbs the peaceful atmosphere of our studio.
          </p>
        </section>
      </FadeIn>
    </div>
  );
}
