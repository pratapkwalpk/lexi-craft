import { handleTask } from '@/lib/ai/handler'
import { translateSchema } from '@/lib/ai/schemas'

export const maxDuration = 60

export async function POST(request: Request) {
  return handleTask(request, 'translate', translateSchema)
}
