'use client'

import { useState } from 'react'
import { HistoryBrowser } from '@/components/history/history-browser'
import { RecordedPayments } from '@/components/history/recorded-payments'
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
        description="Every deposit you've sent and every payment Smart Piggy has recorded for you. Filter by review status or transfer date to find a specific payment."
      />
      <HistoryBrowser onResend={setResend} />
      <RecordedPayments />
      <DepositDialog open={resend !== null} previous={resend} onClose={() => setResend(null)} />
    </div>
  )
}
