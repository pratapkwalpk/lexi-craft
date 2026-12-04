'use client'

import { AlignLeft, Eraser, FileText, ListChecks } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRestoreFromHistory } from '@/hooks/use-history-restore'
import { useTask } from '@/hooks/use-task'
import { addHistory } from '@/lib/history'
import { LIMITS } from '@/lib/limits'
import {
  SUMMARY_LENGTHS,
  SUMMARY_STYLES,
  labelOf,
  type SummaryLength,
  type SummaryStyle,
} from '@/lib/options'
import { compressionPercent, countWords, markdownToPlain } from '@/lib/text'
import { OptionSelect } from './option-select'
import { OutputActions } from './output-actions'
import { RichText } from './rich-text'
import { CharCounter, EmptyState, ErrorNotice, LoadingState } from './states'
import { ToolHeader } from './tool-header'

type Request = { text: string; length: SummaryLength; style: SummaryStyle }
type Result = { output: string; model: string; latencyMs: number }

const SAMPLE_TEXT = `Artificial intelligence has moved from research laboratories into everyday tools at a remarkable pace. Transformer-based language models, introduced in 2017, replaced older recurrent architectures by using an attention mechanism that lets a model weigh every word in a passage against every other word. This made it practical to train on enormous text collections and to reuse a single pre-trained model for many tasks, including translation, question answering, and summarization.

For students and professionals, the practical effect is that tasks which once required specialised software can now be handled through a plain-language interface. A writer can request a first draft in a chosen tone, a researcher can condense a long report into a short brief, and a team working across borders can translate messages in seconds. However, these systems are not perfect. They can produce fluent but incorrect statements, may reflect biases present in their training data, and work best when a person reviews the output before it is used.

Responsible adoption therefore combines automation with oversight. Organisations are encouraged to keep humans in the loop for important decisions, to be transparent when content is machine-generated, and to protect sensitive information by avoiding the submission of confidential data to external services. As models continue to improve, the central question is shifting from whether AI can perform a language task to how people can verify and trust the results.`

export function SummarizeWorkspace() {
  const [text, setText] = useState('')
  const [length, setLength] = useState<SummaryLength>('balanced')
  const [style, setStyle] = useState<SummaryStyle>('paragraph')
  const [validation, setValidation] = useState<string | null>(null)
  const [sourceWords, setSourceWords] = useState(0)

  const task = useTask<Request, Result>('/api/summarize')
  const output = task.data?.output ?? ''
  const plain = markdownToPlain(output)
  const inputWords = useMemo(() => countWords(text), [text])
  const summaryWords = useMemo(() => countWords(plain), [plain])
  const compression = compressionPercent(sourceWords, summaryWords)

  useRestoreFromHistory('summarize', (item) => {
    setText(item.input)
    setLength((item.params.length as SummaryLength) ?? 'balanced')
    setStyle((item.params.style as SummaryStyle) ?? 'paragraph')
    setSourceWords(countWords(item.input))
    task.setData({ output: item.output, model: item.model ?? 'saved', latencyMs: 0 })
    toast.success('Loaded from history')
  })

  async function summarize() {
    const trimmed = text.trim()
    if (!trimmed) return setValidation('Paste or type the text you want to summarize.')
    if (trimmed.length < LIMITS.summarize.textMin)
      return setValidation(`Add a little more text — at least ${LIMITS.summarize.textMin} characters are needed for a meaningful summary.`)
    if (trimmed.length > LIMITS.summarize.textMax)
      return setValidation(`Text must be ${LIMITS.summarize.textMax.toLocaleString('en')} characters or fewer.`)
    setValidation(null)

    const result = await task.run({ text: trimmed, length, style })
    if (!result) return
    setSourceWords(countWords(trimmed))
    addHistory({
      task: 'summarize',
      input: trimmed,
      output: result.output,
      meta: `${labelOf(SUMMARY_LENGTHS, length)} · ${labelOf(SUMMARY_STYLES, style)}`,
      params: { length, style },
      model: result.model,
    })
  }

  function clear() {
    setText('')
    setValidation(null)
    setSourceWords(0)
    task.reset()
  }

  return (
    <div className="space-y-8">
      <ToolHeader
        icon={AlignLeft}
        title="Summarization"
        description="Summarize text locally on your device. The first use downloads the model; choose a length and paragraph or bullet style."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="sum-input" className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label id="sum-input" htmlFor="sum-text" className="text-sm font-medium">
                Text to summarize
              </Label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground tabular-nums">{inputWords.toLocaleString('en')} words</span>
                <CharCounter value={text.length} max={LIMITS.summarize.textMax} />
              </div>
            </div>
            <Textarea
              id="sum-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (validation) setValidation(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) void summarize()
              }}
              placeholder="Paste an article, report, or long paragraph here…"
              aria-invalid={!!validation}
              aria-describedby={validation ? 'sum-error' : undefined}
              className="min-h-72 resize-y bg-background text-[0.95rem] leading-6"
              maxLength={LIMITS.summarize.textMax + 500}
            />
            {validation && (
              <p id="sum-error" role="alert" className="text-sm text-destructive">
                {validation}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <OptionSelect id="sum-length" label="Summary length" value={length} onValueChange={(v) => setLength(v as SummaryLength)} options={SUMMARY_LENGTHS} />
            <OptionSelect id="sum-style" label="Summary style" value={style} onValueChange={(v) => setStyle(v as SummaryStyle)} options={SUMMARY_STYLES} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => void summarize()} disabled={task.isLoading} className="min-w-36">
              <ListChecks className="size-4" />
              {task.isLoading ? 'Summarizing…' : 'Summarize'}
            </Button>
            <Button size="lg" variant="outline" onClick={clear}>
              <Eraser className="size-4" />
              Clear
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setText(SAMPLE_TEXT)
                setValidation(null)
              }}
              className="ml-auto"
            >
              <FileText className="size-4" />
              Use sample text
            </Button>
          </div>
        </section>

        <section aria-labelledby="sum-output" aria-busy={task.isLoading} className="flex min-h-96 flex-col rounded-2xl border bg-card shadow-soft">
          <div className="border-b px-5 py-3.5">
            <h2 id="sum-output" className="text-sm font-medium">
              Summary
            </h2>
          </div>

          <div className="flex flex-1 flex-col" aria-live="polite">
            {task.isLoading ? (
              <LoadingState label={task.progress || "Reading and condensing your text locally…"} />
            ) : task.error ? (
              <div className="p-5">
                <ErrorNotice error={task.error} />
              </div>
            ) : output ? (
              <div className="max-h-[28rem] flex-1 overflow-y-auto p-5 sm:p-6">
                <RichText text={output} />
              </div>
            ) : (
              <EmptyState
                icon={AlignLeft}
                title="Your summary will appear here"
                description="Paste some text, choose a length and style, then press Summarize."
              />
            )}
          </div>

          {output && !task.isLoading && (
            <>
              <dl className="grid grid-cols-3 gap-px border-t bg-border text-center">
                {[
                  { label: 'Original', value: `${sourceWords.toLocaleString('en')} words` },
                  { label: 'Summary', value: `${summaryWords.toLocaleString('en')} words` },
                  { label: 'Compression', value: `~${compression}%` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-card px-3 py-3">
                    <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                    <dd className="text-sm font-semibold tabular-nums">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t px-5 py-3.5">
                <OutputActions text={plain} filename="textgen-summary" />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
