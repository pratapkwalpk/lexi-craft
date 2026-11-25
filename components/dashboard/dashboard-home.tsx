'use client'

import { AlignLeft, ArrowRight, Clock, History, Languages, Sparkles, Zap } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FEATURES } from '@/components/landing/features'
import { EmptyState } from '@/components/tools/states'
import { TASK_META, useHistory } from '@/lib/history'
import type { TaskId } from '@/lib/limits'
import { countWords, timeAgo, truncate } from '@/lib/text'

const TASK_ICON = { generate: Sparkles, translate: Languages, summarize: AlignLeft } as const

const QUICK_ACTIONS = [
  { label: 'Write an email', href: '/dashboard/generate?type=email', icon: Sparkles },
  { label: 'Translate to Hindi', href: '/dashboard/translate?to=hi', icon: Languages },
  { label: 'Summarize notes', href: '/dashboard/summarize', icon: AlignLeft },
  { label: 'View history', href: '/dashboard/history', icon: History },
] as const

export function DashboardHome() {
  const history = useHistory()
  const recent = history.slice(0, 5)
  const counts = (['generate', 'translate', 'summarize'] as TaskId[]).map((task) => ({
    task,
    count: history.filter((h) => h.task === task).length,
  }))
  const wordsProduced = history.reduce((sum, h) => sum + countWords(h.output), 0)

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border bg-card p-7 shadow-soft sm:p-10">
        <div aria-hidden="true" className="bg-brand-gradient absolute -top-24 -right-24 size-72 rounded-full opacity-15 blur-3xl" />
        <p className="text-sm font-medium text-primary">Welcome to TextGen AI</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">What would you like to create today?</h1>
        <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">
          Generate content, translate between languages, or summarize long documents. Pick a tool below to get started.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {QUICK_ACTIONS.map((a) => (
            <Button key={a.label} variant="outline" size="sm" render={<Link href={a.href} />}>
              <a.icon className="size-4" />
              {a.label}
            </Button>
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="sr-only">
          AI tools
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="group flex flex-col rounded-2xl border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <span className="bg-brand-gradient grid size-10 place-items-center rounded-xl text-white">
                <f.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-1.5 flex-1 text-sm text-pretty text-muted-foreground">{f.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="activity-heading" className="rounded-2xl border bg-card shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 id="activity-heading" className="font-semibold tracking-tight">
              Recent activity
            </h2>
            {history.length > 0 && (
              <Link href="/dashboard/history" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            )}
          </div>
          {recent.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No activity yet"
              description="Results you generate, translate or summarize will appear here."
            />
          ) : (
            <ul className="divide-y">
              {recent.map((item) => {
                const Icon = TASK_ICON[item.task]
                return (
                  <li key={item.id}>
                    <Link
                      href={`${TASK_META[item.task].href}?history=${item.id}`}
                      className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-accent/50"
                    >
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium">{TASK_META[item.task].label}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-muted-foreground">{truncate(item.input, 90)}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="usage-heading" className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 id="usage-heading" className="flex items-center gap-2 font-semibold tracking-tight">
            <Zap className="size-4 text-primary" aria-hidden="true" />
            Your usage
          </h2>
          {history.length === 0 ? (
            <p className="mt-4 text-sm text-pretty text-muted-foreground">
              Usage statistics are calculated from your saved history. Run a task to see them here.
            </p>
          ) : (
            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-muted-foreground">Total results</dt>
                <dd className="text-3xl font-semibold tracking-tight">{history.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Words produced</dt>
                <dd className="text-3xl font-semibold tracking-tight">{wordsProduced.toLocaleString()}</dd>
              </div>
              <div className="space-y-2 border-t pt-4">
                {counts.map(({ task, count }) => (
                  <div key={task} className="flex items-center justify-between text-sm">
                    <dt className="text-muted-foreground">{TASK_META[task].label}</dt>
                    <dd className="font-medium">{count}</dd>
                  </div>
                ))}
              </div>
            </dl>
          )}
        </section>
      </div>
    </div>
  )
}
