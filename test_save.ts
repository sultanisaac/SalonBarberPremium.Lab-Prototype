import { saveBooking } from './src/actions/kv';
import 'dotenv/config';

async function test() {
  try {
    await saveBooking({
      id: "test2345",
      name: "Bani",
      email: "peter.alban26@gmail.com",
      phone: "+420733156207",
      category: "Men's Haircut",
      service: "Textured / Modern Cut",
      barber: "Dina Kusuma",
      date: "2026-08-20",
      time: "17:00",
      moreInfo: "okay",
      status: "pending"
    });
    console.log("Success!");
  } catch(e) {
    console.error("Failed:", e);
  }
}
test();
