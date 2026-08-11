import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { destination_area_id, items } = body;

    // Validate request
    if (!destination_area_id || !items || !items.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const apiKey = process.env.BITESHIP_API_KEY;
    if (!apiKey) {
      console.error('BITESHIP_API_KEY is not set');
      return NextResponse.json({ error: 'Logistics not configured' }, { status: 500 });
    }

    // Prepare Biteship request payload
    // We fetch rates from our warehouse to the customer's area
    const payload = {
      origin_area_id: process.env.WAREHOUSE_AREA_ID || 'IDNP32IDNC88IDND6981IDZ26111', // Bukittinggi
      destination_area_id,
      couriers: 'jne,sicepat,jnt',
      items: items.map((item: any) => ({
        name: item.name,
        value: item.price,
        weight: item.weight,
        quantity: item.quantity,
      })),
    };

    const biteshipRes = await fetch('https://api.biteship.com/v1/rates/couriers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!biteshipRes.ok) {
      const errorData = await biteshipRes.json();
      console.error('Biteship error:', errorData);
      return NextResponse.json(
        { error: 'Failed to fetch shipping rates from provider' },
        { status: biteshipRes.status }
      );
    }

    const data = await biteshipRes.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching shipping rates:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
