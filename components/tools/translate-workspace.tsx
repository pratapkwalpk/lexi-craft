'use client'

import { ArrowRight, ArrowLeftRight, Eraser, Languages } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRestoreFromHistory } from '@/hooks/use-history-restore'
import { useTask } from '@/hooks/use-task'
import { addHistory } from '@/lib/history'
import { AUTO_DETECT, LANGUAGES, languageName, isSupportedLanguage } from '@/lib/languages'
import { LIMITS } from '@/lib/limits'
import type { Option } from '@/lib/options'
import { OptionSelect } from './option-select'
import { OutputActions } from './output-actions'
import { CharCounter, ErrorNotice, LoadingState } from './states'
import { ToolHeader } from './tool-header'

type Request = { text: string; source: string; target: string }
type Result = { output: string; model: string; latencyMs: number }

const SOURCE_OPTIONS: Option[] = [
  { value: AUTO_DETECT, label: 'Auto-detect' },
  ...LANGUAGES.map((l) => ({ value: l.code, label: `${l.name} · ${l.native}` })),
]
const TARGET_OPTIONS: Option[] = LANGUAGES.map((l) => ({ value: l.code, label: `${l.name} · ${l.native}` }))

export function TranslateWorkspace() {
  const [text, setText] = useState('')
  const [source, setSource] = useState(AUTO_DETECT)
  const [target, setTarget] = useState('hi')
  const [validation, setValidation] = useState<string | null>(null)
  const [lastRequest, setLastRequest] = useState<Request | null>(null)

  const task = useTask<Request, Result>('/api/translate')
  const output = task.data?.output ?? ''
  const pair = lastRequest ?? { text, source, target }

  useRestoreFromHistory('translate', (item) => {
    const src = isSupportedLanguage(item.params.source) || item.params.source === AUTO_DETECT ? item.params.source : AUTO_DETECT
    const tgt = isSupportedLanguage(item.params.target) ? item.params.target : 'en'
    setText(item.input)
    setSource(src)
    setTarget(tgt)
    setLastRequest({ text: item.input, source: src, target: tgt })
    task.setData({ output: item.output, model: item.model ?? 'saved', latencyMs: 0 })
    toast.success('Loaded from history')
  })

  async function translate() {
    const trimmed = text.trim()
    if (!trimmed) return setValidation('Enter some text to translate.')
    if (trimmed.length > LIMITS.translate.textMax)
      return setValidation(`Text must be ${LIMITS.translate.textMax.toLocaleString('en')} characters or fewer.`)
    if (source === target) return setValidation('Source and target languages must be different.')
    setValidation(null)

    const request = { text: trimmed, source, target }
    const result = await task.run(request)
    if (!result) return
    setLastRequest(request)
    addHistory({
      task: 'translate',
      input: trimmed,
      output: result.output,
      meta: `${languageName(source)} → ${languageName(target)}`,
      params: { source, target },
      model: result.model,
    })
  }

  function swap() {
    if (source === AUTO_DETECT) {
      toast.info('Choose a specific source language to swap languages.')
      return
    }
    setSource(target)
    setTarget(source)
    if (output) {
      setText(output)
      task.reset()
      setLastRequest(null)
    }
    setValidation(null)
  }

  function clear() {
    setText('')
    setValidation(null)
    setLastRequest(null)
    task.reset()
  }

  return (
    <div className="space-y-8">
      <ToolHeader
        icon={Languages}
        title="Translation"
        description="Translate text on your device. The model is downloaded on first use; translation quality can vary by language."
      />

      <div className="rounded-2xl border bg-card p-4 shadow-soft sm:p-6">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <OptionSelect id="tr-source" label="From" value={source} onValueChange={setSource} options={SOURCE_OPTIONS} />
          <Button variant="outline" size="icon" onClick={swap} aria-label="Swap languages" className="mx-auto size-10 rounded-full">
            <ArrowLeftRight className="size-4" />
          </Button>
          <OptionSelect id="tr-target" label="To" value={target} onValueChange={setTarget} options={TARGET_OPTIONS} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="tr-input" className="text-sm font-medium">
                Original text
              </Label>
              <CharCounter value={text.length} max={LIMITS.translate.textMax} />
            </div>
            <Textarea
              id="tr-input"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (validation) setValidation(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) void translate()
              }}
              placeholder="Type or paste the text you want to translate…"
              aria-invalid={!!validation}
              aria-describedby={validation ? 'tr-error' : undefined}
              className="min-h-64 resize-y bg-background text-[0.95rem] leading-6"
              maxLength={LIMITS.translate.textMax + 200}
            />
            {validation && (
              <p id="tr-error" role="alert" className="text-sm text-destructive">
                {validation}
              </p>
            )}
          </div>

          <div className="space-y-2" aria-busy={task.isLoading}>
            <div className="flex items-center justify-between">
              <Label htmlFor="tr-output" className="text-sm font-medium">
                Translation
              </Label>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                {languageName(pair.source)}
                <ArrowRight className="size-3" aria-hidden="true" />
                {languageName(pair.target)}
              </span>
            </div>
            {task.isLoading ? (
              <div className="min-h-64 rounded-lg border bg-background">
                <LoadingState label={task.progress || "Translating locally…"} />
              </div>
            ) : (
              <Textarea
                id="tr-output"
                readOnly
                value={output}
                placeholder="Your translation will appear here."
                className="min-h-64 resize-y bg-muted/40 text-[0.95rem] leading-6"
                dir="auto"
              />
            )}
            {task.error && <ErrorNotice error={task.error} />}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={() => void translate()} disabled={task.isLoading} className="min-w-36">
            <Languages className="size-4" />
            {task.isLoading ? 'Translating…' : 'Translate'}
          </Button>
          <Button size="lg" variant="outline" onClick={clear}>
            <Eraser className="size-4" />
            Clear
          </Button>
          <div className="ml-auto">
            {output && !task.isLoading && <OutputActions text={output} filename={`textgen-translation-${pair.target}`} />}
          </div>
        </div>
      </div>
    </div>
  )
}
