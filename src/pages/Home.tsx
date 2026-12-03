import { Icon } from '../components/Icons'
import { useProgress } from '../context/ProgressContext'
import type { Screen } from '../types'

export function Home({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress } = useProgress()
  const greeting = progress.preferredName ? `¡Hola, ${progress.preferredName}!` : '¡Hola!'
  const last = progress.records.at(-1)
  const continueScreen: Screen = !last ? { id: 'math' } : last.module === 'english' ? { id: 'english' } : last.module === 'technology' ? { id: 'technology' } : { id: 'math' }
  return <>
    <section className="hero">
      <div className="eyebrow"><span className="pulse-dot" /> Un momento perfecto para aprender</div>
      <h1>{greeting}</h1>
      <p>¿Qué quieres aprender hoy?</p>
    </section>
    <section className="module-grid" aria-label="Módulos de aprendizaje">
      <button className="module-card math-card" onClick={() => navigate({ id: 'math' })}>
        <div className="module-visual math-visual"><Icon name="math" /><span className="float-symbol s1">×</span><span className="float-symbol s2">7</span><span className="float-symbol s3">=</span></div>
        <div className="module-copy"><span className="module-kicker">Practica y descubre</span><h2>Matemáticas</h2><p>Tablas, desafíos y problemas cotidianos.</p><span className="module-cta">Explorar matemáticas</span></div>
      </button>
      <button className="module-card english-card" onClick={() => navigate({ id: 'english' })}>
        <div className="module-visual english-visual"><Icon name="english" /><span className="word-chip chip-a">HELLO</span><span className="word-chip chip-b">CAT</span></div>
        <div className="module-copy"><span className="module-kicker">Lee y encuentra</span><h2>Inglés</h2><p>Historias cortas y sopas de letras.</p><span className="module-cta">Explorar inglés</span></div>
      </button>
      <button className="module-card tech-card" onClick={() => navigate({ id: 'technology' })}>
        <div className="module-visual tech-visual"><Icon name="technology" /><span className="robot-eye left" /><span className="robot-eye right" /></div>
        <div className="module-copy"><span className="module-kicker">Crea y experimenta</span><h2>Tecnología</h2><p>Diseña, programa y prueba tus ideas.</p><span className="module-cta">Explorar tecnología</span></div>
      </button>
    </section>
    <section className="home-bottom">
      <button className="continue-card" onClick={() => navigate(continueScreen)}>
        <span className="continue-icon"><Icon name="spark" /></span><span><small>Tu próxima aventura</small><strong>{last ? 'Continuar aprendiendo' : 'Empezar a explorar'}</strong><em>{last ? 'Retoma desde donde quedaste' : 'Elige una actividad breve y entretenida'}</em></span>
      </button>
      <button className="mini-card" onClick={() => navigate({ id: 'progress' })}><Icon name="star" /><span><strong>{progress.stars} estrellas</strong><small>Ver mis logros</small></span></button>
      <button className="mini-card" onClick={() => navigate({ id: 'settings' })}><Icon name="settings" /><span><strong>Configuración</strong><small>Nombre y privacidad</small></span></button>
    </section>
  </>
}
