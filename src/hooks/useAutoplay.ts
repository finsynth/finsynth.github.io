import { useEffect, useRef, useState } from 'react'

/** Steps through `count` items every `ms` while `ref` is on screen. The first pick by the reader
    ends it for good, and it never starts when reduced motion is on. */
export default function useAutoplay<T extends HTMLElement>(count: number, ms: number) {
  const ref = useRef<T>(null)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState(false)
  const [visible, setVisible] = useState(false)
  const playing = visible && !picked

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setStep((s) => (s + 1) % count), ms)
    return () => clearTimeout(t)
  }, [playing, step, count, ms])

  const stop = () => setPicked(true)
  const pick = (i: number) => {
    stop()
    setStep(i)
  }
  return { ref, step, pick, stop, playing }
}
