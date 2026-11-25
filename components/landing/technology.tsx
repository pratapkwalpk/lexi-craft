import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from './section-heading'

const PIPELINE = ['User input', 'Frontend', 'Backend API', 'Task router', 'NLP model', 'Output processing', 'Result']

const STACK = [
  { name: 'Next.js + React', role: 'App Router, API routes, TypeScript' },
  { name: 'Tailwind CSS + shadcn/ui', role: 'Design system and accessible components' },
  { name: 'Framer Motion', role: 'Subtle interface animation' },
  { name: 'Vercel AI SDK', role: 'Model calls through AI Gateway' },
  { name: 'Transformer language models', role: 'Generation, translation, summarization' },
  { name: 'Zod', role: 'Request validation on every endpoint' },
]

export function Technology() {
  return (
    <section id="technology" className="bg-navy text-navy-foreground">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-[oklch(0.78_0.12_285)] uppercase">Technology</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">The technology behind the platform</h2>
          <p className="mt-4 text-lg text-pretty text-navy-foreground/70">
            Every request is validated, routed to the model for that task, and processed on the server before it reaches your screen.
          </p>
        </Reveal>

        <Reveal className="mt-12">
          <ol className="flex flex-wrap items-center justify-center gap-2 text-sm">
            {PIPELINE.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-medium">{step}</span>
                {i < PIPELINE.length - 1 && <ArrowRight className="size-4 text-white/40" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map((item, i) => (
            <Reveal key={item.name} delay={(i % 3) * 0.06}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="mt-1 text-sm text-navy-foreground/65">{item.role}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
