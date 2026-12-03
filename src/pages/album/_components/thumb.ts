const COS_HOST = /\.cos\.[\w-]+\.myqcloud\.com$/i

export function thumbUrl(src: string, width: number): string {
    if (!URL.canParse(src)) return src

    const url = new URL(src)
    if (!COS_HOST.test(url.hostname)) return src

    // Keep any existing query parameters and put the COS processing rule first.
    const query = url.search.slice(1)
    url.search = `imageMogr2/auto-orient/thumbnail/${width}x/format/webp/quality/76/strip${query ? `&${query}` : ''}`
    return url.href
}
