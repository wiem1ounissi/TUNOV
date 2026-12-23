
'use client'

import { useRef, useState } from 'react'

export default function SiteAudio() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  async function toggleAudio() {
    if (!audioRef.current) return

    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      try {
        await audioRef.current.play()
        setPlaying(true)
      } catch (error) {
        console.error('Audio error:', error)
      }
    }
  }

  return (
    <>
      <audio ref={audioRef} src="/audio/tunova.mp3" loop />

      <button
        onClick={toggleAudio}
        className="audio-button"
      >
        {playing ? 'Ⅱ SOUND ON' : '♫ SOUND OFF'}
      </button>
    </>
  )
}
