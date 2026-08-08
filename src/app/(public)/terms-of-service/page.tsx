import { FadeIn } from '@/components/Animations';

export default function TermsOfServicePage() {
  return (
    <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <FadeIn className="mb-12">
        <h1 className="text-4xl font-display text-gold mb-4">Terms of Service</h1>
        <p className="text-muted">Last updated: {new Date().toLocaleDateString()}</p>
      </FadeIn>

      <FadeIn className="prose prose-invert prose-gold max-w-none">
        <p>Welcome to SBPlab. By using our website and booking services, you agree to comply with and be bound by the following terms and conditions.</p>
        
        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">1. Booking & Cancellations</h3>
        <p>Appointments can be requested through our online form. We reserve the right to confirm, decline, or cancel appointments based on availability. If you need to cancel or reschedule, please contact us at least 24 hours in advance.</p>

        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">2. Prototype Disclaimer</h3>
        <p>This website is currently a prototype. Prices, services, and staff availability are for demonstration purposes only. Data entered may be periodically deleted.</p>

        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">3. Code of Conduct</h3>
        <p>We expect all clients to behave respectfully towards our staff and other clients. We reserve the right to refuse service to anyone violating this code of conduct.</p>
        
        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">4. Modifications</h3>
        <p>We may revise these Terms of Service at any time without notice. By using this website, you agree to be bound by the current version of these terms.</p>
      </FadeIn>
    </div>
  );
}
