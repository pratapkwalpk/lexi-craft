import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SummarizeWorkspace } from '@/components/tools/summarize-workspace'

export const metadata: Metadata = { title: 'Summarization' }

export default function SummarizePage() {
  return (
    <Suspense>
      <SummarizeWorkspace />
    </Suspense>
  )
}
