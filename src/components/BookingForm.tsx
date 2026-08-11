"use client";
import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { submitBooking, fetchAllBookings } from "@/actions/booking";
import { FadeIn } from "@/components/Animations";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Calendar, Clock } from "lucide-react";

function CustomDatePicker({ value, onChange }: { value: string, onChange: (d: string) => void }) {
  const [currentMonth, setCurrentMonth] = useState(new Date(value || new Date().toISOString().split('T')[0]));

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const handlePrev = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const handleNext = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="w-full bg-background/95 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={handlePrev} className="p-1 hover:bg-white/10 rounded-md transition-colors text-muted"><ChevronLeft className="w-5 h-5" /></button>
        <span className="font-display font-bold tracking-wide text-gold">{monthName}</span>
        <button type="button" onClick={handleNext} className="p-1 hover:bg-white/10 rounded-md transition-colors text-muted"><ChevronRight className="w-5 h-5" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <span key={d} className="text-xs font-mono text-muted uppercase">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          if (!d) return <div key={i} />;
          
          const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const isSelected = value === dateStr;
          const isPast = dateStr < todayStr;
          
          return (
            <button
              key={i}
              type="button"
              disabled={isPast}
              onClick={() => onChange(dateStr)}
              className={cn(
                "w-full py-1.5 md:py-2 rounded-md flex items-center justify-center text-xs md:text-sm font-medium transition-all",
                isSelected ? "bg-gold text-background font-bold shadow-[0_0_10px_rgba(201,169,110,0.5)]" : 
                isPast ? "opacity-30 cursor-not-allowed" : "hover:bg-white/10 text-foreground"
              )}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(8, "Valid phone number is required"),
  category: z.string().min(1, "Please select a category"),
  service: z.string().min(1, "Please select a service"),
  barber: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  moreInfo: z.string().optional()
});

type FormData = z.infer<typeof schema>;

const serviceCategories = {
  "Men's Haircut": [
    "Classic Cut",
    "Fade / Skin Fade",
    "Textured / Modern Cut",
    "Kids Cut"
  ],
  "Beard & Shave": [
    "Beard Trim",
    "Full Shave (Hot Towel)",
    "Beard Design"
  ],
  "Hair Treatment": [
    "Deep Conditioning",
    "Scalp Treatment",
    "Hair Coloring (Basic)",
    "Highlights"
  ]
};

const barbers = ["Any", "Arif Rahman", "Dina Kusuma", "Bimo Satria", "Hana Pratiwi", "Reza Fauzan", "Maya Wijaya", "Sarah Amalia", "Bella Saputra"];
const timeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

export function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [activeBookings, setActiveBookings] = useState<any[]>([]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { barber: "Any", category: "", service: "" }
  });

  const selectedCategory = watch("category");
  const availableServices = selectedCategory ? serviceCategories[selectedCategory as keyof typeof serviceCategories] : [];

  useEffect(() => {
    fetchAllBookings().then(bookings => {
      setActiveBookings(bookings.filter((b: any) => b.status === "pending" || b.status === "confirmed"));
    }).catch(console.error);
  }, []);

  const isSlotBooked = (t: string) => {
    const selectedDate = watch("date");
    const selectedBarber = watch("barber");
    if (!selectedDate) return false;

    const bookingsAtSlot = activeBookings.filter(b => b.date === selectedDate && b.time === t);
    
    if (selectedBarber === "Any") {
      const specificBarbersCount = barbers.filter(b => b !== "Any").length;
      return bookingsAtSlot.length >= specificBarbersCount;
    } else {
      return bookingsAtSlot.some(b => b.barber === selectedBarber);
    }
  };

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
          Your appointment request has been submitted. We will review it and send a confirmation email shortly.<br /><br />
          <span className="text-sm opacity-80">Please also check your inbox or spam folder.</span>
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

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Category *</label>
          <select 
            {...register("category", { 
              onChange: () => setValue("service", "") 
            })}
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors appearance-none"
          >
            <option value="" className="bg-background text-muted">Select a category...</option>
            {Object.keys(serviceCategories).map(c => <option key={c} value={c} className="bg-background text-foreground">{c}</option>)}
          </select>
          {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>}
        </div>
        <div>
          <label className="block text-sm text-muted mb-2 font-mono uppercase">Service *</label>
          <select 
            {...register("service")}
            disabled={!selectedCategory}
            className="w-full bg-background/50 border border-white/10 rounded-none px-4 py-3 text-foreground focus:outline-none focus:border-gold transition-colors appearance-none disabled:opacity-50"
          >
            <option value="" className="bg-background text-muted">Select a service...</option>
            {availableServices?.map(s => <option key={s} value={s} className="bg-background text-foreground">{s}</option>)}
          </select>
          {errors.service && <p className="text-red-400 text-xs mt-1">{errors.service.message}</p>}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="relative">
          <label className="block text-sm text-muted mb-4 font-mono uppercase">Select Date *</label>
          <button
            type="button"
            onClick={() => {
              setIsDatePickerOpen(!isDatePickerOpen);
              setIsTimePickerOpen(false);
            }}
            className="w-full bg-background/50 border border-white/10 rounded-md px-4 py-3 text-left flex justify-between items-center text-foreground hover:bg-white/5 transition-colors"
          >
            {watch("date") ? new Date(watch("date")).toLocaleDateString('en-GB') : "DD / MM / YYYY"}
            <Calendar className="w-4 h-4 opacity-50" />
          </button>
          
          {isDatePickerOpen && (
            <div className="absolute z-50 top-[90px] left-0 w-full min-w-[300px]">
              <CustomDatePicker 
                value={watch("date")} 
                onChange={(d) => {
                  setValue("date", d, { shouldValidate: true });
                  setIsDatePickerOpen(false);
                }} 
              />
            </div>
          )}
          <input type="hidden" {...register("date")} />
          {errors.date && <p className="text-red-400 text-xs mt-2">{errors.date.message}</p>}
        </div>
        <div className="relative">
          <label className="block text-sm text-muted mb-4 font-mono uppercase">Select Time *</label>
          <button
            type="button"
            onClick={() => {
              setIsTimePickerOpen(!isTimePickerOpen);
              setIsDatePickerOpen(false);
            }}
            className="w-full bg-background/50 border border-white/10 rounded-md px-4 py-3 text-left flex justify-between items-center text-foreground hover:bg-white/5 transition-colors"
          >
            {watch("time") || "Select a time"}
            <Clock className="w-4 h-4 opacity-50" />
          </button>

          {isTimePickerOpen && (
            <div className="absolute z-50 top-[90px] left-0 w-full min-w-[300px] bg-background/95 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-xl">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 md:gap-3">
                {timeSlots.map(t => {
                  const isSelected = watch("time") === t;
                  const disabled = isSlotBooked(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setValue("time", t, { shouldValidate: true });
                        setIsTimePickerOpen(false);
                      }}
                      className={cn(
                        "py-2 border rounded-md transition-all text-xs md:text-sm font-medium tracking-wider",
                        disabled ? "bg-background/20 border-white/5 text-muted opacity-30 cursor-not-allowed" :
                        isSelected 
                          ? "bg-gold border-gold text-background shadow-[0_0_15px_rgba(201,169,110,0.3)]" 
                          : "bg-background/50 border-white/10 text-foreground hover:border-gold/50"
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {errors.time && <p className="text-red-400 text-xs mt-2">{errors.time.message}</p>}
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
