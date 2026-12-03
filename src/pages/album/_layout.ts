import type { AlbumPhoto } from './_types'

export function getPhotoRatio({ width, height }: AlbumPhoto): number {
    return width && height && width > 0 && height > 0 ? width / height : 4 / 3
}

export function masonryLayout(ratios: number[], columnCount: number): number[][] {
    const columns = Array.from({ length: columnCount }, () => ({
        photos: [] as number[],
        height: 0,
    }))

    ratios.forEach((ratio, index) => {
        const shortest = columns.reduce((a, b) => a.height <= b.height ? a : b)
        shortest.photos.push(index)
        // Column heights in units of card width, including the caption and gap.
        shortest.height += 1 / ratio + 0.2
    })

    return columns.map(column => column.photos)
}
