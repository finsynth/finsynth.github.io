import { useEffect, useRef, useState } from 'react'

/** Plays `durations` (ms per beat) round and round while `ref` is on screen. `at` keeps counting
    up across passes. With reduced motion on it starts paused, on the beat `stillAt`. */
export default function useFilm<T extends HTMLElement>(durations: number[], stillAt: number) {
  const ref = useRef<T>(null)
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const ms = durations[at % durations.length]

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPaused(true)
      setAt(stillAt)
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [stillAt])

  useEffect(() => {
    if (!visible || paused) return
    const t = setTimeout(() => setAt((n) => n + 1), ms)
    return () => clearTimeout(t)
  }, [visible, paused, at, ms])

  return { ref, at, seek: setAt, paused, setPaused }
}
