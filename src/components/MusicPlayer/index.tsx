import { useRef, useState } from 'react'
import styles from './styles.module.css'

interface MusicPlayerProps {
  audioUrl: string
  coverUrl?: string
  title?: string
  artist?: string
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainder}`
}

export default function MusicPlayer({ audioUrl, coverUrl, title, artist }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)
  const action = playing ? '暂停音乐' : '播放音乐'

  async function togglePlayback() {
    const audio = audioRef.current
    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      return
    }

    setError(false)
    try {
      if (audio.error) audio.load()
      await audio.play()
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === 'AbortError')) setError(true)
    }
  }

  function seek(value: number) {
    if (!audioRef.current || duration <= 0) return
    audioRef.current.currentTime = value
    setPosition(value)
  }

  return (
    <div className={styles.player} role="group" aria-label="音乐播放器">
      <div className={styles.cover} aria-hidden="true">
        {coverUrl ? <img src={coverUrl} alt="" width={64} height={64} loading="lazy" /> : '♪'}
      </div>
      <div className={styles.body}>
        {(title || artist) && (
          <div className={styles.trackInfo}>
            {title && <span className={styles.trackTitle}>{title}</span>}
            {title && artist && ' - '}
            {artist && <span className={styles.artist}>{artist}</span>}
          </div>
        )}
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.playButton}
            aria-label={action}
            onClick={togglePlayback}
            disabled={!audioUrl}
          >
            <span className={playing ? styles.pauseIcon : styles.playIcon} aria-hidden="true" />
          </button>
          <div className={styles.timeline}>
            <input
              type="range"
              min={0}
              max={duration}
              step="any"
              value={Math.min(position, duration)}
              disabled={duration <= 0}
              aria-label="音乐播放进度"
              aria-valuetext={formatTime(position)}
              onChange={event => seek(event.currentTarget.valueAsNumber)}
            />
            <div className={styles.times} aria-hidden="true">
              <span>{formatTime(position)}</span>
              <span>{duration > 0 ? formatTime(duration) : '–:––'}</span>
            </div>
          </div>
        </div>
        {error && <span className={styles.status} role="status">音频加载失败，请重试。</span>}
        {!audioUrl && <span className={styles.status}>音频待添加</span>}
      </div>
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onDurationChange={({ currentTarget }) => setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0)}
        onTimeUpdate={({ currentTarget }) => setPosition(currentTarget.currentTime)}
        onError={() => {
          setPlaying(false)
          setError(true)
        }}
      />
    </div>
  )
}
