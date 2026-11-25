import Link from 'next/link'
import { Logo } from '@/components/logo'

const NAVIGATION = [
  { href: '/', label: 'Home' },
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#about', label: 'About' },
  { href: '/dashboard', label: 'Dashboard' },
]

const TOOLS = [
  { href: '/dashboard/generate', label: 'Text Generation' },
  { href: '/dashboard/translate', label: 'Translation' },
  { href: '/dashboard/summarize', label: 'Summarization' },
  { href: '/dashboard/history', label: 'Recent History' },
]

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Footer() {
  return (
    <footer className="border-t bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-pretty text-muted-foreground">
              An AI platform that combines text generation, multilingual translation and summarization in one place.
              Your Words. Smarter. Faster.
            </p>
          </div>
          <FooterLinks title="Navigation" links={NAVIGATION} />
          <FooterLinks title="Features" links={TOOLS} />
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} TextGen AI. All rights reserved.</p>
          <p>Academic project · IILM University, Greater Noida</p>
        </div>
      </div>
    </footer>
  )
}
