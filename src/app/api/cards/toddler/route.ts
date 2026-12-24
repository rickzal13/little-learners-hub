import { NextRequest, NextResponse } from 'next/server';
import { getActiveToddlerCards } from '@/lib/server/contentRepo';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category') ?? undefined;
  const result = await getActiveToddlerCards(category);
  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
