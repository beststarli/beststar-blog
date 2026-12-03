import type { ReactNode } from 'react'
import { SpeedInsights } from '@vercel/speed-insights/react'

export default function Root({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SpeedInsights />
    </>
  )
}
