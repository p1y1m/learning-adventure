import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialProgress, loadProgress, saveProgress } from '../lib/storage'
import type { ActivityRecord, CompletionMode, ModuleId, ProgressState } from '../types'

interface ProgressValue {
  progress: ProgressState
  setProgress: React.Dispatch<React.SetStateAction<ProgressState>>
  complete: (id: string, module: ModuleId, mode: CompletionMode, detail?: string, objective?: string) => void
  resetAll: () => void
}

const ProgressContext = createContext<ProgressValue | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadProgress)
  useEffect(() => saveProgress(progress), [progress])

  const value = useMemo<ProgressValue>(() => ({
    progress,
    setProgress,
    complete(id, module, mode, detail, objective) {
      setProgress((current) => {
        const record: ActivityRecord = { id, module, mode, detail, stars: 1, completedAt: new Date().toISOString() }
        return {
          ...current,
          stars: current.stars + 1,
          records: [...current.records, record].slice(-500),
          technologyObjectives: objective && !current.technologyObjectives.includes(objective)
            ? [...current.technologyObjectives, objective]
            : current.technologyObjectives,
        }
      })
    },
    resetAll() {
      setProgress({ ...initialProgress })
    },
  }), [progress])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const value = useContext(ProgressContext)
  if (!value) throw new Error('useProgress debe usarse dentro de ProgressProvider')
  return value
}
