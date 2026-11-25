export type Option<T extends string = string> = { value: T; label: string }

export const CONTENT_TYPES = [
  { value: 'general', label: 'General Content' },
  { value: 'essay', label: 'Essay' },
  { value: 'article', label: 'Article' },
  { value: 'email', label: 'Email' },
  { value: 'blog', label: 'Blog' },
  { value: 'story', label: 'Story' },
  { value: 'report', label: 'Report' },
] as const satisfies readonly Option[]

export const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'formal', label: 'Formal' },
  { value: 'casual', label: 'Casual' },
  { value: 'creative', label: 'Creative' },
  { value: 'academic', label: 'Academic' },
] as const satisfies readonly Option[]

export const OUTPUT_LENGTHS = [
  { value: 'short', label: 'Short (~120 words)' },
  { value: 'medium', label: 'Medium (~300 words)' },
  { value: 'long', label: 'Long (~700 words)' },
] as const satisfies readonly Option[]

export const SUMMARY_LENGTHS = [
  { value: 'brief', label: 'Brief' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'detailed', label: 'Detailed' },
] as const satisfies readonly Option[]

export const SUMMARY_STYLES = [
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'bullets', label: 'Bullet Points' },
] as const satisfies readonly Option[]

export type ContentType = (typeof CONTENT_TYPES)[number]['value']
export type Tone = (typeof TONES)[number]['value']
export type OutputLength = (typeof OUTPUT_LENGTHS)[number]['value']
export type SummaryLength = (typeof SUMMARY_LENGTHS)[number]['value']
export type SummaryStyle = (typeof SUMMARY_STYLES)[number]['value']

export const CONTENT_TYPE_VALUES = CONTENT_TYPES.map((o) => o.value) as [ContentType, ...ContentType[]]
export const TONE_VALUES = TONES.map((o) => o.value) as [Tone, ...Tone[]]
export const OUTPUT_LENGTH_VALUES = OUTPUT_LENGTHS.map((o) => o.value) as [OutputLength, ...OutputLength[]]
export const SUMMARY_LENGTH_VALUES = SUMMARY_LENGTHS.map((o) => o.value) as [SummaryLength, ...SummaryLength[]]
export const SUMMARY_STYLE_VALUES = SUMMARY_STYLES.map((o) => o.value) as [SummaryStyle, ...SummaryStyle[]]

export function labelOf(options: readonly Option[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value
}
