export const LIMITS = {
  generate: { promptMin: 3, promptMax: 2000 },
  translate: { textMin: 1, textMax: 5000 },
  summarize: { textMin: 100, textMax: 30000 },
} as const

export type TaskId = 'generate' | 'translate' | 'summarize'
