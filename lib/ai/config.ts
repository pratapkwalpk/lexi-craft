import type { TaskId } from '@/lib/limits'

/**
 * Task → model routing table. Every id is an AI Gateway `provider/model` string,
 * so a model can be swapped with an environment variable and no code change.
 */
const DEFAULT_MODEL = 'google/gemini-3-flash'

export function getModelForTask(task: TaskId): string {
  const overrides: Record<TaskId, string | undefined> = {
    generate: process.env.TEXTGEN_GENERATE_MODEL,
    translate: process.env.TEXTGEN_TRANSLATE_MODEL,
    summarize: process.env.TEXTGEN_SUMMARIZE_MODEL,
  }
  return overrides[task]?.trim() || DEFAULT_MODEL
}

export function getModelTable() {
  return {
    generate: getModelForTask('generate'),
    translate: getModelForTask('translate'),
    summarize: getModelForTask('summarize'),
  }
}
