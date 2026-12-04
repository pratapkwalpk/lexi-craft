import { NextResponse } from 'next/server'

// AI now runs in the browser. Keep this endpoint disabled to prevent paid API calls.
export async function POST() {
  return NextResponse.json({
    ok: false,
    error: {
      code: 'LOCAL_AI_ONLY',
      message: 'AI tasks now run locally in your browser. Use the Lexi Craft interface.',
    },
  }, { status: 410 })
}
