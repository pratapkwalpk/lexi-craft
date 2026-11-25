import type { Metadata } from 'next'
import { Suspense } from 'react'
import { GenerateWorkspace } from '@/components/tools/generate-workspace'

export const metadata: Metadata = { title: 'Text Generation' }

export default function GeneratePage() {
  return (
    <Suspense>
      <GenerateWorkspace />
    </Suspense>
  )
}
