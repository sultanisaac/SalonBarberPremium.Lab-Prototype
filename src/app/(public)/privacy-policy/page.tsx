import { FadeIn } from '@/components/Animations';

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <FadeIn className="mb-12">
        <h1 className="text-4xl font-display text-gold mb-4">Privacy Policy</h1>
        <p className="text-muted">Last updated: {new Date().toLocaleDateString()}</p>
      </FadeIn>

      <FadeIn className="prose prose-invert prose-gold max-w-none">
        <p>At SBPlab, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information.</p>
        
        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">1. Information We Collect</h3>
        <p>When you book an appointment, we collect your name, email address, phone number, and any additional notes you provide. We use this information solely to manage your appointment and communicate with you.</p>

        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">2. How We Use Your Information</h3>
        <p>We use your information to:</p>
        <ul className="list-disc pl-5 space-y-2 text-muted">
          <li>Confirm and manage your bookings.</li>
          <li>Send you appointment reminders and updates.</li>
          <li>Respond to your inquiries.</li>
        </ul>

        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">3. Data Storage</h3>
        <p>Your data is stored securely in our database. As this is a prototype application, please note that booking data may be periodically reset.</p>
        
        <h3 className="text-2xl font-display text-foreground mt-8 mb-4">4. Contact Us</h3>
        <p>If you have any questions about this Privacy Policy, please contact us at hello@sbplab.com.</p>
      </FadeIn>
    </div>
  );
}
