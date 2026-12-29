import { connection, NextRequest, NextResponse } from 'next/server';
import { getActiveBarModelProblems } from '@/lib/server/contentRepo';

export async function GET(request: NextRequest) {
  await connection();
  const category = request.nextUrl.searchParams.get('category') ?? undefined;
  const difficulty = request.nextUrl.searchParams.get('difficulty') ?? undefined;
  const result = await getActiveBarModelProblems(category, difficulty);

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
