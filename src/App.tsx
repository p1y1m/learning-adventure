import { useState } from 'react'
import { ProgressProvider, useProgress } from './context/ProgressContext'
import { Layout } from './components/Layout'
import { Onboarding } from './pages/Onboarding'
import { Home } from './pages/Home'
import { MathHub, MathExtra, MultiplicationPractice } from './pages/MathPages'
import { MathInteractiveHub } from './pages/MathInteractivePages'
import { EnglishHub, ReadingActivity, WordSearchActivity } from './pages/EnglishPages'
import { TechnologyHub, TechnologyActivity } from './pages/TechnologyPages'
import { TechnologyMiniLab } from './pages/TechnologyLabPages'
import { ProgressPage, SettingsPage } from './pages/UtilityPages'
import type { Screen } from './types'
import { AudioProvider } from './audio/AudioProvider'

function AppContent() {
  const { progress } = useProgress()
  const [screen, setScreen] = useState<Screen>({ id: 'home' })
  const [history, setHistory] = useState<Screen[]>([])
  const navigate = (next: Screen) => {
    setHistory((items) => next.id === 'home' ? [] : [...items, screen].slice(-10))
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => {
    const previous = history.at(-1) ?? { id: 'home' as const }
    setHistory((items) => items.slice(0, -1))
    setScreen(previous)
  }

  if (!progress.onboarded) return <Onboarding />
  let page: React.ReactNode
  switch (screen.id) {
    case 'home': page = <Home navigate={navigate} />; break
    case 'math': page = <MathHub navigate={navigate} />; break
    case 'multiply': page = <MultiplicationPractice key={`${screen.table}-${screen.sessionId ?? 0}`} table={screen.table} navigate={navigate} />; break
    case 'math-extra': page = <MathExtra navigate={navigate} />; break
    case 'math-lab': page = <MathInteractiveHub labId={screen.labId} navigate={navigate} />; break
    case 'english': page = <EnglishHub navigate={navigate} />; break
    case 'word-search': page = <WordSearchActivity navigate={navigate} />; break
    case 'reading': page = <ReadingActivity navigate={navigate} />; break
    case 'technology': page = <TechnologyHub navigate={navigate} />; break
    case 'tech-activity': page = <TechnologyActivity activity={screen.activity} navigate={navigate} />; break
    case 'tech-lab': page = <TechnologyMiniLab labId={screen.labId} navigate={navigate} />; break
    case 'progress': page = <ProgressPage navigate={navigate} />; break
    case 'settings': page = <SettingsPage navigate={navigate} />; break
  }
  return <Layout screen={screen} navigate={navigate} back={back}>{page}</Layout>
}

export function App() {
  return <ProgressProvider><AudioProvider><AppContent /></AudioProvider></ProgressProvider>
}
