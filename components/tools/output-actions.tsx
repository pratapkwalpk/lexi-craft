'use client'

import { Check, Copy, Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { copyToClipboard, downloadTextFile, stamp } from '@/lib/browser'

type Props = {
  text: string
  filename: string
  onRegenerate?: () => void
  busy?: boolean
  regenerateLabel?: string
}

export function OutputActions({ text, filename, onRegenerate, busy, regenerateLabel = 'Regenerate' }: Props) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopied(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(false), 1800)
    } else toast.error('Could not copy. Select the text and copy it manually.')
  }

  function download() {
    downloadTextFile(`${filename}-${stamp()}`, text)
    toast.success('Download started')
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={copy} disabled={!text}>
        {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <Button variant="outline" size="sm" onClick={download} disabled={!text}>
        <Download className="size-4" />
        Download TXT
      </Button>
      {onRegenerate && (
        <Button variant="outline" size="sm" onClick={onRegenerate} disabled={busy || !text}>
          <RefreshCw className={busy ? 'size-4 animate-spin' : 'size-4'} />
          {regenerateLabel}
        </Button>
      )}
    </div>
  )
}
