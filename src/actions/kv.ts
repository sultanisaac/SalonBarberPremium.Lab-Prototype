export type Booking = {
  id: string;
  name: string;
  email: string;
  service: string;
  barber?: string;
  date: string;
  time: string;
  phone: string;
  moreInfo?: string;
  status: "pending" | "confirmed" | "declined" | "cancelled";
  cancelReason?: string;
};

// Fallback mock data in case KV is not configured
let mockBookings: Booking[] = [
  {
    id: "mock-1",
    name: "Budi Santoso",
    email: "budi@example.com",
    service: "Classic Cut",
    barber: "Arif Rahman",
    date: "2024-05-20",
    time: "10:00",
    phone: "08123456789",
    status: "pending"
  },
  {
    id: "mock-2",
    name: "Andi Wijaya",
    email: "andi@example.com",
    service: "Fade / Skin Fade",
    barber: "Any",
    date: "2024-05-21",
    time: "14:00",
    phone: "08987654321",
    status: "confirmed"
  }
];

const KV_REST_API_URL = process.env.KV_REST_API_URL;
const KV_REST_API_TOKEN = process.env.KV_REST_API_TOKEN;

async function kvRequest(method: string, params: any[]) {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    console.warn("Vercel KV not configured. Using mock data.");
    return null;
  }

  try {
    const res = await fetch(KV_REST_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KV_REST_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        method,
        ...params
      ]),
      next: { revalidate: 0 }
    });

    if (!res.ok) {
      console.warn(`KV Request Failed: ${res.statusText}`);
      return null;
    }

    const json = await res.json();
    if (json.error) {
      console.warn(`KV Error: ${json.error}`);
      return null;
    }

    return json.result;
  } catch (error) {
    console.warn(`KV Network/Fetch Error:`, error);
    return null;
  }
}

export async function saveBooking(booking: Booking): Promise<void> {
  if (!KV_REST_API_URL) {
    mockBookings.push(booking);
    return;
  }
  
  // Save booking ID to a set of all booking IDs
  await kvRequest('SADD', ['bookings:ids', booking.id]);
  
  // Save booking data as a hash
  const hashParams: string[] = [`booking:${booking.id}`];
  for (const [key, value] of Object.entries(booking)) {
    if (value !== undefined) {
      hashParams.push(key);
      hashParams.push(typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
  }
  await kvRequest('HSET', hashParams);
}

export async function getBookings(): Promise<Booking[]> {
  if (!KV_REST_API_URL) {
    return [...mockBookings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  const ids = await kvRequest('SMEMBERS', ['bookings:ids']);
  if (!ids || ids.length === 0) return [];

  const bookings: Booking[] = [];
  for (const id of ids) {
    const data = await kvRequest('HGETALL', [`booking:${id}`]);
    if (data) {
      // Vercel KV REST returns HGETALL as an array [key1, val1, key2, val2, ...]
      const booking: any = {};
      for (let i = 0; i < data.length; i += 2) {
        // Handle nested JSON strings if KV returned them as strings
        try {
          booking[data[i]] = typeof data[i+1] === 'string' && (data[i+1].startsWith('{') || data[i+1].startsWith('[')) 
            ? JSON.parse(data[i+1]) 
            : data[i+1];
        } catch {
          booking[data[i]] = data[i+1];
        }
      }
      if (booking.id && booking.date && booking.name) {
        bookings.push(booking as Booking);
      }
    }
  }

  return bookings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function updateBookingStatus(id: string, status: Booking["status"], reason?: string): Promise<void> {
  if (!KV_REST_API_URL) {
    const idx = mockBookings.findIndex(b => b.id === id);
    if (idx > -1) {
      mockBookings[idx].status = status;
      if (reason) mockBookings[idx].cancelReason = reason;
    }
    return;
  }

  await kvRequest('HSET', [`booking:${id}`, 'status', status]);
  if (reason) {
    await kvRequest('HSET', [`booking:${id}`, 'cancelReason', reason]);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  if (!KV_REST_API_URL) {
    mockBookings = mockBookings.filter(b => b.id !== id);
    return;
  }

  await kvRequest('SREM', ['bookings:ids', id]);
  await kvRequest('DEL', [`booking:${id}`]);
}
