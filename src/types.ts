export type ModuleId = 'math' | 'english' | 'technology'
export type CompletionMode = 'independent' | 'hinted' | 'guided'

export interface ActivityRecord {
  id: string
  module: ModuleId
  completedAt: string
  mode: CompletionMode
  stars: number
  detail?: string
}

export interface SavedSlide {
  title: string
  text: string
  shape: 'circle' | 'square' | 'star'
  color: string
  x: number
  y: number
}

export interface SavedDocument {
  title: string
  body: string
  bold: boolean
  size: number
}

export interface SavedLabCreation {
  title: string
  body: string
  color: string
  align: 'left' | 'center'
  bold: boolean
  size?: number
  shapePosition?: string
}

export interface AudioPreferences {
  soundEffects: boolean
  music: boolean
}

export interface MultiplicationFactStats {
  correct: number
  assisted: number
  wrong: number
}

export interface ProgressState {
  version: 1
  onboarded: boolean
  preferredName: string
  stars: number
  records: ActivityRecord[]
  tablesExplored: number[]
  multiplicationAttempts: Record<string, { correct: number; assisted: number }>
  multiplicationFactStats: Record<string, MultiplicationFactStats>
  recentMultiplicationQuestions: Record<string, string[]>
  recentFractionExercises: string[]
  technologyObjectives: string[]
  savedSlide?: SavedSlide
  savedDocument?: SavedDocument
  savedLabCreations: Record<string, SavedLabCreation>
  savedSearches: string[]
  audioPreferences: AudioPreferences
}

export type Screen =
  | { id: 'home' }
  | { id: 'math' }
  | { id: 'multiply'; table: number | 'mixed'; sessionId?: number }
  | { id: 'math-extra' }
  | { id: 'math-lab'; labId: string }
  | { id: 'english' }
  | { id: 'word-search' }
  | { id: 'reading' }
  | { id: 'technology' }
  | { id: 'tech-activity'; activity: string }
  | { id: 'tech-lab'; labId: string }
  | { id: 'progress' }
  | { id: 'settings' }
