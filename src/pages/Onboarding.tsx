import { useState } from 'react'
import { useProgress } from '../context/ProgressContext'
import { Icon } from '../components/Icons'

export function Onboarding() {
  const { setProgress } = useProgress()
  const [name, setName] = useState('')
  const continueWith = (preferredName: string) => setProgress((current) => ({ ...current, onboarded: true, preferredName: preferredName.trim().slice(0, 30) }))
  return <main className="onboarding">
    <div className="onboarding-art" aria-hidden="true">
      <div className="orbit orbit-a"><span>×</span></div>
      <div className="orbit orbit-b"><span>A</span></div>
      <div className="planet"><Icon name="spark" /></div>
    </div>
    <section className="onboarding-card">
      <div className="eyebrow"><Icon name="spark" /> Tu aventura comienza aquí</div>
      <h1>¡Hola! ¿Cómo te llamas?</h1>
      <p>Así podremos saludarte durante tus aventuras. También puedes continuar sin escribir tu nombre.</p>
      <label htmlFor="preferred-name">Tu nombre o apodo <span>(opcional)</span></label>
      <input id="preferred-name" lang="es-CL" spellCheck={false} autoComplete="nickname" autoFocus maxLength={30} value={name} onChange={(event) => setName(event.target.value.replace(/[<>]/g, ''))} placeholder="Escribe aquí…" onKeyDown={(event) => event.key === 'Enter' && continueWith(name)} />
      <button className="primary-button wide" onClick={() => continueWith(name)}>Comenzar mi aventura</button>
      <button className="text-button" onClick={() => continueWith('')}>Continuar sin nombre</button>
      <div className="privacy-note">🔒 Tu nombre y progreso se guardan solo en este navegador.</div>
    </section>
  </main>
}
