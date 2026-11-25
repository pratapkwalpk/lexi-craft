import { AlignLeft, ArrowRight, Languages, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from './section-heading'

export const FEATURES = [
  {
    title: 'AI Text Generation',
    description: 'Generate meaningful, structured, and context-aware content using AI.',
    detail: 'Essays, emails, blogs, stories and reports in the tone and length you choose.',
    icon: Sparkles,
    href: '/dashboard/generate',
  },
  {
    title: 'Smart Translation',
    description: 'Translate text between supported languages while preserving meaning and context.',
    detail: '20 languages including Hindi, Spanish, French, German, Arabic, Chinese and Japanese.',
    icon: Languages,
    href: '/dashboard/translate',
  },
  {
    title: 'Intelligent Summarization',
    description: 'Convert lengthy documents and paragraphs into concise, understandable summaries.',
    detail: 'Pick a length, choose prose or bullet points, and see how much shorter it got.',
    icon: AlignLeft,
    href: '/dashboard/summarize',
  },
] as const

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <SectionHeading
        eyebrow="Features"
        title="Three powerful tools. One simple workspace."
        description="Each tool works independently, so you can jump straight to the task you need."
      />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.title} delay={i * 0.08}>
            <Link
              href={feature.href}
              className="group relative flex h-full flex-col rounded-3xl border bg-card p-7 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40"
            >
              <span className="bg-brand-gradient grid size-12 place-items-center rounded-2xl text-white">
                <feature.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{feature.title}</h3>
              <p className="mt-2 text-pretty text-muted-foreground">{feature.description}</p>
              <p className="mt-4 text-sm text-pretty text-muted-foreground/80">{feature.detail}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                Open tool
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
