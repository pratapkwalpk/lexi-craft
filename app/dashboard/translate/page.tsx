import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TranslateWorkspace } from '@/components/tools/translate-workspace'

export const metadata: Metadata = { title: 'Translation' }

export default function TranslatePage() {
  return (
    <Suspense>
      <TranslateWorkspace />
    </Suspense>
  )
}
