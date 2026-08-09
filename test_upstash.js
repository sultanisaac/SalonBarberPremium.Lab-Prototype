const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8');
const urlMatch = env.match(/KV_REST_API_URL=([^\s]+)/);
const tokenMatch = env.match(/KV_REST_API_TOKEN=([^\s]+)/);

const KV_REST_API_URL = urlMatch[1].replace(/['"]/g, '');
const KV_REST_API_TOKEN = tokenMatch[1].replace(/['"]/g, '');

async function test() {
  const method = 'HSET';
  const booking = {
    id: "test2345",
    name: "Bani",
    moreInfo: ""
  };
  
  const hashParams = [`booking:${booking.id}`];
  for (const [key, value] of Object.entries(booking)) {
    if (value !== undefined) {
      hashParams.push(key);
      hashParams.push(typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
  }

  const payload = [method, ...hashParams];
  console.log("Payload:", payload);

  try {
    const res = await fetch(KV_REST_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KV_REST_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });
    
    console.log('Status:', res.status, res.statusText);
    const text = await res.text();
    console.log('Body:', text);
  } catch(e) {
    console.error("Failed:", e);
  }
}
test();
