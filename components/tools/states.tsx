import { AlertTriangle, KeyRound, type LucideIcon } from 'lucide-react'
import type { TaskError } from '@/hooks/use-task'
import { cn } from '@/lib/utils'

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="flex min-h-64 flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="max-w-xs text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4 p-5">
      <div className="flex items-center gap-3 text-sm font-medium text-primary">
        <span className="flex items-end gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 animate-bounce rounded-full bg-primary"
              style={{ animationDelay: `${i * 140}ms` }}
            />
          ))}
        </span>
        {label}
      </div>
      <div className="space-y-3" aria-hidden="true">
        {[100, 92, 96, 70, 84, 55].map((w, i) => (
          <div
            key={i}
            className="h-3 animate-pulse rounded-full bg-muted"
            style={{ width: `${w}%`, animationDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

const SETUP_ERROR_TITLES: Partial<Record<string, string>> = {
  AI_NOT_CONFIGURED: 'AI service not configured',
  AI_BILLING_REQUIRED: 'AI billing setup needed',
}

export function ErrorNotice({ error, className }: { error: TaskError; className?: string }) {
  const setupTitle = SETUP_ERROR_TITLES[error.code]
  const notConfigured = setupTitle !== undefined
  const Icon = notConfigured ? KeyRound : AlertTriangle
  return (
    <div
      role="alert"
      className={cn(
        'flex gap-3 rounded-xl border p-4 text-sm',
        notConfigured
          ? 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200'
          : 'border-destructive/30 bg-destructive/10 text-destructive',
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-medium">{setupTitle ?? 'Something went wrong'}</p>
        <p className="text-pretty opacity-90">{error.message}</p>
      </div>
    </div>
  )
}

export function CharCounter({ value, max, min = 0 }: { value: number; max: number; min?: number }) {
  const over = value > max
  const near = value > max * 0.9
  return (
    <span
      aria-live="polite"
      className={cn(
        'text-xs tabular-nums',
        over ? 'font-medium text-destructive' : near ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground',
      )}
    >
      {value.toLocaleString('en')} / {max.toLocaleString('en')}
      {min > 0 && value < min && value > 0 ? ` · min ${min}` : ''}
    </span>
  )
}
