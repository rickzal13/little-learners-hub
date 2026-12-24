import { connection, NextResponse } from 'next/server';
import { getActiveStoryCards } from '@/lib/server/contentRepo';

export async function GET() {
  await connection();
  const result = await getActiveStoryCards();
  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
