const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8');
const urlMatch = env.match(/KV_REST_API_URL=([\S]+)/);
const tokenMatch = env.match(/KV_REST_API_TOKEN=([\S]+)/);
if (!urlMatch || !tokenMatch) { console.log('No ENV'); process.exit(1); }
const KV_REST_API_URL = urlMatch[1].replace(/['"]/g, '');
const KV_REST_API_TOKEN = tokenMatch[1].replace(/['"]/g, '');

async function test() {
  const hashParams = ['booking:test1234', 'name', 'Bani', 'moreInfo', 'okay'];
  try {
    const res = await fetch(KV_REST_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + KV_REST_API_TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['HSET', ...hashParams])
    });
    console.log('Status:', res.status, res.statusText);
    const text = await res.text();
    console.log('Body:', text);
  } catch (e) {
    console.error(e);
  }
}
test();
