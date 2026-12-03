import type { ReactNode } from 'react'
import type { Screen } from '../types'
import { Icon } from './Icons'
import { useProgress } from '../context/ProgressContext'

interface LayoutProps {
  children: ReactNode
  screen: Screen
  navigate: (screen: Screen) => void
  back?: () => void
}

export function Layout({ children, screen, navigate, back }: LayoutProps) {
  const { progress } = useProgress()
  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <button className="brand" onClick={() => navigate({ id: 'home' })} aria-label="Ir al inicio">
        <span className="brand-mark"><Icon name="spark" /></span>
        <span>Learning <strong>Adventure</strong></span>
      </button>
      <div className="top-actions">
        <button className="star-pill" onClick={() => navigate({ id: 'progress' })} aria-label={`${progress.stars} estrellas, ver progreso`}>
          <Icon name="star" /> <strong>{progress.stars}</strong><span> estrellas</span>
        </button>
        <button className="icon-button" onClick={() => navigate({ id: 'settings' })} aria-label="Configuración"><Icon name="settings" /></button>
      </div>
    </header>
    {screen.id !== 'home' && <div className="subnav">
      <button className="quiet-button" onClick={back ?? (() => navigate({ id: 'home' }))}><Icon name="back" /> Volver</button>
      <button className="quiet-button desktop-home" onClick={() => navigate({ id: 'home' })}><Icon name="home" /> Inicio</button>
    </div>}
    <main className="main-content">{children}</main>
    <footer><span>Hecho para aprender con calma</span><span className="footer-dot">•</span><span>Todo queda guardado en este dispositivo</span></footer>
  </div>
}
