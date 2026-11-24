// src/app/(public)/appointment/[id]/page.tsx
export const dynamic = "force-dynamic";

import { fetchBookingById } from "@/actions/booking";
import { AppointmentTrackerClient } from "./AppointmentTrackerClient";
import { notFound } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return {
    title: `Appointment #${id.slice(0, 8).toUpperCase()} | ${BRAND_CONFIG.name}`,
    description: `Track your live grooming appointment status at ${BRAND_CONFIG.name}`,
  };
}

export default async function AppointmentTrackingPage({ params }: PageProps) {
  const { id } = await params;
  const booking = await fetchBookingById(id);

  if (!booking) {
    notFound();
  }

  return (
    <div className="pt-32 md:pt-40 pb-32 px-4 sm:px-6 max-w-4xl mx-auto min-h-screen">
      <AppointmentTrackerClient initialBooking={booking} />
    </div>
  );
}

