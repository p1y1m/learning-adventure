import { beforeEach, describe, expect, it } from 'vitest'
import { initialProgress, loadProgress, saveProgress, STORAGE_KEY, validateImportedProgress } from './storage'

describe('persistencia local', () => {
  beforeEach(() => localStorage.clear())

  it('recupera datos corruptos sin bloquear la aplicación', () => {
    localStorage.setItem(STORAGE_KEY, '{no es json')
    expect(loadProgress()).toEqual(initialProgress)
  })

  it('guarda y restaura el progreso', () => {
    saveProgress({ ...initialProgress, onboarded: true, stars: 3 })
    expect(loadProgress().stars).toBe(3)
    expect(loadProgress().onboarded).toBe(true)
  })

  it('inicia la música apagada y conserva controles de audio independientes', () => {
    expect(loadProgress().audioPreferences).toEqual({ soundEffects: true, music: false })
    saveProgress({ ...initialProgress, audioPreferences: { soundEffects: false, music: true } })
    expect(loadProgress().audioPreferences).toEqual({ soundEffects: false, music: true })
  })

  it('limpia el historial reciente y estadísticas matemáticas importadas', () => {
    saveProgress({
      ...initialProgress,
      recentMultiplicationQuestions: { 'table-7': ['7x8', 'dato-inválido', '1x7'] },
      multiplicationFactStats: { '7x8': { correct: 2, assisted: 1, wrong: 1 }, malo: { correct: -3, assisted: 0, wrong: 0 } },
    })
    expect(loadProgress().recentMultiplicationQuestions['table-7']).toEqual(['7x8', '1x7'])
    expect(loadProgress().multiplicationFactStats).toEqual({ '7x8': { correct: 2, assisted: 1, wrong: 1 } })
  })

  it('limpia un nombre importado y rechaza versiones desconocidas', () => {
    const imported = validateImportedProgress({ ...initialProgress, preferredName: '<b>Amiga</b>' })
    expect(imported?.preferredName).toBe('bAmiga/b')
    expect(validateImportedProgress({ version: 99, records: [] })).toBeNull()
  })
})

