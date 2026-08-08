import { FadeIn } from '@/components/Animations';

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <FadeIn className="mb-12">
        <h1 className="text-4xl font-display text-gold mb-4">Privacy Policy</h1>
        <p className="text-muted">Last updated: {new Date().toLocaleDateString()}</p>
      </FadeIn>

      <FadeIn className="glass-card p-8 md:p-12 text-foreground/90 leading-relaxed space-y-8">
        <div className="bg-gold/10 border border-gold/30 p-6 rounded-lg text-gold text-sm md:text-base text-center font-medium shadow-[0_0_20px_rgba(201,169,110,0.1)]">
          <span className="uppercase tracking-widest font-display block mb-1">Prototype Notice</span>
          This website is a demonstration prototype. Any data entered may be periodically deleted and is not used for real business purposes.
        </div>
        <section>
          <h2 className="text-2xl text-gold font-display mb-4">1. Information We Collect</h2>
          <p>
            At Salon Barber Premium (SBPlab), we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information when you book an appointment:
          </p>
          <ul className="list-disc pl-6 mt-4 space-y-2 text-muted">
            <li>Personal identification information (Name, email address, phone number)</li>
            <li>Appointment history and service preferences</li>
            <li>Any additional notes you provide during booking</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">2. How We Use Your Information</h2>
          <p>
            We use the information we collect in various ways, including to:
          </p>
          <ul className="list-disc pl-6 mt-4 space-y-2 text-muted">
            <li>Confirm, operate, and manage your bookings.</li>
            <li>Send you appointment reminders and updates.</li>
            <li>Respond to your inquiries.</li>
            <li>Understand and analyze how you use our services to improve our offerings.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">3. Data Storage & Prototype Notice</h2>
          <p className="text-muted">
            Your data is stored securely in our database. As this is a prototype application, please note that booking data and preferences may be periodically reset. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that no security measures are perfect.
          </p>
        </section>

        <section>
          <h2 className="text-2xl text-gold font-display mb-4">4. Contact Us</h2>
          <p>
            If you have questions or comments about this Privacy Policy, please contact us at:
          </p>
          <p className="mt-4 font-mono text-muted">
            Email: hello@sbplab.com<br/>
            Phone: +62 812-3456-7890
          </p>
        </section>
      </FadeIn>
    </div>
  );
}
