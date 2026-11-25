import type { LucideIcon } from 'lucide-react'

export function ToolHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <header className="flex items-start gap-4">
      <span className="bg-brand-gradient grid size-11 shrink-0 place-items-center rounded-2xl text-white shadow-soft">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
    </header>
  )
}
