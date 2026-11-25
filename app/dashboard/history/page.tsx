import type { Metadata } from 'next'
import { HistoryView } from '@/components/dashboard/history-view'

export const metadata: Metadata = { title: 'Recent History' }

export default function HistoryPage() {
  return <HistoryView />
}
