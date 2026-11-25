import { ArrowRight, UserRound } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Sign In' }

export default function SignInPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center px-4 py-12">
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10" />
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-soft">
        <div className="flex justify-center">
          <Logo />
        </div>
        <span className="mx-auto mt-8 grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Accounts are not enabled</h1>
        <p className="mt-3 text-sm text-pretty text-muted-foreground">
          Account sign-in has not been configured for this deployment, and TextGen AI does not require it. Every tool works
          without an account, and your recent history is stored privately in this browser.
        </p>
        <Button size="lg" className="mt-7 w-full" render={<Link href="/dashboard" />}>
          Continue to dashboard
          <ArrowRight className="size-4" />
        </Button>
        <Button variant="ghost" className="mt-2 w-full" render={<Link href="/" />}>
          Back to home
        </Button>
      </div>
    </main>
  )
}
