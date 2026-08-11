"use client";
import { useState } from 'react';
import { FadeIn, StaggerContainer } from '@/components/Animations';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    question: "How do I book an appointment?",
    answer: "You can easily book an appointment through our online booking system by clicking the 'Book Now' button, or by giving us a call at +62 812-3456-7890."
  },
  {
    question: "Do you offer consultations before color or major cutting services?",
    answer: "Absolutely! We recommend a complimentary consultation for all new color clients or those looking for a major restyle to ensure we achieve your desired look safely."
  },
  {
    question: "What is the difference between the Barber Studio and the Salon Suite?",
    answer: "The Barber Studio focuses on traditional and modern men's grooming, including skin fades and hot towel shaves. The Salon Suite is dedicated to advanced color work, balayage, blowouts, and women's precision cuts. We are a fully unisex premium space."
  },
  {
    question: "Do you offer services for children?",
    answer: "Yes, we offer kids' cuts for children. Please let us know when booking so we can accommodate their specific needs."
  },
  {
    question: "How long does a typical Balayage or Color Correction take?",
    answer: "A balayage typically takes between 2 to 3 hours depending on your hair length and density. Color corrections can take longer. We always advise starting with a consultation to give you an accurate time estimate."
  },
  {
    question: "Can I purchase the styling products you use in the studio?",
    answer: "Yes! All the premium grooming, styling, and hair care products used by our experts are available for purchase both in-studio and through our online Store."
  },
  {
    question: "What is your cancellation or rescheduling policy?",
    answer: "We kindly ask for at least 24 hours' notice if you need to cancel or reschedule your appointment so we can offer the slot to other clients."
  },
  {
    question: "Are walk-ins welcome, or is it appointment only?",
    answer: "While we do accept walk-ins if there is availability, we highly recommend booking in advance as our schedules fill up quickly, especially on weekends."
  },
  {
    question: "Do you offer packages for weddings or special events?",
    answer: "Yes, we offer bespoke styling and grooming packages for weddings and special events. Please contact us directly at hello@sbplab.com for more information."
  },
  {
    question: "What forms of payment do you accept?",
    answer: "We accept all major credit/debit cards, Qris, bank transfers, and cash payments in-studio. Online store purchases use our secure payment gateway."
  }
];

function FAQItem({ faq, isOpen, onClick }: { faq: any, isOpen: boolean, onClick: () => void }) {
  return (
    <div className="glass-card overflow-hidden">
      <button 
        onClick={onClick}
        className="w-full p-6 flex items-center justify-between text-left focus:outline-none group"
      >
        <h3 className={cn("text-lg font-display transition-colors pr-4", isOpen ? "text-gold" : "text-foreground group-hover:text-gold/80")}>
          {faq.question}
        </h3>
        <div className={cn("shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors", isOpen ? "bg-gold/20" : "bg-white/5 group-hover:bg-white/10")}>
          <ChevronDown className={cn("w-5 h-5 text-gold transition-transform duration-300", isOpen && "rotate-180")} />
        </div>
      </button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="px-6 pb-6 pt-0 text-muted leading-relaxed">
              <div className="border-t border-white/5 pt-4 mt-2">
                {faq.answer}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-16">
        <h1 className="text-5xl font-display text-gold mb-6">Frequently Asked Questions</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Find answers to the most common questions about our services, bookings, and policies.
        </p>
      </FadeIn>

      <StaggerContainer className="flex flex-col gap-4">
        {faqs.map((faq, idx) => (
          <FadeIn key={idx}>
            <FAQItem 
              faq={faq} 
              isOpen={openIndex === idx} 
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)} 
            />
          </FadeIn>
        ))}
      </StaggerContainer>

      <FadeIn className="mt-20 text-center">
        <p className="text-muted mb-6">Still have questions?</p>
        <Link href="/contact" className="px-8 py-4 border border-gold text-gold hover:bg-gold hover:text-background transition-colors text-lg tracking-wide inline-block rounded-md">
          Contact Us
        </Link>
      </FadeIn>
    </div>
  );
}
