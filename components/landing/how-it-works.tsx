import { Download, MousePointerClick, PenLine } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from './section-heading'

const STEPS = [
  { icon: MousePointerClick, title: 'Select your desired AI tool', text: 'Choose text generation, translation, or summarization from the dashboard.' },
  { icon: PenLine, title: 'Enter your text or prompt', text: 'Describe what you need or paste your content, then adjust tone, language, or length.' },
  { icon: Download, title: 'Generate and use your result', text: 'Review the output, then copy it, download it as a TXT file, or reopen it later from history.' },
] as const

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y bg-secondary/50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading eyebrow="How it works" title="From idea to result in three steps" />
        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          <div
            aria-hidden="true"
            className="absolute top-7 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
          />
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.1}>
              <li className="relative flex flex-col items-center text-center">
                <span className="relative grid size-14 place-items-center rounded-2xl border bg-card shadow-soft">
                  <step.icon className="size-6 text-primary" aria-hidden="true" />
                  <span className="bg-brand-gradient absolute -top-2 -right-2 grid size-6 place-items-center rounded-full text-xs font-semibold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-balance">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-pretty text-muted-foreground">{step.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
