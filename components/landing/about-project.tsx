import { ProjectInfo } from '@/components/about/project-info'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from './section-heading'

export function AboutProject() {
  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <SectionHeading eyebrow="About" title="About the project" />
      <Reveal className="mt-12">
        <ProjectInfo />
      </Reveal>
    </section>
  )
}
