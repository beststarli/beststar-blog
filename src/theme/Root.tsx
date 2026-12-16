import { useLocation } from '@docusaurus/router'
import type { ReactNode } from 'react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { useEffect } from 'react'

const articleImageSelector = 'article .markdown img'

function setArticleImageOrientation(image: HTMLImageElement) {
  if (!image.naturalWidth || !image.naturalHeight) return
  if (image.hasAttribute('width') || image.hasAttribute('height') || image.style.width || image.style.height) return

  image.dataset.articleImageOrientation = image.naturalWidth > image.naturalHeight ? 'landscape' : 'portrait'
}

export default function Root({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()

  useEffect(() => {
    const onImageLoad = ({ target }: Event) => {
      if (target instanceof HTMLImageElement && target.matches(articleImageSelector)) {
        setArticleImageOrientation(target)
      }
    }

    // Image load events do not bubble. Capture them for lazy and dynamically loaded images.
    document.addEventListener('load', onImageLoad, true)
    document.querySelectorAll<HTMLImageElement>(articleImageSelector).forEach(setArticleImageOrientation)
    return () => document.removeEventListener('load', onImageLoad, true)
  }, [pathname])

  return (
    <>
      {children}
      <SpeedInsights />
    </>
  )
}
