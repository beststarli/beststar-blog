import Translate, { translate } from '@docusaurus/Translate'
import cosPhotos from '@site/data/album'
import albumTitles from '@site/data/album-titles'
import MyLayout from '@site/src/theme/MyLayout'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AlbumCard from './_components/AlbumCard'
import { getPhotoRatio, masonryLayout } from './_layout'
import Lightbox from './_components/Lightbox'
import styles from './styles.module.css'

const TITLE = translate({ id: 'theme.album.title', message: '相册' })
const DESCRIPTION = translate({ id: 'theme.album.description', message: '照片是情绪表达的载体' })

const BATCH_SIZE = 32
const PRELOAD_MARGIN = 600

const allPhotos = cosPhotos.map((photo) => {
    if (!URL.canParse(photo.src)) return photo

    const objectKey = decodeURIComponent(new URL(photo.src).pathname.slice(1))
    const title = Object.hasOwn(albumTitles, objectKey) ? albumTitles[objectKey]?.trim() : undefined
    return title ? { ...photo, title } : photo
})

function useColumnCount(): number {
    const [cols, setCols] = useState(4)
    useEffect(() => {
        const update = () => {
            const width = window.innerWidth
            setCols(width <= 360 ? 1 : width <= 768 ? 2 : width <= 1200 ? 3 : 4)
        }
        update()
        window.addEventListener('resize', update)
        return () => window.removeEventListener('resize', update)
    }, [])
    return cols
}

function AlbumHeader() {
    return (
        <section className="text-center">
            <h2>{TITLE}</h2>
            <p>{DESCRIPTION}</p>
        </section>
    )
}

export default function Album() {
    const [visibleCount, setVisibleCount] = useState(BATCH_SIZE)
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
    const sentinelRef = useRef<HTMLDivElement>(null)
    const columnCount = useColumnCount()
    const hasMore = visibleCount < allPhotos.length

    const visiblePhotos = useMemo(() => allPhotos.slice(0, visibleCount), [visibleCount])
    const ratios = useMemo(() => visiblePhotos.map(getPhotoRatio), [visiblePhotos])
    const columns = useMemo(() => masonryLayout(ratios, columnCount), [ratios, columnCount])

    useEffect(() => {
        const sentinel = sentinelRef.current
        if (!hasMore || !sentinel) return

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return
            observer.disconnect()
            setVisibleCount(count => Math.min(count + BATCH_SIZE, allPhotos.length))
        }, { rootMargin: `0px 0px ${PRELOAD_MARGIN}px 0px` })

        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [hasMore, visibleCount])

    const closeLightbox = useCallback(() => setLightboxIndex(null), [])
    const goPrev = useCallback(() => setLightboxIndex(p => (p !== null && p > 0 ? p - 1 : allPhotos.length - 1)), [])
    const goNext = useCallback(() => setLightboxIndex(p => (p !== null && p < allPhotos.length - 1 ? p + 1 : 0)), [])

    if (allPhotos.length === 0) {
        return (
            <MyLayout title={TITLE} description={DESCRIPTION} maxWidth={1280}>
                <main className="margin-vert--lg">
                    <AlbumHeader />
                    <section className="margin-top--lg margin-bottom--xl">
                        <div className="padding-vert--md container text-center">
                            <div className={styles.emptyState}>
                                <span className={styles.emptyIcon}>📸</span>
                                <h3><Translate id="theme.album.empty.title">暂无照片</Translate></h3>
                                <p><Translate id="theme.album.empty.description">请在 data/album.ts 中添加照片 URL</Translate></p>
                            </div>
                        </div>
                    </section>
                </main>
            </MyLayout>
        )
    }

    return (
        <MyLayout title={TITLE} description={DESCRIPTION} maxWidth={1280}>
            <main className="margin-vert--lg">
                <AlbumHeader />

                <p className="text-center text-sm text-gray-400 dark:text-gray-500">
                    {allPhotos.length}
                    {' '}
                    <Translate id="theme.album.unit">张照片</Translate>
                </p>

                <section className="margin-top--md" aria-label={TITLE}>
                    <div className={styles.masonry}>
                        {columns.map((column, columnIndex) => (
                            <div key={columnIndex} className={styles.column}>
                                {column.map((photoIndex) => {
                                    const photo = visiblePhotos[photoIndex]
                                    if (!photo) return null

                                    return (
                                        <AlbumCard
                                            key={photoIndex}
                                            photo={photo}
                                            index={photoIndex}
                                            ratio={getPhotoRatio(photo)}
                                            onClick={() => setLightboxIndex(photoIndex)}
                                        />
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                    {hasMore && <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />}
                </section>
            </main>

            {lightboxIndex !== null && (
                <Lightbox
                    photos={allPhotos}
                    currentIndex={lightboxIndex}
                    onClose={closeLightbox}
                    onPrev={goPrev}
                    onNext={goNext}
                />
            )}
        </MyLayout>
    )
}
