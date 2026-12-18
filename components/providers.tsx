'use client'

import { useCrossTabSync } from '@/lib/store'

export function Providers({ children }: { children: React.ReactNode }) {
  useCrossTabSync()
  return <>{children}</>
}
