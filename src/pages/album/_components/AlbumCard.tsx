import React, { useState } from 'react'
import type { AlbumPhoto } from '../_types'
import styles from '../styles.module.css'
import { thumbUrl } from './thumb'

const PREVIEW_WIDTHS = [320, 480, 640, 960]
const PREVIEW_SIZES = 'auto, (max-width: 360px) calc(100vw - 2rem), (max-width: 768px) calc((100vw - 2.5rem) / 2), (max-width: 1200px) calc((100vw - 3.2rem) / 3), 303px'

interface Props {
    photo: AlbumPhoto
    index: number
    ratio: number
    onClick: () => void
}

export default function AlbumCard({ photo, index, ratio, onClick }: Props) {
    const [error, setError] = useState(false)
    const preview = photo.preview ?? thumbUrl(photo.src, 480)
    const srcSet = !photo.preview && preview !== photo.src
        ? PREVIEW_WIDTHS.map(width => `${thumbUrl(photo.src, width)} ${width}w`).join(', ')
        : undefined

    const title = photo.title || `第 ${index + 1} 张照片`

    return (
        <button
            type="button"
            className={styles.card}
            onClick={onClick}
            aria-label={`查看原图：${title}`}
        >
            <span className={styles.media} style={{ aspectRatio: ratio }}>
                {error
                ? <span className={styles.errorFallback}>预览加载失败</span>
                : (
                    <img
                        sizes={srcSet ? PREVIEW_SIZES : undefined}
                        srcSet={srcSet}
                        src={preview}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        onError={() => setError(true)}
                        className={styles.image}
                    />
                )}
            </span>
            <span className={styles.caption} title={title}>
                <span className={styles.captionText}>{title}</span>
            </span>
        </button>
    )
}
