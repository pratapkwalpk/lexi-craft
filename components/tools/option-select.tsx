'use client'

import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Option } from '@/lib/options'
import { cn } from '@/lib/utils'

type Props = {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly Option[]
  disabled?: boolean
  className?: string
  hideLabel?: boolean
}

export function OptionSelect({ id, label, value, onValueChange, options, disabled, className, hideLabel }: Props) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Label htmlFor={id} className={cn('text-xs font-medium text-muted-foreground', hideLabel && 'sr-only')}>
        {label}
      </Label>
      <Select items={options as Option[]} value={value} onValueChange={(v) => v && onValueChange(v as string)} disabled={disabled}>
        <SelectTrigger id={id} className="h-10 w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="max-h-72">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
