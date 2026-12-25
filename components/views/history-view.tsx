'use client'

import { useState } from 'react'
import { HistoryBrowser } from '@/components/history/history-browser'
import { DepositDialog } from '@/components/savings/deposit-dialog'
import { PageHeader } from '@/components/shared/page-header'
import type { Deposit } from '@/lib/piggy/types'

export function HistoryView() {
  const [resend, setResend] = useState<Deposit | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Transactions"
        title="History"
        description="Every deposit you've recorded, newest first. Filter by review status or transfer date to find a specific payment."
      />
      <HistoryBrowser onResend={setResend} />
      <DepositDialog open={resend !== null} previous={resend} onClose={() => setResend(null)} />
    </div>
  )
}
