"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { format, startOfWeek, addDays, isSameDay, parseISO, startOfMonth, endOfMonth, endOfWeek, addMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Filter, Plus, Clock, Ban, User } from "lucide-react";
import {
  isSlotClosedByOverride,
  isSlotClosedForBarber,
  getBookingOccupiedHours,
  type Booking,
  type DayScheduleOverride,
} from "@/actions/kv";
import { AVAILABLE_BARBERS } from "@/data/servicesData";
import { BookingModal } from "./BookingModal";
import { CreateAppointmentModal } from "./CreateAppointmentModal";
import { DayScheduleModal } from "./DayScheduleModal";
import { cn } from "@/lib/utils";
import { AnimatePresence } from "framer-motion";

interface CalendarProps {
  initialBookings: Booking[];
  initialOverrides?: Record<string, DayScheduleOverride>;
}

export default function Calendar({ initialBookings, initialOverrides = {} }: CalendarProps) {
  const searchParams = useSearchParams();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [overrides, setOverrides] = useState<Record<string, DayScheduleOverride>>(initialOverrides);

  // Appointment creation modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDate, setCreateDate] = useState<string | undefined>();
  const [createTime, setCreateTime] = useState<string | undefined>();

  // Day Schedule & Closures modal state
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<string | undefined>();

  useEffect(() => {
    setBookings(initialBookings);
  }, [initialBookings]);

  useEffect(() => {
    setOverrides(initialOverrides);
  }, [initialOverrides]);

  const [viewMode, setViewMode] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [filterMode, setFilterMode] = useState<"all" | "pending" | "confirmed" | "declined">("all");
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<string>("all");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Deep-link handler: inspect ?date=YYYY-MM-DD&id=...
  useEffect(() => {
    const dateParam = searchParams.get("date");
    if (dateParam) {
      try {
        const parsed = parseISO(dateParam);
        if (!isNaN(parsed.getTime())) {
          setCurrentDate(parsed);
          if (window.innerWidth < 768) {
            setViewMode("daily");
          } else {
            setViewMode("weekly");
          }
        }
      } catch {
        // Ignore date parse error
      }
    }

    const idParam = searchParams.get("id");
    if (idParam) {
      const target = initialBookings.find((b) => b.id === idParam);
      if (target) {
        setSelectedBooking(target);
      }
    }
  }, [searchParams, initialBookings]);

  // Set initial view mode based on screen size and listen for resizes
  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth < 768) {
        setViewMode("daily");
      }
    };
    
    // Initial check
    checkMobile();
    
    // Listen for resize
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
        setShowFilterDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (filterMode !== "all" && b.status !== filterMode) return false;
    if (
      selectedBarberFilter !== "all" &&
      (b.barber || "Any Specialist") !== selectedBarberFilter
    ) {
      return false;
    }
    return true;
  });

  const startDate = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
  const timeSlots = Array.from({ length: 13 }).map((_, i) => `${i + 9}:00`); // 9 AM to 9 PM

  const getBookingsForDateTime = (date: Date, timeStr: string) => {
    const slotHour = parseInt(timeStr.split(":")[0], 10);
    return filteredBookings.filter((b) => {
      const bDate = parseISO(b.date);
      if (!isSameDay(bDate, date)) return false;
      const occupiedHours = getBookingOccupiedHours(
        b.time,
        Number(b.durationMinutes) || 60
      );
      return occupiedHours.includes(slotHour);
    });
  };

  const handleNextWeek = () => setCurrentDate(viewMode === "weekly" ? addDays(currentDate, 7) : addMonths(currentDate, 1));
  const handlePrevWeek = () => setCurrentDate(viewMode === "weekly" ? addDays(currentDate, -7) : addMonths(currentDate, -1));

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(parseInt(e.target.value));
    setCurrentDate(newDate);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDate = new Date(currentDate);
    newDate.setFullYear(parseInt(e.target.value));
    setCurrentDate(newDate);
  };

  const startOfCurrentMonth = startOfMonth(currentDate);
  const endOfCurrentMonth = endOfMonth(currentDate);
  const monthStartDate = startOfWeek(startOfCurrentMonth, { weekStartsOn: 1 });
  const monthEndDate = endOfWeek(endOfCurrentMonth, { weekStartsOn: 1 });
  
  const monthDays = [];
  let d = monthStartDate;
  while (d <= monthEndDate) {
    monthDays.push(d);
    d = addDays(d, 1);
  }

  return (
    <>
      <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-15rem)] min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4 md:px-6 py-4 border-b border-white/10 bg-white/5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2">
              <select 
                value={currentDate.getMonth()}
                onChange={handleMonthChange}
                className="font-display text-xl md:text-2xl text-gold bg-transparent border-none cursor-pointer focus:outline-none hover:bg-white/5 rounded-md px-1"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i} value={i} className="bg-background text-foreground">
                    {format(new Date(2024, i, 1), "MMMM")}
                  </option>
                ))}
              </select>
              <select 
                value={currentDate.getFullYear()}
                onChange={handleYearChange}
                className="font-display text-xl md:text-2xl text-gold bg-transparent border-none cursor-pointer focus:outline-none hover:bg-white/5 rounded-md px-1"
              >
                {Array.from({ length: 10 }).map((_, i) => {
                  const yearOption = new Date().getFullYear() - 2 + i; // from 2 years ago to 7 years ahead
                  return <option key={yearOption} value={yearOption} className="bg-background text-foreground">{yearOption}</option>;
                })}
              </select>
            </div>
            
            {filterMode !== "all" && (
              <span className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wider shrink-0 border",
                filterMode === "pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : 
                filterMode === "confirmed" ? "bg-green-500/10 text-green-400 border-green-500/20" : 
                "bg-red-500/10 text-red-400 border-red-500/20"
              )}>
                {filterMode} Only
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            {/* Specialist / Barber Calendar Filter */}
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 shrink-0">
              <User className="w-3.5 h-3.5 text-gold shrink-0" />
              <select
                value={selectedBarberFilter}
                onChange={(e) => setSelectedBarberFilter(e.target.value)}
                className="bg-transparent text-xs font-medium text-foreground focus:outline-none cursor-pointer max-w-[150px]"
                title="Filter calendar by specialist / barber"
              >
                <option value="all" className="bg-[#121214]">
                  All Specialists
                </option>
                {AVAILABLE_BARBERS.map((barber) => (
                  <option key={barber} value={barber} className="bg-[#121214]">
                    {barber.split(" (")[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Store Hours & Closures Button */}
            <button
              type="button"
              onClick={() => {
                setScheduleDate(format(currentDate, "yyyy-MM-dd"));
                setIsScheduleOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-gold/30 text-gold text-xs font-semibold active:scale-95 transition flex items-center gap-1.5 cursor-pointer shrink-0"
              title="Set closed days or short operating hours"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Hours & Closures</span>
            </button>

            {/* Add Appointment Button */}
            <button
              type="button"
              onClick={() => {
                setCreateDate(format(currentDate, "yyyy-MM-dd"));
                setCreateTime("10:00");
                setIsCreateOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-gold text-background text-xs font-bold hover:bg-gold/90 active:scale-95 transition shadow flex items-center gap-1.5 cursor-pointer shrink-0"
              title="Create new appointment"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Appointment</span>
            </button>

            <div className="hidden md:flex items-center bg-white/5 rounded-lg p-1 border border-white/10 shrink-0">
              <button 
                onClick={() => setViewMode("daily")}
                className={cn("px-3 md:px-4 py-1 md:py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors", viewMode === "daily" ? "bg-white/10 text-gold shadow-sm" : "text-muted hover:text-foreground")}
              >Daily</button>
              <button 
                onClick={() => setViewMode("weekly")}
                className={cn("px-3 md:px-4 py-1 md:py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors", viewMode === "weekly" ? "bg-white/10 text-gold shadow-sm" : "text-muted hover:text-foreground")}
              >Weekly</button>
              <button 
                onClick={() => setViewMode("monthly")}
                className={cn("px-3 md:px-4 py-1 md:py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors", viewMode === "monthly" ? "bg-white/10 text-gold shadow-sm" : "text-muted hover:text-foreground")}
              >Monthly</button>
            </div>
            
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setCurrentDate(new Date())}
                className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md bg-white/5 hover:bg-gold/15 text-gold border border-white/10 transition-colors cursor-pointer"
                title="Jump to Today"
              >
                Today
              </button>
              <button onClick={handlePrevWeek} className="p-1.5 md:p-2 hover:bg-white/10 rounded-md text-foreground transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={handleNextWeek} className="p-1.5 md:p-2 hover:bg-white/10 rounded-md text-foreground transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            <div className="relative shrink-0" ref={filterDropdownRef}>
              <button 
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className={cn("p-2 border rounded-md transition-colors", filterMode !== "all" ? "bg-gold/10 border-gold text-gold" : "border-white/10 text-foreground hover:bg-white/10")}
                title="Toggle Filters"
              >
                <Filter className="w-5 h-5" />
              </button>
              
              {showFilterDropdown && (
                <div className="absolute left-0 md:left-auto md:right-0 mt-2 w-48 bg-background rounded-xl shadow-xl border border-white/10 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-2">
                    <p className="px-3 py-1.5 text-xs font-mono text-muted uppercase tracking-wider mb-1">Filter By Status</p>
                    {(["all", "pending", "confirmed", "declined"] as const).map(status => (
                      <button
                        key={status}
                        onClick={() => {
                          setFilterMode(status);
                          setShowFilterDropdown(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1 capitalize",
                          filterMode === status ? "bg-gold/10 text-gold" : "hover:bg-white/5 text-foreground"
                        )}
                      >
                        {status === "all" ? "All Appointments" : status}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {viewMode === "daily" ? (
            <div className="min-w-full flex flex-col h-full p-3 md:p-6 bg-background/50">
              {/* Mobile Calendar Grid */}
              <div className="glass-card p-4 md:p-6 mb-6 shrink-0">
                {/* Days of week header */}
                <div className="grid grid-cols-7 mb-3">
                  {weekDays.map((day, i) => (
                    <div key={i} className="text-center">
                      <span className="text-[10px] md:text-xs font-mono text-muted uppercase tracking-wider">{format(day, "EEE")}</span>
                    </div>
                  ))}
                </div>
                
                {/* Month days grid */}
                <div className="grid grid-cols-7 gap-y-2 gap-x-1">
                  {monthDays.map((day, i) => {
                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                    const isSelected = isSameDay(day, currentDate);
                    const hasBookings = filteredBookings.some(b => isSameDay(parseISO(b.date), day));
                    
                    return (
                      <button
                        key={i}
                        onClick={() => setCurrentDate(day)}
                        className="flex flex-col items-center justify-center relative py-1.5"
                      >
                        <span className={cn(
                          "w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-xl text-sm md:text-base font-semibold transition-all",
                          isSelected ? "bg-gold text-black shadow-md shadow-gold/30 scale-110" : 
                          !isCurrentMonth ? "text-muted" : "text-foreground hover:bg-white/10",
                        )}>
                          {format(day, "d")}
                        </span>
                        {hasBookings && !isSelected && (
                          <span className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-gold shadow-sm"></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Day Agenda */}
              <div className="flex-1 flex flex-col">
                {(() => {
                  const currentDayStr = format(currentDate, "yyyy-MM-dd");
                  const currentDayOverride = overrides[currentDayStr];

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-lg md:text-xl font-bold text-gold">
                            {isSameDay(currentDate, new Date())
                              ? "Today's Schedule"
                              : format(currentDate, "MMMM d, yyyy")}
                          </h3>
                          {currentDayOverride && (
                            <span
                              className={cn(
                                "text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border",
                                currentDayOverride.isClosed
                                  ? "bg-red-500/15 border-red-500/30 text-red-400"
                                  : "bg-gold/15 border-gold/30 text-gold"
                              )}
                            >
                              {currentDayOverride.isClosed
                                ? `CLOSED ALL DAY${currentDayOverride.note ? ` • ${currentDayOverride.note}` : ""}`
                                : `SHORT HOURS: ${currentDayOverride.openTime}–${currentDayOverride.closeTime}${currentDayOverride.note ? ` • ${currentDayOverride.note}` : ""}`}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-muted bg-white/5 border border-white/10 px-2.5 py-1 rounded-sm">
                            {filteredBookings.filter((b) => isSameDay(parseISO(b.date), currentDate)).length} Appointments
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setScheduleDate(currentDayStr);
                              setIsScheduleOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-sm bg-white/5 hover:bg-white/10 text-foreground border border-white/15 text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                            title="Configure operating hours for this day"
                          >
                            <Clock className="w-3.5 h-3.5 text-gold" />
                            <span>Hours</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCreateDate(currentDayStr);
                              setCreateTime("10:00");
                              setIsCreateOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-sm bg-gold/15 hover:bg-gold/25 text-gold border border-gold/30 text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
                
                <div className="space-y-3 pb-8">
                  {timeSlots.map(time => {
                    const cellBookings = getBookingsForDateTime(currentDate, time);
                    if (cellBookings.length === 0) return null;
                    
                    return cellBookings.map(booking => (
                      <button
                        key={booking.id}
                        onClick={() => setSelectedBooking(booking)}
                        className={cn(
                          "w-full text-left p-4 md:p-5 rounded-lg transition-all shadow-sm flex items-start gap-4 md:gap-5 border",
                          booking.status === "pending" ? "bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20" :
                          booking.status === "confirmed" ? "bg-green-500/10 border-green-500/20 hover:bg-green-500/20" :
                          "bg-red-500/10 border-red-500/20 hover:bg-red-500/20"
                        )}
                      >
                        <div className={cn(
                          "font-bold text-sm md:text-base min-w-[65px] pt-1",
                          booking.status === "pending" ? "text-amber-400" :
                          booking.status === "confirmed" ? "text-green-400" :
                          "text-red-400"
                        )}>
                          {booking.time}
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap justify-between items-start gap-2 mb-1">
                            <p className="font-bold text-base md:text-lg text-foreground">
                              {booking.name}
                            </p>
                            <span className={cn(
                              "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm shrink-0 border",
                              booking.status === "pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                              booking.status === "confirmed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                              "bg-red-500/10 text-red-400 border-red-500/20"
                            )}>
                              {booking.status}
                            </span>
                          </div>
                          <p className="text-sm font-medium mb-2 text-foreground/80">
                            {booking.service} {booking.barber ? `with ${booking.barber}` : ""}
                          </p>
                          {booking.phone && (
                            <p className="text-xs text-muted flex items-center gap-1.5 bg-white/5 w-fit px-2 py-1 rounded-sm border border-white/5">
                              <span className="opacity-70 text-[10px]">📞</span> {booking.phone}
                            </p>
                          )}
                        </div>
                      </button>
                    ));
                  })}
                  
                  {filteredBookings.filter(b => isSameDay(parseISO(b.date), currentDate)).length === 0 && (
                    <div className="text-center py-12 bg-white/5 rounded-lg border border-white/10 border-dashed flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                        <span className="text-xl">📅</span>
                      </div>
                      <p className="text-muted font-medium">No appointments for this date</p>
                      <p className="text-muted/60 text-xs mt-1">Select another day or schedule an appointment below</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCreateDate(format(currentDate, "yyyy-MM-dd"));
                          setCreateTime("10:00");
                          setIsCreateOpen(true);
                        }}
                        className="mt-4 px-4 py-2 rounded-lg bg-gold text-background text-xs font-bold hover:bg-gold/90 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Schedule Appointment for this Day</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : viewMode === "weekly" ? (
            <div className="min-w-[800px] h-full flex flex-col bg-background/50">
              {/* Days Header */}
              <div className="grid grid-cols-8 border-b border-white/10 sticky top-0 bg-background/90 backdrop-blur z-10">
                <div className="py-4 px-2 text-center border-r border-white/10 flex flex-col justify-center">
                  <span className="text-xs font-mono text-muted uppercase tracking-wider">Time</span>
                </div>
                {weekDays.map((day, i) => {
                  const dayStr = format(day, "yyyy-MM-dd");
                  const dayOverride = overrides[dayStr];
                  return (
                    <div
                      key={i}
                      onClick={() => {
                        setScheduleDate(dayStr);
                        setIsScheduleOpen(true);
                      }}
                      className="py-3 px-2 text-center border-r border-white/10 relative group/day cursor-pointer hover:bg-white/[0.03] transition"
                      title={`Click to configure hours/closure for ${dayStr}`}
                    >
                      <p className="text-xs font-mono text-muted uppercase tracking-wider">
                        {format(day, "EEE")}
                      </p>
                      <p
                        className={cn(
                          "text-lg font-medium mt-1 w-8 h-8 mx-auto flex items-center justify-center rounded-full transition-colors",
                          isSameDay(day, currentDate)
                            ? "bg-gold text-black shadow-md shadow-gold/20"
                            : "text-foreground"
                        )}
                      >
                        {format(day, "d")}
                      </p>
                      {dayOverride ? (
                        <span
                          className={cn(
                            "mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase border",
                            dayOverride.isClosed
                              ? "bg-red-500/15 border-red-500/30 text-red-400"
                              : "bg-gold/15 border-gold/30 text-gold"
                          )}
                        >
                          {dayOverride.isClosed
                            ? "CLOSED"
                            : `${dayOverride.openTime}–${dayOverride.closeTime}`}
                        </span>
                      ) : (
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-mono text-muted/40 opacity-0 group-hover/day:opacity-100 transition-opacity">
                          <Clock className="w-2.5 h-2.5 text-gold" />
                          <span>Hours</span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Time Slots */}
              <div className="flex-1">
                {timeSlots.map((time, i) => (
                  <div key={i} className="grid grid-cols-8 border-b border-white/10 group">
                    <div className="py-4 px-2 text-center border-r border-white/10 text-xs font-mono text-muted">
                      {time}
                    </div>
                    
                    {weekDays.map((day, j) => {
                      const dayStr = format(day, "yyyy-MM-dd");
                      const dayOverride = overrides[dayStr];
                      const isClosedSlot =
                        selectedBarberFilter !== "all"
                          ? isSlotClosedForBarber(
                              time,
                              selectedBarberFilter,
                              dayOverride
                            ).closed
                          : isSlotClosedByOverride(time, dayOverride);
                      const cellBookings = getBookingsForDateTime(day, time);
                      
                      return (
                        <div
                          key={j}
                          className={cn(
                            "border-r border-white/10 relative min-h-[80px] p-1.5 transition-colors group/cell",
                            isClosedSlot
                              ? "bg-red-950/15 hover:bg-red-950/25"
                              : "hover:bg-white/[0.04]"
                          )}
                        >
                          {cellBookings.map((booking) => (
                            <button
                              key={booking.id}
                              onClick={() => setSelectedBooking(booking)}
                              className={cn(
                                "w-full text-left p-2.5 rounded-sm mb-1.5 transition-all hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-md border cursor-pointer",
                                booking.status === "pending" ? "bg-amber-500/10 border-amber-500/20" :
                                booking.status === "confirmed" ? "bg-green-500/10 border-green-500/20" :
                                "bg-red-500/10 border-red-500/20"
                              )}
                            >
                              <p className={cn(
                                "text-xs font-semibold truncate",
                                booking.status === "pending" ? "text-amber-400" :
                                booking.status === "confirmed" ? "text-green-400" :
                                "text-red-400"
                              )}>
                                {booking.time} - {booking.name}
                              </p>
                              <p className="text-[10px] text-foreground/70 truncate mt-0.5">{booking.service || booking.treatment}</p>
                            </button>
                          ))}

                          {cellBookings.length === 0 && isClosedSlot && (
                            <button
                              type="button"
                              onClick={() => {
                                setScheduleDate(dayStr);
                                setIsScheduleOpen(true);
                              }}
                              className="w-full h-full min-h-[60px] flex flex-col items-center justify-center gap-0.5 text-red-400/40 hover:text-red-400/80 transition cursor-pointer"
                              title={`Closed slot (${dayOverride?.note || "Store Hours Override"}). Click to adjust hours.`}
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span className="text-[9px] font-mono uppercase tracking-wider">
                                Closed
                              </span>
                            </button>
                          )}

                          {cellBookings.length === 0 && !isClosedSlot && (
                            <button
                              type="button"
                              onClick={() => {
                                setCreateDate(dayStr);
                                setCreateTime(time);
                                setIsCreateOpen(true);
                              }}
                              className="w-full h-full min-h-[60px] flex items-center justify-center opacity-0 group-hover/cell:opacity-100 hover:!opacity-100 transition-opacity text-gold/40 hover:text-gold cursor-pointer"
                              title={`Schedule on ${dayStr} at ${time}`}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="min-w-[800px] h-full flex flex-col bg-background/50">
              {/* Monthly Days Header */}
              <div className="grid grid-cols-7 border-b border-white/10 sticky top-0 bg-background/90 backdrop-blur z-10">
                {weekDays.map((day, i) => (
                  <div key={i} className="py-3 px-2 text-center border-r border-white/10">
                    <p className="text-xs font-mono text-muted uppercase tracking-wider">{format(day, "EEEE")}</p>
                  </div>
                ))}
              </div>
              
              {/* Monthly Grid */}
              <div className="flex-1 grid grid-cols-7 grid-rows-5">
                {monthDays.map((day, i) => {
                  // Get all bookings for this day regardless of time
                  const dayBookings = filteredBookings.filter(b => isSameDay(parseISO(b.date), day));
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                  
                  return (
                    <div key={i} className={cn(
                      "border-r border-b border-white/10 p-2 min-h-[120px] transition-colors hover:bg-white/5",
                      !isCurrentMonth && "bg-background opacity-50"
                    )}>
                      <div className="flex justify-between items-start mb-2">
                        <span className={cn(
                          "w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium",
                          isSameDay(day, currentDate) ? "bg-gold text-black shadow-md shadow-gold/20" : 
                          "text-foreground"
                        )}>
                          {format(day, "d")}
                        </span>
                        {dayBookings.length > 0 && (
                          <span className="text-[10px] font-bold text-black bg-gold px-1.5 py-0.5 rounded-sm">
                            {dayBookings.length}
                          </span>
                        )}
                      </div>
                      
                      <div className="space-y-1 mt-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                        {dayBookings.map(booking => (
                          <button
                            key={booking.id}
                            onClick={() => setSelectedBooking(booking)}
                            className={cn(
                              "w-full text-left px-2 py-1 rounded-sm text-[10px] font-medium truncate transition-all hover:scale-[1.02] border",
                              booking.status === "pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                              booking.status === "confirmed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                              "bg-red-500/10 text-red-400 border-red-500/20"
                            )}
                          >
                            {booking.time} {booking.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedBooking && (
          <BookingModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onUpdated={(updated) => {
              setBookings((prev) =>
                prev.map((b) => (b.id === updated.id ? updated : b))
              );
              setSelectedBooking(updated);
            }}
          />
        )}
      </AnimatePresence>

      <CreateAppointmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(newB) => {
          setBookings((prev) => [newB, ...prev]);
        }}
        initialDate={createDate}
        initialTime={createTime}
      />

      <DayScheduleModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        initialDate={scheduleDate}
        overrides={overrides}
        onOverridesChange={(next) => setOverrides(next)}
      />
    </>
  );
}
