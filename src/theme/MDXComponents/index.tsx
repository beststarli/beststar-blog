import type { ReactNode } from 'react'
import MDXComponents from '@theme-original/MDXComponents'

function Answer({ children }: { children: ReactNode }) {
  return <div className="answer-block">{children}</div>
}

export default { ...MDXComponents, Answer }
