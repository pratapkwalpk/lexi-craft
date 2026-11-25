'use client'

import { Cpu, Monitor, Moon, Settings, Sun, Trash2 } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ToolHeader } from '@/components/tools/tool-header'
import { clearHistory, TASK_META, updateSettings, useHistory, useSettings } from '@/lib/history'
import type { TaskId } from '@/lib/limits'
import { cn } from '@/lib/utils'

const THEMES = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
] as const

const subscribeNoop = () => () => {}

function Card({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-6 shadow-soft">
      <h2 className="font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export function SettingsView({ models }: { models: Record<TaskId, string> }) {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false)
  const settings = useSettings()
  const history = useHistory()

  return (
    <div className="space-y-8">
      <ToolHeader icon={Settings} title="Settings" description="Appearance, history and model information." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Appearance" description="Choose how TextGen AI looks on this device.">
          <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2">
            {THEMES.map((t) => {
              const active = mounted && theme === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-sm font-medium transition-colors',
                    active ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-accent',
                  )}
                >
                  <t.icon className="size-5" aria-hidden="true" />
                  {t.label}
                </button>
              )
            })}
          </div>
        </Card>

        <Card title="History" description="Results are stored only in this browser. No account is needed.">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="save-history" className="text-sm">
              Save results to history
            </Label>
            <Switch
              id="save-history"
              checked={settings.saveHistory}
              onCheckedChange={(checked) => {
                updateSettings({ saveHistory: checked })
                toast.success(checked ? 'History saving turned on' : 'History saving turned off')
              }}
            />
          </div>
          <div className="mt-5 flex items-center justify-between gap-4 border-t pt-5">
            <p className="text-sm text-muted-foreground">
              {history.length} saved {history.length === 1 ? 'result' : 'results'}
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={history.length === 0}
              onClick={() => {
                clearHistory()
                toast.success('History cleared')
              }}
            >
              <Trash2 className="size-4" />
              Clear history
            </Button>
          </div>
        </Card>
      </div>

      <Card
        title="AI models"
        description="Each tool is routed to its own model through Vercel AI Gateway. Models can be changed on the server with environment variables."
      >
        <ul className="divide-y rounded-xl border">
          {(Object.keys(models) as TaskId[]).map((task) => (
            <li key={task} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <Cpu className="size-4 text-primary" aria-hidden="true" />
                {TASK_META[task].label}
              </span>
              <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs">{models[task]}</code>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
