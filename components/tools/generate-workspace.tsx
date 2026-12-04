'use client'

import { Eraser, FileText, Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRestoreFromHistory } from '@/hooks/use-history-restore'
import { useTask, type GenerationResult } from '@/hooks/use-task'
import { addHistory } from '@/lib/history'
import { LIMITS } from '@/lib/limits'
import {
  CONTENT_TYPES,
  OUTPUT_LENGTHS,
  TONES,
  labelOf,
  type ContentType,
  type OutputLength,
  type Tone,
} from '@/lib/options'
import { countWords, markdownToPlain } from '@/lib/text'
import { OptionSelect } from './option-select'
import { OutputActions } from './output-actions'
import { RichText } from './rich-text'
import { CharCounter, EmptyState, ErrorNotice, LoadingState } from './states'
import { ToolHeader } from './tool-header'

type Request = { prompt: string; contentType: ContentType; tone: Tone; length: OutputLength }

export function GenerateWorkspace() {
  const [prompt, setPrompt] = useState('')
  const [contentType, setContentType] = useState<ContentType>('general')
  const [tone, setTone] = useState<Tone>('professional')
  const [length, setLength] = useState<OutputLength>('medium')
  const [validation, setValidation] = useState<string | null>(null)
  const lastRequest = useRef<Request | null>(null)

  const task = useTask<Request, GenerationResult>('/api/generate')
  const output = task.data?.output ?? ''
  const plain = markdownToPlain(output)

  useRestoreFromHistory('generate', (item) => {
    setPrompt(item.input)
    setContentType((item.params.contentType as ContentType) ?? 'general')
    setTone((item.params.tone as Tone) ?? 'professional')
    setLength((item.params.length as OutputLength) ?? 'medium')
    task.setData({ output: item.output, model: item.model ?? 'saved', latencyMs: 0 })
    toast.success('Loaded from history')
  })

  async function submit(request: Request) {
    const result = await task.run(request)
    if (!result) return
    lastRequest.current = request
    addHistory({
      task: 'generate',
      input: request.prompt,
      output: result.output,
      meta: `${labelOf(CONTENT_TYPES, request.contentType)} · ${labelOf(TONES, request.tone)} · ${labelOf(OUTPUT_LENGTHS, request.length).split(' ')[0]}`,
      params: { contentType: request.contentType, tone: request.tone, length: request.length },
      model: result.model,
    })
  }

  function generate() {
    const trimmed = prompt.trim()
    if (trimmed.length < LIMITS.generate.promptMin) {
      setValidation('Describe what you want the AI to write before generating.')
      return
    }
    if (trimmed.length > LIMITS.generate.promptMax) {
      setValidation(`Prompt must be ${LIMITS.generate.promptMax.toLocaleString('en')} characters or fewer.`)
      return
    }
    setValidation(null)
    void submit({ prompt: trimmed, contentType, tone, length })
  }

  function clear() {
    setPrompt('')
    setValidation(null)
    task.reset()
    lastRequest.current = null
  }

  return (
    <div className="space-y-8">
      <ToolHeader
        icon={Sparkles}
        title="Text Generation"
        description="Describe what you need, choose a format and tone, and Lexi Craft writes a structured draft locally on your device. The first use downloads the model."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="gen-input" className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label id="gen-input" htmlFor="gen-prompt" className="text-sm font-medium">
                Your prompt
              </Label>
              <CharCounter value={prompt.length} max={LIMITS.generate.promptMax} />
            </div>
            <Textarea
              id="gen-prompt"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                if (validation) setValidation(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) generate()
              }}
              placeholder="Describe what you want AI to write..."
              aria-invalid={!!validation}
              aria-describedby={validation ? 'gen-error' : undefined}
              className="min-h-48 resize-y bg-background text-[0.95rem] leading-6"
              maxLength={LIMITS.generate.promptMax + 200}
            />
            {validation && (
              <p id="gen-error" role="alert" className="text-sm text-destructive">
                {validation}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <OptionSelect id="gen-type" label="Content type" value={contentType} onValueChange={(v) => setContentType(v as ContentType)} options={CONTENT_TYPES} />
            <OptionSelect id="gen-tone" label="Tone" value={tone} onValueChange={(v) => setTone(v as Tone)} options={TONES} />
            <OptionSelect id="gen-length" label="Output length" value={length} onValueChange={(v) => setLength(v as OutputLength)} options={OUTPUT_LENGTHS} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={generate} disabled={task.isLoading} className="min-w-36">
              <Sparkles className="size-4" />
              {task.isLoading ? 'Generating…' : 'Generate'}
            </Button>
            <Button size="lg" variant="outline" onClick={clear} disabled={task.isLoading && !prompt}>
              <Eraser className="size-4" />
              Clear
            </Button>
            <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">Ctrl / ⌘ + Enter to generate</span>
          </div>
        </section>

        <section aria-labelledby="gen-output" aria-busy={task.isLoading} className="flex min-h-96 flex-col rounded-2xl border bg-card shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
            <h2 id="gen-output" className="text-sm font-medium">
              Generated content
            </h2>
            {output && !task.isLoading && (
              <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground tabular-nums">
                {countWords(plain).toLocaleString('en')} words
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col" aria-live="polite">
            {task.isLoading ? (
              <LoadingState label={task.progress || "Writing your content locally…"} />
            ) : task.error ? (
              <div className="p-5">
                <ErrorNotice error={task.error} />
              </div>
            ) : output ? (
              <div className="max-h-[32rem] flex-1 overflow-y-auto p-5 sm:p-6">
                <RichText text={output} />
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="Your content will appear here"
                description="Write a prompt, pick a format and tone, then press Generate."
              />
            )}
          </div>

          {output && !task.isLoading && (
            <div className="border-t px-5 py-3.5">
              <OutputActions
                text={plain}
                filename="textgen-generated"
                busy={task.isLoading}
                onRegenerate={() => lastRequest.current && void submit(lastRequest.current)}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
