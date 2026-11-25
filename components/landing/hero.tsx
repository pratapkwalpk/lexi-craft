import { ArrowRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/reveal'
import { Button } from '@/components/ui/button'
import { WorkspacePreview } from './workspace-preview'

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute top-[-12rem] left-1/2 -z-10 size-[40rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pt-24 lg:pb-28">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            Your Words. Smarter. Faster.
          </div>
          <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Transform Your Text with the Power of <span className="text-gradient">AI.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-pretty text-muted-foreground">
            Generate meaningful content, translate across languages, and summarize lengthy documents — all through one
            intelligent platform.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" className="h-11 px-5 text-base" render={<Link href="/dashboard" />}>
              Start Creating
              <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" className="h-11 px-5 text-base" render={<Link href="/#features" />}>
              Explore Features
            </Button>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm">
            {[
              ['3', 'AI tools in one place'],
              ['20', 'languages supported'],
              ['0', 'sign-up required'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="text-2xl font-semibold tracking-tight">{value}</span>
                  <span className="ml-2 text-muted-foreground">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.12}>
          <WorkspacePreview />
        </Reveal>
      </div>
    </section>
  )
}
