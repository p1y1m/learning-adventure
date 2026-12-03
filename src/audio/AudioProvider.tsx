import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react'
import { useProgress } from '../context/ProgressContext'

interface AudioValue {
  soundEffectsEnabled: boolean
  musicEnabled: boolean
  setSoundEffectsEnabled: (enabled: boolean) => void
  setMusicEnabled: (enabled: boolean) => void
  playCorrect: () => void
  playCelebration: () => void
}

const AudioContextValue = createContext<AudioValue | null>(null)

type SafariAudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

export function AudioProvider({ children }: { children: ReactNode }) {
  const { progress, setProgress } = useProgress()
  const contextRef = useRef<AudioContext | null>(null)
  const musicTimerRef = useRef<number | null>(null)
  const previousStarsRef = useRef(progress.stars)
  const preferences = progress.audioPreferences

  const ensureContext = useCallback(() => {
    if (contextRef.current) {
      if (contextRef.current.state === 'suspended') void contextRef.current.resume().catch(() => undefined)
      return contextRef.current
    }
    const audioWindow = window as SafariAudioWindow
    const ContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext
    if (!ContextConstructor) return null
    try {
      contextRef.current = new ContextConstructor()
      if (contextRef.current.state === 'suspended') void contextRef.current.resume().catch(() => undefined)
      return contextRef.current
    } catch {
      return null
    }
  }, [])

  const playNotes = useCallback((notes: Array<{ frequency: number; offset: number; duration: number }>, volume: number) => {
    const context = ensureContext()
    if (!context) return
    const now = context.currentTime
    notes.forEach(({ frequency, offset, duration }) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, now + offset)
      gain.gain.setValueAtTime(0.0001, now + offset)
      gain.gain.exponentialRampToValueAtTime(volume, now + offset + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now + offset)
      oscillator.stop(now + offset + duration + 0.03)
    })
  }, [ensureContext])

  const playCorrect = useCallback(() => {
    if (!preferences.soundEffects) return
    playNotes([
      { frequency: 523.25, offset: 0, duration: 0.14 },
      { frequency: 659.25, offset: 0.07, duration: 0.18 },
    ], 0.028)
  }, [playNotes, preferences.soundEffects])

  const playCelebration = useCallback(() => {
    if (!preferences.soundEffects) return
    playNotes([
      { frequency: 659.25, offset: 0, duration: 0.2 },
      { frequency: 783.99, offset: 0.09, duration: 0.23 },
      { frequency: 1046.5, offset: 0.19, duration: 0.3 },
    ], 0.032)
  }, [playNotes, preferences.soundEffects])

  const playAmbientMotif = useCallback(() => {
    // Sparse, original three-note motif: short envelopes avoid a continuous buzz.
    playNotes([
      { frequency: 261.63, offset: 0, duration: 1.8 },
      { frequency: 329.63, offset: 0.7, duration: 2.2 },
      { frequency: 392, offset: 1.5, duration: 2.5 },
    ], 0.009)
  }, [playNotes])

  const stopMusic = useCallback(() => {
    if (musicTimerRef.current !== null) window.clearInterval(musicTimerRef.current)
    musicTimerRef.current = null
  }, [])

  const startMusic = useCallback(() => {
    if (musicTimerRef.current !== null || document.visibilityState === 'hidden') return
    ensureContext()
    playAmbientMotif()
    musicTimerRef.current = window.setInterval(playAmbientMotif, 14_000)
  }, [ensureContext, playAmbientMotif])

  const setSoundEffectsEnabled = useCallback((enabled: boolean) => {
    setProgress((current) => ({ ...current, audioPreferences: { ...current.audioPreferences, soundEffects: enabled } }))
    if (enabled) {
      ensureContext()
      playNotes([{ frequency: 659.25, offset: 0, duration: 0.16 }], 0.025)
    }
  }, [ensureContext, playNotes, setProgress])

  const setMusicEnabled = useCallback((enabled: boolean) => {
    setProgress((current) => ({ ...current, audioPreferences: { ...current.audioPreferences, music: enabled } }))
    if (enabled) startMusic()
    else stopMusic()
  }, [setProgress, startMusic, stopMusic])

  useEffect(() => {
    const unlock = () => {
      if (preferences.soundEffects || preferences.music) ensureContext()
      if (preferences.music) startMusic()
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [ensureContext, preferences.music, preferences.soundEffects, startMusic])

  useEffect(() => {
    if (!preferences.music) stopMusic()
  }, [preferences.music, stopMusic])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') stopMusic()
      else if (preferences.music && contextRef.current) startMusic()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [preferences.music, startMusic, stopMusic])

  useEffect(() => {
    if (progress.stars > previousStarsRef.current) playCelebration()
    previousStarsRef.current = progress.stars
  }, [playCelebration, progress.stars])

  useEffect(() => () => {
    stopMusic()
    if (contextRef.current) void contextRef.current.close().catch(() => undefined)
  }, [stopMusic])

  return <AudioContextValue.Provider value={{
    soundEffectsEnabled: preferences.soundEffects,
    musicEnabled: preferences.music,
    setSoundEffectsEnabled,
    setMusicEnabled,
    playCorrect,
    playCelebration,
  }}>{children}</AudioContextValue.Provider>
}

export function useAudio() {
  const value = useContext(AudioContextValue)
  if (!value) throw new Error('useAudio debe usarse dentro de AudioProvider')
  return value
}
