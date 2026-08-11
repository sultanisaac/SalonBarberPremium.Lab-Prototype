import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.length < 3) {
      return NextResponse.json({ areas: [] });
    }

    const apiKey = process.env.BITESHIP_API_KEY;
    if (!apiKey) {
      console.error('BITESHIP_API_KEY is not set');
      return NextResponse.json({ error: 'Logistics not configured' }, { status: 500 });
    }

    const biteshipRes = await fetch(`https://api.biteship.com/v1/maps/areas?input=${encodeURIComponent(query)}&type=single`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!biteshipRes.ok) {
      const errorData = await biteshipRes.json();
      console.error('Biteship search area error:', errorData);
      return NextResponse.json(
        { error: 'Failed to search areas from provider' },
        { status: biteshipRes.status }
      );
    }

    const data = await biteshipRes.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error searching areas:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
