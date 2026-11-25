'use client'

import { AlignLeft, Check, Copy, Download, ExternalLink, History, Languages, Sparkles, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/tools/states'
import { ToolHeader } from '@/components/tools/tool-header'
import { copyToClipboard, downloadTextFile, stamp } from '@/lib/browser'
import { clearHistory, removeHistory, TASK_META, useHistory, type HistoryItem } from '@/lib/history'
import type { TaskId } from '@/lib/limits'
import { formatDateTime, markdownToPlain, truncate } from '@/lib/text'
import { cn } from '@/lib/utils'

const TASK_ICON = { generate: Sparkles, translate: Languages, summarize: AlignLeft } as const
const FILTERS: { id: TaskId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'generate', label: 'Generation' },
  { id: 'translate', label: 'Translation' },
  { id: 'summarize', label: 'Summaries' },
]

async function copyOutput(text: string) {
  const ok = await copyToClipboard(markdownToPlain(text))
  if (ok) toast.success('Copied to clipboard')
  else toast.error('Could not copy. Select the text and copy it manually.')
}

function downloadItem(item: HistoryItem) {
  downloadTextFile(`textgen-${item.task}-${stamp()}.txt`, markdownToPlain(item.output))
  toast.success('Download started')
}

export function HistoryView() {
  const history = useHistory()
  const [filter, setFilter] = useState<TaskId | 'all'>('all')
  const [selected, setSelected] = useState<HistoryItem | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const items = filter === 'all' ? history : history.filter((h) => h.task === filter)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <ToolHeader
          icon={History}
          title="Recent History"
          description="Your latest results, stored privately in this browser. Reopen, copy or download any of them."
        />
        {history.length > 0 && (
          <Button variant="outline" onClick={() => setConfirmClear(true)}>
            <Trash2 className="size-4" />
            Clear all
          </Button>
        )}
      </div>

      <div role="group" aria-label="Filter history" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              filter === f.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-accent',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card">
          <EmptyState
            icon={History}
            title={history.length === 0 ? 'No history yet' : 'Nothing in this category'}
            description={
              history.length === 0
                ? 'Run a generation, translation or summary and it will be saved here (if history saving is on in Settings).'
                : 'Try another filter to see your other results.'
            }
          />
        </div>
      ) : (
        <ul className="grid gap-4">
          {items.map((item) => {
            const Icon = TASK_ICON[item.task]
            return (
              <li key={item.id} className="rounded-2xl border bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Badge variant="secondary" className="gap-1.5">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {TASK_META[item.task].label}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{item.meta}</span>
                  <time className="ml-auto text-xs text-muted-foreground" dateTime={new Date(item.createdAt).toISOString()}>
                    {formatDateTime(item.createdAt)}
                  </time>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Input</p>
                    <p className="mt-1 text-sm text-pretty">{truncate(item.input, 220)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Output</p>
                    <p className="mt-1 text-sm text-pretty">{truncate(markdownToPlain(item.output), 220)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                  <Button size="sm" variant="outline" onClick={() => setSelected(item)}>
                    View
                  </Button>
                  <Button size="sm" variant="outline" render={<Link href={`${TASK_META[item.task].href}?history=${item.id}`} />}>
                    <ExternalLink className="size-4" />
                    Reopen
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => copyOutput(item.output)}>
                    <Copy className="size-4" />
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-destructive hover:text-destructive"
                    onClick={() => {
                      removeHistory(item.id)
                      toast.success('Removed from history')
                    }}
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{TASK_META[selected.task].label}</DialogTitle>
                <DialogDescription>
                  {selected.meta} · {formatDateTime(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Input</p>
                  <p className="mt-1 max-h-48 overflow-y-auto rounded-xl bg-muted p-3 text-sm whitespace-pre-wrap">{selected.input}</p>
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Output</p>
                  <p className="mt-1 rounded-xl border p-3 text-sm whitespace-pre-wrap">{markdownToPlain(selected.output)}</p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => downloadItem(selected)}>
                  <Download className="size-4" />
                  Download
                </Button>
                <Button onClick={() => copyOutput(selected.output)}>
                  <Check className="size-4" />
                  Copy output
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Clear all history?</DialogTitle>
            <DialogDescription>This permanently removes all {history.length} saved results from this browser.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                clearHistory()
                setConfirmClear(false)
                toast.success('History cleared')
              }}
            >
              Clear history
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
