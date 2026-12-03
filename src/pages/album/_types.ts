export interface AlbumPhoto {
    /** COS 图片 URL */
    src: string
    /** 图片标题（可选） */
    title?: string
    /** 拍摄日期（可选），如 2026-07 */
    date?: string
    /** 用于排版的图片宽度（自动旋转后） */
    width?: number
    /** 用于排版的图片高度（自动旋转后） */
    height?: number
    /** COS 对象版本标识，用于复用图片尺寸 */
    etag?: string
    /** 本地预览路径，用于 COS 无法在线处理的图片 */
    preview?: string
}
