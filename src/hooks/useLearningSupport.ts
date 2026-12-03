import { useCallback, useEffect, useRef, useState } from 'react'

export function useLearningSupport(hints: string[], timing = 30_000) {
  const [stage, setStage] = useState(0)
  const [message, setMessage] = useState('')
  const lastInteraction = useRef(0)

  const interact = useCallback(() => {
    lastInteraction.current = Date.now()
  }, [])

  const requestHint = useCallback(() => {
    setStage((current) => {
      const next = Math.min(current + 1, hints.length)
      setMessage(hints[next - 1] ?? hints[hints.length - 1] ?? '')
      lastInteraction.current = Date.now()
      return next
    })
  }, [hints])

  const reset = useCallback(() => {
    setStage(0)
    setMessage('')
    lastInteraction.current = Date.now()
  }, [])

  useEffect(() => {
    if (lastInteraction.current === 0) lastInteraction.current = Date.now()
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - lastInteraction.current >= timing && stage < hints.length) requestHint()
    }, Math.min(2_000, timing))
    return () => window.clearInterval(timer)
  }, [hints.length, requestHint, stage, timing])

  return { stage, message, requestHint, interact, reset }
}
