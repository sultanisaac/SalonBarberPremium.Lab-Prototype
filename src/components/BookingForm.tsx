"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { submitBooking } from "@/actions/booking";
import { FadeIn } from "@/components/Animations";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(8, "Valid phone number is required"),
  service: z.string().min(1, "Please select a service"),
  barber: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  moreInfo: z.string().optional()
});

type FormData = z.infer<typeof schema>;

const services = [
  "Classic Cut", "Fade / Skin Fade", "Textured / Modern Cut", "Kids Cut",
  "Beard Trim", "Full Shave (Hot Towel)", "Beard Design",
  "Deep Conditioning", "Scalp Treatment", "Hair Coloring (Basic)", "Highlights"
];

const barbers = ["Any", "Arif Rahman", "Dina Kusuma", "Bimo Satria", "Hana Pratiwi", "Reza Fauzan"];
const timeSlots = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { barber: "Any" }
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      await submitBooking(data);
      // Optional: trigger email API
      fetch("/api/notify", { method: "POST", body: JSON.stringify({ type: "new_booking", data }) }).catch(() => {});
      setIsSuccess(true);
    } catch (error) {
      console.error(error);
      alert("Failed to submit booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <FadeIn className="glass-card p-12 text-center">
        <div className="w-16 h-16 bg-gold text-background rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">✓</div>
        <h3 className="text-3xl font-display text-gold mb-4">Request Received</h3>
        <p className="text-muted mb-8 max-w-md mx-auto">
          Your appointment request has been submitted. We will review it and send a confirmation email shortly.
        </p>
        <button onClick={() => setIsSuccess(false)} className="text-foreground hover:text-gold transition-colors underline">
          Book another appointment
        </button>
      </FadeIn>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-8 md:p-12">
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Full Name *</label>
          <input 
            {...register("name")} 
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors"
            placeholder="John Doe"
          />
          {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Email *</label>
          <input 
            {...register("email")} 
            type="email"
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors"
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Phone *</label>
          <input 
            {...register("phone")} 
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors"
            placeholder="+62 812 3456 7890"
          />
          {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Preferred Stylist/Barber</label>
          <select 
            {...register("barber")}
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors appearance-none"
          >
            {barbers.map(b => <option key={b} value={b} className="bg-background text-foreground">{b}</option>)}
          </select>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm text-muted mb-2 font-mono uppercase">Service *</label>
        <select 
          {...register("service")}
          className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors appearance-none"
        >
          <option value="" className="bg-background text-muted">Select a service...</option>
          {services.map(s => <option key={s} value={s} className="bg-background text-foreground">{s}</option>)}
        </select>
        {errors.service && <p className="text-red-400 text-xs mt-1">{errors.service.message}</p>}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Date *</label>
          <input 
            {...register("date")} 
            type="date"
            min={new Date().toISOString().split('T')[0]}
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors [color-scheme:dark]"
          />
          {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Time *</label>
          <select 
            {...register("time")}
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors appearance-none"
          >
            <option value="" className="bg-background text-muted">Select time...</option>
            {timeSlots.map(t => <option key={t} value={t} className="bg-background text-foreground">{t}</option>)}
          </select>
          {errors.time && <p className="text-red-400 text-xs mt-1">{errors.time.message}</p>}
        </div>
      </div>

      <div className="mb-8">
        <label className="block text-sm text-muted mb-2 font-mono uppercase">Additional Notes</label>
        <textarea 
          {...register("moreInfo")} 
          rows={3}
          className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors resize-none"
          placeholder="Any special requests or hair history we should know about?"
        />
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Submitting..." : "Submit Booking Request"}
      </button>
    </form>
  );
}
