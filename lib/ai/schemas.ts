import { z } from 'zod'
import {
  CONTENT_TYPE_VALUES,
  OUTPUT_LENGTH_VALUES,
  SUMMARY_LENGTH_VALUES,
  SUMMARY_STYLE_VALUES,
  TONE_VALUES,
} from '@/lib/options'
import { AUTO_DETECT, LANGUAGE_CODES } from '@/lib/languages'
import { LIMITS } from '@/lib/limits'

export const generateSchema = z.object({
  prompt: z
    .string({ error: 'A prompt is required.' })
    .trim()
    .min(LIMITS.generate.promptMin, 'Please describe what you want the AI to write.')
    .max(LIMITS.generate.promptMax, `Prompt must be ${LIMITS.generate.promptMax} characters or fewer.`),
  contentType: z.enum(CONTENT_TYPE_VALUES, { error: 'Unsupported content type.' }),
  tone: z.enum(TONE_VALUES, { error: 'Unsupported tone.' }),
  length: z.enum(OUTPUT_LENGTH_VALUES, { error: 'Unsupported output length.' }),
})

const supportedCodes = LANGUAGE_CODES.join(', ')

export const translateSchema = z
  .object({
    text: z
      .string({ error: 'Text to translate is required.' })
      .trim()
      .min(LIMITS.translate.textMin, 'Enter some text to translate.')
      .max(LIMITS.translate.textMax, `Text must be ${LIMITS.translate.textMax} characters or fewer.`),
    source: z
      .string()
      .refine((v) => v === AUTO_DETECT || LANGUAGE_CODES.includes(v), {
        error: `Unsupported source language. Supported codes: auto, ${supportedCodes}.`,
      }),
    target: z.string().refine((v) => LANGUAGE_CODES.includes(v), {
      error: `Unsupported target language. Supported codes: ${supportedCodes}.`,
    }),
  })
  .refine((v) => v.source !== v.target, {
    error: 'Source and target languages must be different.',
    path: ['target'],
  })

export const summarizeSchema = z.object({
  text: z
    .string({ error: 'Text to summarize is required.' })
    .trim()
    .min(LIMITS.summarize.textMin, `Provide at least ${LIMITS.summarize.textMin} characters of text to summarize.`)
    .max(LIMITS.summarize.textMax, `Text must be ${LIMITS.summarize.textMax.toLocaleString('en')} characters or fewer.`),
  length: z.enum(SUMMARY_LENGTH_VALUES, { error: 'Unsupported summary length.' }),
  style: z.enum(SUMMARY_STYLE_VALUES, { error: 'Unsupported summary style.' }),
})

export type GenerateInput = z.infer<typeof generateSchema>
export type TranslateInput = z.infer<typeof translateSchema>
export type SummarizeInput = z.infer<typeof summarizeSchema>
