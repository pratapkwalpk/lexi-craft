import type { Metadata } from 'next'
import { SettingsView } from '@/components/dashboard/settings-view'
import { getModelTable } from '@/lib/ai/config'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return <SettingsView models={getModelTable()} />
}
