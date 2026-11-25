import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('bg-brand-gradient grid size-8 place-items-center rounded-xl text-white shadow-sm', className)}
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 6h14M12 6v12" />
        <path d="M17.5 14.5l.9 1.8 1.8.9-1.8.9-.9 1.8-.9-1.8-1.8-.9 1.8-.9z" fill="currentColor" strokeWidth="1" />
      </svg>
    </span>
  )
}

export function Logo({ href = '/', className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 rounded-lg font-semibold tracking-tight', className)}>
      <LogoMark />
      <span className="text-[1.05rem]">
        TextGen <span className="text-gradient">AI</span>
      </span>
    </Link>
  )
}
