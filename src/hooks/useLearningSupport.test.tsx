import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLearningSupport } from './useLearningSupport'

describe('motor universal de apoyo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
  })
  afterEach(() => vi.useRealTimers())

  it('ofrece ayuda después de inactividad y progresa sin cuenta regresiva', () => {
    const { result, unmount } = renderHook(() => useLearningSupport(['Pista suave', 'Pista clara', 'Solución guiada'], 100))
    expect(result.current.stage).toBe(0)
    act(() => vi.advanceTimersByTime(100))
    expect(result.current.stage).toBe(1)
    expect(result.current.message).toBe('Pista suave')
    act(() => result.current.requestHint())
    expect(result.current.stage).toBe(2)
    expect(result.current.message).toBe('Pista clara')
    act(() => result.current.requestHint())
    expect(result.current.stage).toBe(3)
    expect(result.current.message).toBe('Solución guiada')
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

