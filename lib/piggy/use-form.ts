'use client'

import { useState } from 'react'
import { ApiError } from './client'

/** Submit state shared by the forms: the spinner, the banner and the per-field messages. */
export function useSubmit() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  function reset() {
    setError(null)
    setFieldErrors({})
  }

  async function submit(action: () => Promise<void>) {
    if (submitting) return
    reset()
    setSubmitting(true)
    try {
      await action()
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message)
        setFieldErrors(Object.fromEntries(Object.entries(caught.errors).map(([key, messages]) => [key, messages[0]])))
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return { submitting, error, fieldErrors, setFieldErrors, reset, submit }
}
