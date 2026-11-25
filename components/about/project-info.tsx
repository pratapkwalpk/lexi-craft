import { GraduationCap, Users } from 'lucide-react'

export const PROJECT_DESCRIPTION =
  'TextGen AI is an intelligent Natural Language Processing application designed to combine text generation, multilingual translation, and text summarization into one unified platform. It demonstrates the practical integration of pre-trained transformer-based NLP models through a simple and accessible interface.'

export const TEAM = ['Pratap Khandelwal', 'Kashish Sharma', 'Tanu Goyal'] as const

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
}

export function ProjectInfo() {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="rounded-3xl border bg-card p-7 shadow-soft lg:col-span-3">
        <p className="text-lg leading-8 text-pretty text-foreground/90">{PROJECT_DESCRIPTION}</p>
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
          <GraduationCap className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-sm text-pretty">
            This is an academic project developed at <strong className="font-semibold">IILM University, Greater Noida</strong>,
            Department of Computer Science and Engineering.
          </p>
        </div>
      </div>

      <div className="rounded-3xl border bg-card p-7 shadow-soft lg:col-span-2">
        <h3 className="flex items-center gap-2 font-semibold tracking-tight">
          <Users className="size-4 text-primary" aria-hidden="true" />
          Project team
        </h3>
        <ul className="mt-4 space-y-3">
          {TEAM.map((name) => (
            <li key={name} className="flex items-center gap-3">
              <span className="bg-brand-gradient grid size-10 place-items-center rounded-full text-sm font-semibold text-white" aria-hidden="true">
                {initials(name)}
              </span>
              <span className="font-medium">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
