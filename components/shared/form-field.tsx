import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface TextFieldProps extends React.ComponentProps<typeof Input> {
  id: string
  label: string
  error?: string
  hint?: string
  labelAction?: React.ReactNode
}

export function TextField({
  id,
  label,
  error,
  hint,
  labelAction,
  className,
  ...props
}: TextFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </Label>
        {labelAction}
      </div>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        className={cn('h-10 rounded-xl', className)}
        {...props}
      />
      {error ? (
        <p id={errorId} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
