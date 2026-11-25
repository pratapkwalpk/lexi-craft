import { Gauge, History, Layers, ShieldCheck, SlidersHorizontal, UserX } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from './section-heading'

const BENEFITS = [
  { icon: Layers, title: 'One platform, three tools', text: 'Stop switching between apps. Write, translate and summarize in a single workspace.' },
  { icon: SlidersHorizontal, title: 'Control over the result', text: 'Tune content type, tone, length, language pair and summary style for every request.' },
  { icon: Gauge, title: 'Fast and responsive', text: 'Clear loading states and quick results, with a layout that works on any screen.' },
  { icon: UserX, title: 'No account required', text: 'Open the dashboard and start working. Sign-in is optional, never a barrier.' },
  { icon: History, title: 'Recent history', text: 'Reopen, copy or download earlier results from your history in this browser.' },
  { icon: ShieldCheck, title: 'Keys stay on the server', text: 'All AI requests go through secure backend routes, so credentials are never exposed to the browser.' },
] as const

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <SectionHeading
        eyebrow="Why choose TextGen AI?"
        title="Key benefits for students and professionals"
        description="Built to be simple enough for a first-time user and capable enough for daily work."
      />
      <div className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {BENEFITS.map((b, i) => (
          <Reveal key={b.title} delay={(i % 3) * 0.07}>
            <div className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                <b.icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold tracking-tight">{b.title}</h3>
                <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{b.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
