'use client'

import {
  AlignLeft,
  History,
  Info,
  Languages,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

export const SIDEBAR_ITEMS: { href: string; label: string; icon: LucideIcon; group: 'main' | 'tools' | 'more' }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { href: '/dashboard/generate', label: 'Text Generation', icon: Sparkles, group: 'tools' },
  { href: '/dashboard/translate', label: 'Translation', icon: Languages, group: 'tools' },
  { href: '/dashboard/summarize', label: 'Summarization', icon: AlignLeft, group: 'tools' },
  { href: '/dashboard/history', label: 'Recent History', icon: History, group: 'more' },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings, group: 'more' },
  { href: '/dashboard/about', label: 'About', icon: Info, group: 'more' },
]

const GROUP_LABEL = { main: null, tools: 'AI Tools', more: 'Workspace' } as const

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const groups = ['main', 'tools', 'more'] as const

  return (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-2">
      {groups.map((group) => (
        <div key={group}>
          {GROUP_LABEL[group] && (
            <p className="mb-2 px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">{GROUP_LABEL[group]}</p>
          )}
          <ul className="space-y-1">
            {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => {
              const active = item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    <item.icon className="size-4.5" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const current = SIDEBAR_ITEMS.find((i) => (i.href === '/dashboard' ? pathname === i.href : pathname.startsWith(i.href)))

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card lg:flex">
        <div className="flex h-16 items-center px-6">
          <Logo href="/dashboard" />
        </div>
        <SidebarNav />
        <div className="border-t p-4">
          <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            ← Back to website
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="glass sticky top-0 z-20 flex h-16 items-center gap-3 border-x-0 border-t-0 px-4 sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
              <SheetDescription className="sr-only">Navigate between tools and workspace pages</SheetDescription>
              <div className="flex h-16 items-center px-6">
                <Logo href="/dashboard" />
              </div>
              <SidebarNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <p className="text-sm font-medium">{current?.label ?? 'Dashboard'}</p>

          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" render={<Link href="/" />}>
              Website
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
