import { Info } from 'lucide-react'
import type { Metadata } from 'next'
import { ProjectInfo } from '@/components/about/project-info'
import { ToolHeader } from '@/components/tools/tool-header'

export const metadata: Metadata = { title: 'About' }

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <ToolHeader icon={Info} title="About TextGen AI" description="The project, the team, and the university behind it." />
      <ProjectInfo />
    </div>
  )
}
