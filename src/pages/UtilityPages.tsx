import { useRef, useState } from 'react'
import { Icon } from '../components/Icons'
import { useProgress } from '../context/ProgressContext'
import { STORAGE_KEY, validateImportedProgress } from '../lib/storage'
import type { ModuleId, Screen } from '../types'
import { useAudio } from '../audio/AudioProvider'

const moduleNames: Record<ModuleId, string> = { math: 'Matemáticas', english: 'Inglés', technology: 'Tecnología' }

export function ProgressPage({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress } = useProgress()
  const counts = (['math', 'english', 'technology'] as ModuleId[]).map((module) => ({ module, count: progress.records.filter((record) => record.module === module).length }))
  const total = progress.records.length
  const modes = {
    independent: progress.records.filter((r) => r.mode === 'independent').length,
    supported: progress.records.filter((r) => r.mode !== 'independent').length,
  }
  const tablesToRevisit = Object.entries(progress.multiplicationAttempts).filter(([, value]) => value.assisted >= 3 || value.correct <= 2).map(([table]) => table)
  return <>
    <section className="page-heading progress-heading"><div className="heading-icon"><Icon name="star" /></div><div><span className="eyebrow">Mis estrellas</span><h1>Todo lo que has explorado</h1><p>Cada actividad completada muestra tu esfuerzo y curiosidad.</p></div></section>
    <section className="star-hero"><div className="big-star"><Icon name="star" /><strong>{progress.stars}</strong></div><div><span className="eyebrow">Estrellas reunidas</span><h2>¡Cada paso cuenta!</h2><p>Las pistas también son una buena forma de aprender, por eso todas las actividades dan una estrella.</p></div></section>
    <section className="progress-cards">{counts.map(({ module, count }) => <button key={module} onClick={() => navigate({ id: module === 'math' ? 'math' : module === 'english' ? 'english' : 'technology' })}><Icon name={module} /><span><strong>{moduleNames[module]}</strong><small>{count} {count === 1 ? 'actividad' : 'actividades'}</small></span></button>)}</section>
    <section className="parent-summary"><div className="section-title"><div><span className="eyebrow">Resumen para acompañar</span><h2>Progreso local</h2></div><span className="soft-label">Sin notas ni comparaciones</span></div><div className="summary-grid"><SummaryItem label="Actividades practicadas" value={String(total)} note={`${modes.independent} de forma independiente · ${modes.supported} con apoyo`} /><SummaryItem label="Tablas exploradas" value={`${progress.tablesExplored.length}/10`} note={progress.tablesExplored.length ? progress.tablesExplored.map((n) => `×${n}`).join(' · ') : 'Aún hay muchas aventuras por descubrir'} /><SummaryItem label="Objetivos de Tecnología" value={`${progress.technologyObjectives.length}/7`} note={progress.technologyObjectives.join(' · ') || 'Aún no se han explorado'} /><SummaryItem label="Una buena próxima práctica" value={tablesToRevisit.length ? `Tabla del ${tablesToRevisit[0]}` : 'Seguir explorando'} note={tablesToRevisit.length ? 'Revisarla con apoyos visuales puede dar más confianza.' : 'El avance se ve tranquilo y variado.'} /></div><p className="privacy-note">Este resumen se calcula únicamente con información guardada en este navegador. No se sincroniza entre dispositivos.</p></section>
  </>
}

function SummaryItem({ label, value, note }: { label: string; value: string; note: string }) { return <div><span>{label}</span><strong>{value}</strong><p>{note}</p></div> }

