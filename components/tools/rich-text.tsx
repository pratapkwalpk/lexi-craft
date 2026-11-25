import { Fragment } from 'react'
import { cn } from '@/lib/utils'

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i} className="rounded-sm bg-primary/10 px-1 font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

type Block =
  | { type: 'heading'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'p'; text: string }

function parse(text: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join('\n') })
    paragraph = []
  }

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const heading = line.match(/^#{1,6}\s+(.*)$/)
    const bullet = line.match(/^[-*•]\s+(.*)$/)
    const numbered = line.match(/^\d+[.)]\s+(.*)$/)
    const last = blocks[blocks.length - 1]

    if (!line) flush()
    else if (heading) {
      flush()
      blocks.push({ type: 'heading', text: heading[1] })
    } else if (bullet) {
      flush()
      if (last?.type === 'ul') last.items.push(bullet[1])
      else blocks.push({ type: 'ul', items: [bullet[1]] })
    } else if (numbered) {
      flush()
      if (last?.type === 'ol') last.items.push(numbered[1])
      else blocks.push({ type: 'ol', items: [numbered[1]] })
    } else paragraph.push(line)
  }
  flush()
  return blocks
}

/** Minimal, dependency-free renderer for the light markdown the models are asked to produce. */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('space-y-3 text-[0.95rem] leading-7 text-foreground/90', className)}>
      {parse(text).map((block, i) => {
        if (block.type === 'heading')
          return (
            <h3 key={i} className="pt-1 text-base font-semibold tracking-tight text-foreground">
              {inline(block.text)}
            </h3>
          )
        if (block.type === 'ul')
          return (
            <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-primary">
              {block.items.map((item, j) => (
                <li key={j}>{inline(item)}</li>
              ))}
            </ul>
          )
        if (block.type === 'ol')
          return (
            <ol key={i} className="list-decimal space-y-1.5 pl-5 marker:font-medium marker:text-primary">
              {block.items.map((item, j) => (
                <li key={j}>{inline(item)}</li>
              ))}
            </ol>
          )
        if (block.type !== 'p') return null
        return (
          <p key={i} className="whitespace-pre-line">
            {inline(block.text)}
          </p>
        )
      })}
    </div>
  )
}
