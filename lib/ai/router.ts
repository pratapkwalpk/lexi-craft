import 'server-only'
import { generateText } from 'ai'
import type { TaskId } from '@/lib/limits'
import { getModelForTask } from './config'
import { generatePrompt, summarizePrompt, translatePrompt } from './prompts'
import type { GenerateInput, SummarizeInput, TranslateInput } from './schemas'

export type TaskInputs = {
  generate: GenerateInput
  translate: TranslateInput
  summarize: SummarizeInput
}

export type TaskOutput = {
  output: string
  model: string
  latencyMs: number
  usage?: { inputTokens?: number; outputTokens?: number }
}

/** Kept below the route's maxDuration (60s) so we fail with a clear error instead of a platform timeout. */
export const TASK_TIMEOUT_MS = 50_000
export const MAX_RETRIES = 2

export class EmptyOutputError extends Error {
  constructor() {
    super('The model returned an empty response.')
    this.name = 'EmptyOutputError'
  }
}

function buildRequest<T extends TaskId>(task: T, input: TaskInputs[T]) {
  switch (task) {
    case 'generate':
      return generatePrompt(input as GenerateInput)
    case 'translate':
      return translatePrompt(input as TranslateInput)
    case 'summarize':
      return summarizePrompt(input as SummarizeInput)
    default:
      throw new Error(`Unknown task: ${task}`)
  }
}

/** Removes wrapper noise models occasionally add (code fences, surrounding quotes, echoed tags). */
function processOutput(task: TaskId, raw: string, input: TaskInputs[TaskId]) {
  let text = raw.trim()
  text = text.replace(/^```[a-z]*\n([\s\S]*?)\n```$/i, '$1').trim()
  text = text.replace(/<\/?text>/gi, '').trim()

  if (task === 'translate' && /^["“«][\s\S]*["”»]$/.test(text) && !/^["“«]/.test((input as TranslateInput).text)) {
    text = text.slice(1, -1).trim()
  }

  if (task === 'summarize' && (input as SummarizeInput).style === 'bullets') {
    text = text
      .split('\n')
      .map((line) => line.replace(/^\s*[*•]\s+/, '- '))
      .join('\n')
  }
  return text
}

/** Task router: picks the model + prompt for a task, runs it, and post-processes the result. */
export async function routeTask<T extends TaskId>(task: T, input: TaskInputs[T]): Promise<TaskOutput> {
  const model = getModelForTask(task)
  const request = buildRequest(task, input)
  const startedAt = Date.now()

  const result = await generateText({
    model,
    system: request.system,
    prompt: request.prompt,
    maxOutputTokens: request.maxOutputTokens,
    temperature: request.temperature,
    maxRetries: MAX_RETRIES,
    abortSignal: AbortSignal.timeout(TASK_TIMEOUT_MS),
  })

  const output = processOutput(task, result.text, input)
  if (!output) throw new EmptyOutputError()

  return {
    output,
    model,
    latencyMs: Date.now() - startedAt,
    usage: {
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
    },
  }
}