export function SettingsPage({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress, setProgress, resetAll } = useProgress()
  const [name, setName] = useState(progress.preferredName)
  const [message, setMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const { soundEffectsEnabled, musicEnabled, setSoundEffectsEnabled, setMusicEnabled } = useAudio()
  const saveName = () => {
    const safe = name.replace(/[<>]/g, '').trim().slice(0, 30)
    setName(safe); setProgress((current) => ({ ...current, preferredName: safe })); setMessage(safe ? 'Nombre guardado solo en este navegador.' : 'Nombre eliminado. Puedes usar la aplicación de forma anónima.')
  }
  const exportData = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'learning-adventure-respaldo.json'; anchor.click(); URL.revokeObjectURL(url)
    setMessage('Respaldo descargado. Recuerda: puede incluir el nombre preferido y el progreso.')
  }
  const importData = async (file?: File) => {
    if (!file) return
    try {
      const imported = validateImportedProgress(JSON.parse(await file.text()))
      if (!imported) throw new Error('invalid')
      setProgress(imported); setName(imported.preferredName); setMessage('Respaldo importado correctamente.')
    } catch { setMessage('No pudimos leer ese archivo. El progreso actual sigue intacto.') }
    if (fileRef.current) fileRef.current.value = ''
  }
  const deleteData = () => {
    if (!window.confirm('¿Quieres borrar el nombre, las estrellas, el progreso y las creaciones guardadas en este navegador?')) return
    localStorage.removeItem(STORAGE_KEY); resetAll(); navigate({ id: 'home' })
  }
  return <>
    <section className="page-heading settings-heading"><div className="heading-icon"><Icon name="settings" /></div><div><span className="eyebrow">Configuración</span><h1>Tu espacio, tus decisiones</h1><p>Personaliza el saludo y administra la información guardada en este dispositivo.</p></div></section>
    <div className="settings-stack">
      <section className="settings-card"><div className="settings-icon">☺</div><div className="settings-content"><h2>Nombre o apodo</h2><p>Es opcional y se usa solo para saludarte. Máximo 30 caracteres.</p><div className="settings-row"><input aria-label="Nombre preferido" lang="es-CL" spellCheck={false} autoComplete="nickname" value={name} maxLength={30} onChange={(e) => setName(e.target.value.replace(/[<>]/g, ''))} placeholder="Sin nombre" /><button className="primary-button" onClick={saveName}>Guardar</button></div><button className="text-button align-left" onClick={() => { setName(''); setProgress((current) => ({ ...current, preferredName: '' })); setMessage('Nombre eliminado. Tu progreso sigue guardado.') }}>Eliminar nombre</button></div></section>
      <section className="settings-card"><div className="settings-icon">♫</div><div className="settings-content"><h2>Sonido y música</h2><p>Sonidos originales, suaves y generados en este dispositivo. La música ambiental comienza apagada y solo puede iniciar después de una interacción.</p><div className="audio-settings">
        <div><span><strong>Efectos de sonido</strong><small>Celebraciones breves para respuestas y estrellas.</small></span><button type="button" role="switch" aria-label="Efectos de sonido" aria-checked={soundEffectsEnabled} className={`toggle-switch ${soundEffectsEnabled ? 'on' : ''}`} onClick={() => { setSoundEffectsEnabled(!soundEffectsEnabled); setMessage(soundEffectsEnabled ? 'Efectos de sonido apagados.' : 'Efectos de sonido encendidos.') }}><i /><b>{soundEffectsEnabled ? 'Encendidos' : 'Apagados'}</b></button></div>
        <div><span><strong>Música ambiental</strong><small>Notas muy silenciosas y espaciadas durante las actividades.</small></span><button type="button" role="switch" aria-label="Música ambiental" aria-checked={musicEnabled} className={`toggle-switch ${musicEnabled ? 'on' : ''}`} onClick={() => { setMusicEnabled(!musicEnabled); setMessage(musicEnabled ? 'Música ambiental apagada.' : 'Música ambiental encendida. Puedes apagarla cuando quieras.') }}><i /><b>{musicEnabled ? 'Encendida' : 'Apagada'}</b></button></div>
      </div></div></section>
      <section className="settings-card"><div className="settings-icon">↧</div><div className="settings-content"><h2>Respaldo local</h2><p>Exporta un archivo para guardar una copia o impórtalo en este navegador. El archivo puede contener el nombre preferido, las creaciones y el progreso.</p><div className="settings-actions"><button className="secondary-button" onClick={exportData}>Exportar respaldo</button><button className="secondary-button" onClick={() => fileRef.current?.click()}>Importar respaldo</button><input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={(e) => void importData(e.target.files?.[0])} /></div></div></section>
      <section className="settings-card"><div className="settings-icon">⌁</div><div className="settings-content"><h2>Privacidad y almacenamiento</h2><ul><li>No hay cuentas, analítica ni publicidad.</li><li>No se envía información a servidores.</li><li>El progreso pertenece a este navegador y origen web.</li><li>Borrar los datos del navegador también puede borrar el progreso.</li></ul></div></section>
      <section className="settings-card danger-card"><div className="settings-icon">×</div><div className="settings-content"><h2>Borrar todos los datos</h2><p>Elimina nombre, estrellas, progreso y creaciones locales. Esta acción requiere confirmación.</p><button className="danger-button" onClick={deleteData}>Borrar mis datos locales</button></div></section>
    </div>{message && <div className="toast" role="status">{message}</div>}
  </>
}
