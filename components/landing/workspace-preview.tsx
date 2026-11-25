'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlignLeft, ArrowRight, Languages, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const TABS = [
  {
    id: 'generate',
    label: 'Generate',
    icon: Sparkles,
    href: '/dashboard/generate',
    chips: ['Email', 'Professional', 'Short'],
    input: 'Write a short email asking my professor for an extension on the NLP assignment.',
    output:
      'Dear Professor Sharma,\n\nI hope you are well. I am writing to request a two-day extension on the NLP assignment due this Friday, as I am still finalising my evaluation results. I would be grateful for your consideration.\n\nSincerely,\nAnanya',
  },
  {
    id: 'translate',
    label: 'Translate',
    icon: Languages,
    href: '/dashboard/translate',
    chips: ['English', 'Hindi'],
    input: 'Knowledge is power, but only when it is shared.',
    output: 'ज्ञान शक्ति है, लेकिन तभी जब उसे साझा किया जाए।',
  },
  {
    id: 'summarize',
    label: 'Summarize',
    icon: AlignLeft,
    href: '/dashboard/summarize',
    chips: ['Balanced', 'Bullet Points'],
    input: 'Transformer models use attention to weigh every word against every other word, which lets one pre-trained model be reused for translation, summarization, and more…',
    output:
      '- **Transformers** use attention to relate all words in a passage.\n- One **pre-trained model** can serve many language tasks.\n- Outputs should still be **reviewed by a person**.',
  },
] as const

export function WorkspacePreview() {
  const [active, setActive] = useState<(typeof TABS)[number]['id']>('generate')
  const reduce = useReducedMotion()
  const tab = TABS.find((t) => t.id === active) ?? TABS[0]

  return (
    <div className="glass relative rounded-3xl p-3 shadow-soft">
      <div
        aria-hidden="true"
        className="bg-brand-gradient absolute -inset-4 -z-10 rounded-[2rem] opacity-20 blur-3xl"
      />
      <div className="rounded-2xl bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          </div>
          <span className="text-xs text-muted-foreground">Example workspace</span>
        </div>

        <div role="tablist" aria-label="Preview a tool" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all',
                active === t.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab.id}
            role="tabpanel"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-4 space-y-3"
          >
            <div className="flex flex-wrap gap-1.5">
              {tab.chips.map((chip) => (
                <span key={chip} className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                  {chip}
                </span>
              ))}
            </div>
            <div className="rounded-xl border bg-background p-3.5 text-sm leading-6 text-muted-foreground">{tab.input}</div>
            <div className="min-h-40 rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-sm leading-6 whitespace-pre-line">
              {tab.output.replace(/\*\*/g, '')}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">Sample output for illustration</span>
              <Link
                href={tab.href}
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Try it yourself <ArrowRight className="size-4" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
