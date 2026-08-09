"use server";

import { revalidatePath } from "next/cache";
import { saveBooking, type Booking, getBookings, updateBookingStatus, deleteBooking } from "./kv";

export async function submitBooking(data: Omit<Booking, "id" | "status">) {
  const newBooking: Booking = {
    ...data,
    id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
    status: "pending",
  };

  try {
    await saveBooking(newBooking);
  } catch (error) {
    console.error("Failed to save booking:", error);
  }
  
  try {
    revalidatePath("/admin/appointments");
  } catch (error) {
    console.error("Failed to revalidate path:", error);
  }
  
  return newBooking;
}

export async function getConfirmedBookings() {
  const all = await getBookings();
  return all.filter(b => b.status === "confirmed");
}

export async function fetchAllBookings() {
  return await getBookings();
}

export async function updateStatusAction(id: string, status: Booking["status"], reason?: string) {
  await updateBookingStatus(id, status, reason);
  revalidatePath("/admin/appointments");
}

export async function deleteBookingAction(id: string) {
  await deleteBooking(id);
  revalidatePath("/admin/appointments");
}
