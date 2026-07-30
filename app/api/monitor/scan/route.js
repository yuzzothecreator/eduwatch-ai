import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { scanMissedSessions } from '@/lib/monitor';

/**
 * POST /api/monitor/scan
 * Runs live missed-session detection for today's schedule.
 * Callable by admin/hod (full scan) or any authenticated user
 * (used by dashboard auto-poll).
 */
export async function POST(request) {
  const auth = requireAuth(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const result = await scanMissedSessions();
    return NextResponse.json({
      success: true,
      ...result,
      scannedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Monitor scan error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  return POST(request);
}
