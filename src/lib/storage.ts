import type { ProgressState } from '../types'

export const STORAGE_KEY = 'learning-adventure:v1'

export const initialProgress: ProgressState = {
  version: 1,
  onboarded: false,
  preferredName: '',
  stars: 0,
  records: [],
  tablesExplored: [],
  multiplicationAttempts: {},
  multiplicationFactStats: {},
  recentMultiplicationQuestions: {},
  recentFractionExercises: [],
  technologyObjectives: [],
  savedSearches: [],
  savedLabCreations: {},
  audioPreferences: { soundEffects: true, music: false },
}

const cleanName = (value: unknown) =>
  typeof value === 'string' ? value.replace(/[<>]/g, '').trim().slice(0, 30) : ''

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...initialProgress }
    const value = JSON.parse(raw) as Partial<ProgressState>
    if (value.version !== 1) return { ...initialProgress }
    return {
      ...initialProgress,
      ...value,
      preferredName: cleanName(value.preferredName),
      stars: Number.isFinite(value.stars) && (value.stars ?? 0) >= 0 ? value.stars! : 0,
      records: Array.isArray(value.records) ? value.records.slice(-500) : [],
      tablesExplored: Array.isArray(value.tablesExplored)
        ? value.tablesExplored.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10)
        : [],
      multiplicationAttempts: sanitizeTableAttempts(value.multiplicationAttempts),
      multiplicationFactStats: sanitizeFactStats(value.multiplicationFactStats),
      recentMultiplicationQuestions: sanitizeQuestionHistory(value.recentMultiplicationQuestions),
      recentFractionExercises: Array.isArray(value.recentFractionExercises)
        ? value.recentFractionExercises.filter((item): item is string => typeof item === 'string' && /^[a-z0-9/\- ]{1,80}$/i.test(item)).slice(-20)
        : [],
      technologyObjectives: Array.isArray(value.technologyObjectives)
        ? value.technologyObjectives.filter((item) => typeof item === 'string')
        : [],
      savedSearches: Array.isArray(value.savedSearches)
        ? value.savedSearches.filter((item) => typeof item === 'string').slice(-20)
        : [],
      savedLabCreations: sanitizeLabCreations(value.savedLabCreations),
      audioPreferences: {
        soundEffects: value.audioPreferences?.soundEffects !== false,
        music: value.audioPreferences?.music === true,
      },
    }
  } catch {
    return { ...initialProgress }
  }
}

function sanitizeLabCreations(value: unknown): ProgressState['savedLabCreations'] {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(Object.entries(value).slice(-50).flatMap(([key, creation]) => {
    if (!/^[a-z0-9-]{1,60}$/.test(key) || !creation || typeof creation !== 'object') return []
    const item = creation as Record<string, unknown>
    return [[key, {
      title: typeof item.title === 'string' ? item.title.slice(0, 80) : '',
      body: typeof item.body === 'string' ? item.body.slice(0, 800) : '',
      color: typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : '#7657d6',
      align: item.align === 'center' ? 'center' as const : 'left' as const,
      bold: item.bold === true,
      size: typeof item.size === 'number' && [16, 18, 22].includes(item.size) ? item.size : 18,
      shapePosition: item.shapePosition === 'side' ? 'side' : 'top',
    }]]
  }))
}

function safeCount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0
}

function sanitizeTableAttempts(value: unknown): ProgressState['multiplicationAttempts'] {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(Object.entries(value).filter(([key]) => /^(10|[1-9])$/.test(key)).map(([key, attempt]) => {
    const item = attempt as { correct?: unknown; assisted?: unknown }
    return [key, { correct: safeCount(item?.correct), assisted: safeCount(item?.assisted) }]
  }))
}

function sanitizeFactStats(value: unknown): ProgressState['multiplicationFactStats'] {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(Object.entries(value).filter(([key]) => /^(10|[1-9])x(10|[1-9])$/.test(key)).map(([key, stats]) => {
    const item = stats as { correct?: unknown; assisted?: unknown; wrong?: unknown }
    return [key, { correct: safeCount(item?.correct), assisted: safeCount(item?.assisted), wrong: safeCount(item?.wrong) }]
  }))
}

function sanitizeQuestionHistory(value: unknown): ProgressState['recentMultiplicationQuestions'] {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(Object.entries(value).filter(([key]) => key === 'mixed' || /^table-(10|[1-9])$/.test(key)).map(([key, history]) => [
    key,
    Array.isArray(history) ? history.filter((item): item is string => typeof item === 'string' && /^(10|[1-9])x(10|[1-9])$/.test(item)).slice(-5) : [],
  ]))
}

export function saveProgress(progress: ProgressState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function validateImportedProgress(value: unknown): ProgressState | null {
  if (!value || typeof value !== 'object') return null
  const data = value as Partial<ProgressState>
  if (data.version !== 1 || !Array.isArray(data.records)) return null
  const current = loadProgress()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  const sanitized = loadProgress()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  return sanitized
}
