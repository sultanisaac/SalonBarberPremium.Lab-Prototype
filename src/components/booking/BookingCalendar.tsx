// src/components/booking/BookingCalendar.tsx
"use client";

import { useState, useMemo } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
  addDays,
  parseISO,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Sparkles,
  Clock,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  fullyBookedDates?: string[]; // array of YYYY-MM-DD dates that have 0 open slots
  className?: string;
}

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function BookingCalendar({
  selectedDate,
  onSelectDate,
  fullyBookedDates = [],
  className,
}: BookingCalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const maxBookingDate = useMemo(() => addDays(today, 90), [today]);

  // Current month being viewed
  const initialViewDate = useMemo(() => {
    try {
      if (selectedDate) {
        const parsed = parseISO(selectedDate);
        if (!isNaN(parsed.getTime())) return parsed;
      }
    } catch {}
    return today;
  }, [selectedDate, today]);

  const [viewDate, setViewDate] = useState<Date>(initialViewDate);

  // Month navigation
  const canGoPrev = !isSameMonth(viewDate, today);
  const canGoNext = isBefore(viewDate, subMonths(maxBookingDate, 1));

  const handlePrevMonth = () => {
    if (canGoPrev) setViewDate((prev) => subMonths(prev, 1));
  };

  const handleNextMonth = () => {
    if (canGoNext) setViewDate((prev) => addMonths(prev, 1));
  };

  // Generate calendar grid (Monday to Sunday)
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(viewDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [viewDate]);

  // Quick preset dates
  const presets = useMemo(() => {
    const todayStr = format(today, "yyyy-MM-dd");
    const tomorrow = addDays(today, 1);
    const tomorrowStr = format(tomorrow, "yyyy-MM-dd");

    // Upcoming Saturday
    const dayOfWeek = today.getDay(); // 0 is Sun, 6 is Sat
    const daysUntilSaturday = dayOfWeek === 6 ? 0 : 6 - dayOfWeek;
    const saturday = addDays(today, daysUntilSaturday);
    const saturdayStr = format(saturday, "yyyy-MM-dd");

    // Upcoming Sunday
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const sunday = addDays(today, daysUntilSunday);
    const sundayStr = format(sunday, "yyyy-MM-dd");

    return [
      { label: "Today", dateStr: todayStr, dateObj: today },
      { label: "Tomorrow", dateStr: tomorrowStr, dateObj: tomorrow },
      { label: "This Sat", dateStr: saturdayStr, dateObj: saturday },
      { label: "This Sun", dateStr: sundayStr, dateObj: sunday },
    ];
  }, [today]);

  const handleSelectDay = (day: Date) => {
    const dateStr = format(day, "yyyy-MM-dd");
    onSelectDate(dateStr);
    // Keep view date synced with chosen month
    if (!isSameMonth(day, viewDate)) {
      setViewDate(startOfMonth(day));
    }
  };

  const selectedDateObj = useMemo(() => {
    try {
      const parsed = parseISO(selectedDate);
      return isNaN(parsed.getTime()) ? today : parsed;
    } catch {
      return today;
    }
  }, [selectedDate, today]);

  return (
    <div
      className={cn(
        "rounded-2xl bg-[#121214] border border-white/10 p-4 sm:p-5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] select-none",
        className
      )}
    >
      {/* Quick Preset Selector Buttons */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5 pb-3 border-b border-white/5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-gold" />
          Quick:
        </span>
        {presets.map((preset) => {
          const isActive = selectedDate === preset.dateStr;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onSelectDate(preset.dateStr);
                setViewDate(startOfMonth(preset.dateObj));
              }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-mono transition-all",
                isActive
                  ? "bg-gold text-background font-bold shadow-[0_0_10px_rgba(201,169,110,0.4)]"
                  : "bg-white/5 text-muted hover:text-foreground hover:bg-white/10 border border-white/5"
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Month & Year Navigation Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gold" />
          <h3 className="font-display text-base font-semibold text-foreground tracking-wide capitalize">
            {format(viewDate, "MMMM yyyy")}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={handlePrevMonth}
            className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center transition border",
              canGoPrev
                ? "bg-white/5 border-white/10 text-foreground hover:bg-white/10 hover:border-gold/50"
                : "opacity-20 border-transparent text-muted cursor-not-allowed"
            )}
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canGoNext}
            onClick={handleNextMonth}
            className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center transition border",
              canGoNext
                ? "bg-white/5 border-white/10 text-foreground hover:bg-white/10 hover:border-gold/50"
                : "opacity-20 border-transparent text-muted cursor-not-allowed"
            )}
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Column Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {WEEKDAY_NAMES.map((weekday, idx) => (
          <div
            key={weekday}
            className={cn(
              "text-[10px] font-mono uppercase tracking-wider py-1 font-semibold",
              idx >= 5 ? "text-gold/80" : "text-muted"
            )}
          >
            {weekday}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {calendarDays.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isCurrentMonth = isSameMonth(day, viewDate);
          const isPast = isBefore(day, today);
          const isBeyondLimit = isBefore(maxBookingDate, day);
          const isDisabled = isPast || isBeyondLimit;
          const isCurrentDay = isToday(day);
          const isSelected = selectedDate === dateStr;
          const isFullyBooked = fullyBookedDates.includes(dateStr);

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isDisabled || isFullyBooked}
              onClick={() => handleSelectDay(day)}
              className={cn(
                "relative h-9 sm:h-10 rounded-xl text-xs font-mono transition-all flex flex-col items-center justify-center group",
                // Current month vs other months
                !isCurrentMonth && "opacity-25",
                // Disabled / past
                isDisabled && "opacity-20 text-muted/30 cursor-not-allowed line-through",
                // Fully booked
                isFullyBooked &&
                  !isDisabled &&
                  "bg-red-500/10 border border-red-500/30 text-red-400 cursor-not-allowed",
                // Selected state
                isSelected &&
                  !isDisabled &&
                  "bg-gold text-background font-bold shadow-[0_0_15px_rgba(201,169,110,0.5)] border-gold ring-1 ring-gold scale-[1.02]",
                // Today state (not selected)
                isCurrentDay &&
                  !isSelected &&
                  !isDisabled &&
                  "border border-gold/50 text-gold font-semibold bg-gold/5",
                // Default available day
                !isSelected &&
                  !isCurrentDay &&
                  !isDisabled &&
                  !isFullyBooked &&
                  "bg-white/[0.03] text-foreground hover:bg-white/10 hover:border-gold/40 border border-white/5"
              )}
            >
              <span>{format(day, "d")}</span>

              {/* Indicator dots */}
              {isCurrentDay && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-gold" />
              )}
              {isFullyBooked && !isDisabled && (
                <span className="absolute bottom-0.5 text-[8px] font-sans uppercase font-bold text-red-400 leading-none">
                  Full
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Summary Banner */}
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
        <span className="text-muted flex items-center gap-1.5 font-mono text-[11px]">
          <Clock className="w-3.5 h-3.5 text-gold/80" />
          <span>Selected Date:</span>
        </span>
        <span className="font-semibold text-gold font-mono flex items-center gap-1 bg-gold/10 px-2.5 py-1 rounded-lg border border-gold/20">
          <Check className="w-3 h-3" />
          {format(selectedDateObj, "EEEE, d MMMM yyyy")}
        </span>
      </div>
    </div>
  );
}

