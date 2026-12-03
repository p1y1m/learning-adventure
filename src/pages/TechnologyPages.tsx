import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icons'
import { CorrectAnswerFeedback, SUCCESS_FEEDBACK_MS } from '../components/CorrectAnswerFeedback'
import { useProgress } from '../context/ProgressContext'
import type { CompletionMode, Screen } from '../types'
import { useAudio } from '../audio/AudioProvider'
import { technologyLabs, type TechnologyLab } from '../lib/technologyLabs'

const objectiveNames: Record<string, string> = {
  'TE03 OA 01': 'Diseñar objetos', 'TE03 OA 02': 'Planificar y elegir', 'TE03 OA 03': 'Construir y elaborar',
  'TE03 OA 04': 'Probar y mejorar', 'TE03 OA 05': 'Crear presentaciones', 'TE03 OA 06': 'Escribir y editar',
  'TE03 OA 07': 'Buscar y cuidarse en línea', Enriquecimiento: 'Robótica, programación e IA',
}

export function TechnologyHub({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress } = useProgress()
  const [showAll, setShowAll] = useState(false)
  const recommendedIds = ['design-backpack', 'construct-bridge', 'editor-poster', 'logic-robot']
  const recommended = technologyLabs.filter((lab) => recommendedIds.includes(lab.id))
  const openLab = (lab: TechnologyLab) => navigate(lab.existingActivity ? { id: 'tech-activity', activity: lab.existingActivity } : { id: 'tech-lab', labId: lab.id })
  return <>
    <section className="page-heading tech-heading"><div className="heading-icon"><Icon name="technology" /></div><div><span className="eyebrow">Tecnología</span><h1>Imagina, crea y comprueba</h1><p>Todo sucede en pantalla: puedes diseñar, probar y volver a intentar con calma.</p></div></section>
    <section className="tech-progress"><div><strong>{progress.technologyObjectives.length}</strong><span>de 7 objetivos explorados</span></div><div className="progress-track"><span style={{ width: `${(progress.technologyObjectives.length / 7) * 100}%` }} /></div></section>
    <section className="section-block"><div className="section-title"><div><span className="eyebrow">Recomendados para hoy</span><h2>Cuatro aventuras cortas</h2></div><span className="soft-label">48 laboratorios en total</span></div><div className="tech-grid recommended-labs">{recommended.map((lab) => <LabCard key={lab.id} lab={lab} explored={lab.objective !== 'Enriquecimiento' && progress.technologyObjectives.includes(lab.objective)} open={() => openLab(lab)} />)}</div><button className="secondary-button explore-all-button" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Ver solo recomendados' : 'Explorar los 48 laboratorios'}</button></section>
    {showAll && <section className="lab-library" aria-label="Biblioteca de laboratorios">{Object.keys(objectiveNames).map((objective) => <div className="lab-group" key={objective}><div className="section-title"><div><span className="eyebrow">{objective === 'Enriquecimiento' ? 'Exploración opcional' : objective}</span><h2>{objectiveNames[objective]}</h2></div><span className="soft-label">6 actividades</span></div><div className="lab-card-grid">{technologyLabs.filter((lab) => lab.objective === objective).map((lab) => <LabCard key={lab.id} lab={lab} explored={objective !== 'Enriquecimiento' && progress.technologyObjectives.includes(objective)} open={() => openLab(lab)} />)}</div></div>)}</section>}
    <p className="simulation-note">Estas experiencias son simulaciones digitales. Ayudan a practicar ideas, pero no reemplazan por completo la construcción con materiales reales guiada por una persona adulta.</p>
  </>
}

function LabCard({ lab, explored, open }: { lab: TechnologyLab; explored: boolean; open: () => void }) {
  return <button className="tech-tile lab-card" onClick={open}><span className="tech-number">{lab.objective}</span><i>{lab.icon}</i><h3>{lab.title}</h3><p>{lab.summary}</p><span className={`level-badge level-${lab.level.toLowerCase()}`}>{lab.level}</span><em>{explored ? 'Objetivo explorado ✓' : 'Abrir laboratorio'}</em></button>
}

export function TechnologyActivity({ activity, navigate }: { activity: string; navigate: (screen: Screen) => void }) {
  switch (activity) {
    case 'design': return <DesignActivity navigate={navigate} />
    case 'plan': return <PlanActivity navigate={navigate} />
    case 'build': return <BuildActivity navigate={navigate} />
    case 'test': return <TestActivity navigate={navigate} />
    case 'slides': return <SlidesActivity navigate={navigate} />
    case 'document': return <DocumentActivity navigate={navigate} />
    case 'search': return <SearchActivity navigate={navigate} />
    case 'robot': return <RobotActivity navigate={navigate} />
    case 'programming': return <ProgrammingActivity navigate={navigate} />
    case 'ai': return <AiActivity navigate={navigate} />
    default: return <TechnologyHub navigate={navigate} />
  }
}

function ActivityFrame({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) {
  return <section className="activity-shell tech-activity" lang="es-CL"><div className="activity-top"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></div></div>{children}</section>
}

function TechCompletion({ title, text, navigate }: { title: string; text: string; navigate: (screen: Screen) => void }) {
  return <section className="completion-card tech-completion"><div className="celebration-star"><Icon name="star" /></div><span className="eyebrow">Idea comprobada</span><h1>{title}</h1><p>{text}</p><div className="earned"><Icon name="star" /> Ganaste 1 estrella</div><div className="completion-actions"><button className="primary-button" onClick={() => navigate({ id: 'technology' })}>Otra aventura</button><button className="secondary-button" onClick={() => navigate({ id: 'home' })}>Ir al inicio</button></div></section>
}

function useTechCompletion(id: string, objective?: string) {
  const { complete } = useProgress()
  const [done, setDone] = useState(false)
  const finish = (mode: CompletionMode = 'independent', detail?: string) => { complete(id, 'technology', mode, detail, objective); setDone(true) }
  return { done, finish }
}

function DesignActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-design', 'TE03 OA 01')
  const { playCorrect } = useAudio()
  const [shape, setShape] = useState('rounded')
  const [color, setColor] = useState('purple')
  const [features, setFeatures] = useState<string[]>([])
  const [purpose, setPurpose] = useState('')
  const [purposeCorrect, setPurposeCorrect] = useState(false)
  const toggle = (feature: string) => setFeatures((current) => current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature])
  const choosePurpose = (item: string) => {
    if (purposeCorrect) return
    setPurpose(item)
    if (item === 'Llevar útiles a la escuela') { setPurposeCorrect(true); playCorrect() }
  }
  if (done) return <TechCompletion title="¡Tu diseño tiene un propósito!" text="Combinaste decisiones para crear un objeto tecnológico útil." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 01 · Diseñar" title="Diseña una mochila útil" intro="Una mochila es un objeto tecnológico: fue creada para transportar cosas y resolver una necesidad.">
    <div className="design-studio"><div className="backpack-stage"><div className={`backpack ${shape} ${color}`}><span className="bag-handle" />{features.includes('pocket') && <span className="bag-pocket" />}{features.includes('bottle') && <span className="bag-bottle">💧</span>}{features.includes('reflector') && <span className="bag-reflector">✦</span>}</div></div><div className="studio-controls">
      <ControlGroup label="1. Elige una forma"><button className={shape === 'rounded' ? 'active' : ''} onClick={() => setShape('rounded')}>Redondeada</button><button className={shape === 'square' ? 'active' : ''} onClick={() => setShape('square')}>Cuadrada</button></ControlGroup>
      <ControlGroup label="2. Elige un color"><button className={`color-dot purple ${color === 'purple' ? 'active' : ''}`} aria-label="Morada" onClick={() => setColor('purple')} /><button className={`color-dot blue ${color === 'blue' ? 'active' : ''}`} aria-label="Azul" onClick={() => setColor('blue')} /><button className={`color-dot coral ${color === 'coral' ? 'active' : ''}`} aria-label="Coral" onClick={() => setColor('coral')} /></ControlGroup>
      <ControlGroup label="3. Agrega funciones">{[['pocket','Bolsillo'],['bottle','Portabotella'],['reflector','Reflectante']].map(([id,label]) => <button key={id} className={features.includes(id) ? 'active' : ''} onClick={() => toggle(id)}>{features.includes(id) ? '✓ ' : '+ '}{label}</button>)}</ControlGroup>
    </div></div>
    <div className={`question-card compact ${purposeCorrect ? 'is-correct' : ''}`}><h2>¿Para qué es más útil tu diseño?</h2><div className="choice-grid">{['Llevar útiles a la escuela', 'Guardar una bicicleta', 'Iluminar una habitación'].map((item) => <button key={item} disabled={purposeCorrect} className={purposeCorrect && purpose === item ? 'correct-choice' : purpose === item ? 'selected-choice' : ''} onClick={() => choosePurpose(item)}>{item}{purposeCorrect && purpose === item ? ' ✓' : ''}</button>)}</div>{purposeCorrect ? <CorrectAnswerFeedback message="¡Correcto! Tu mochila tiene un propósito claro." /> : purpose && <p className="feedback" role="status">Todavía no coincide con las partes de esta mochila. Mira su tamaño y piensa qué objetos puede transportar.</p>}<button className="primary-button" disabled={!features.length || !purposeCorrect} onClick={() => finish(features.length >= 2 ? 'independent' : 'hinted', `${shape}, ${features.join(', ')}`)}>Terminar mi diseño</button></div>
  </ActivityFrame>
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) { return <div className="control-group"><strong>{label}</strong><div>{children}</div></div> }

function PlanActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-plan', 'TE03 OA 02')
  const { playCorrect } = useAudio()
  const correct = ['Pensar el uso', 'Dibujar el plan', 'Elegir materiales', 'Construir y probar']
  const [remaining, setRemaining] = useState(['Elegir materiales', 'Construir y probar', 'Pensar el uso', 'Dibujar el plan'])
  const [ordered, setOrdered] = useState<string[]>([])
  const [message, setMessage] = useState('Toca el paso que debería ir primero.')
  const [hinted, setHinted] = useState(false)
  const [celebratedStep, setCelebratedStep] = useState('')
  const [safetyCorrect, setSafetyCorrect] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])
  const add = (step: string) => {
    if (celebratedStep) return
    if (step !== correct[ordered.length]) { setMessage('¡Buena observación! Antes necesitamos saber qué queremos lograr. Mira el paso iluminado.'); setHinted(true); return }
    setOrdered((items) => [...items, step]); setRemaining((items) => items.filter((item) => item !== step)); setCelebratedStep(step); playCorrect()
    feedbackTimer.current = window.setTimeout(() => { setCelebratedStep(''); setMessage('¡Ese orden ayuda a trabajar con seguridad!') }, SUCCESS_FEEDBACK_MS)
  }
  const chooseSafety = (correctAnswer: boolean) => {
    if (safetyCorrect) return
    if (!correctAnswer) { setHinted(true); setMessage('Ir rápido puede hacernos olvidar pasos. Medir y revisar ayuda a trabajar con seguridad.'); return }
    setSafetyCorrect(true); setMessage(''); playCorrect()
  }
  if (done) return <TechCompletion title="¡Un buen plan guía la creación!" text="Ordenaste acciones, materiales y una prueba final." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 02 · Planificar" title="Planifica una silla de cartón virtual" intro="Antes de construir, ordenamos los pasos y pensamos en la seguridad.">
    <div className="sequence-board"><div className="ordered-steps">{correct.map((_, index) => <div key={index} className={ordered[index] ? 'filled' : ''}><span>{index + 1}</span>{ordered[index] ?? 'Paso por elegir'}</div>)}</div><div className="step-bank">{remaining.map((step) => <button key={step} disabled={Boolean(celebratedStep)} className={celebratedStep === step ? 'correct-choice' : hinted && step === correct[ordered.length] ? 'hinted' : ''} onClick={() => add(step)}>{step}{celebratedStep === step ? ' ✓' : ''}</button>)}</div></div>
    {celebratedStep ? <CorrectAnswerFeedback message="¡Correcto! Elegiste el siguiente paso." detail={celebratedStep} /> : <p className="feedback centered" role="status">{message}</p>}{remaining.length > 0 ? <button className="hint-button centered-button" disabled={Boolean(celebratedStep)} onClick={() => { setHinted(true); setMessage(`Busca el paso “${correct[ordered.length]}”.`) }}><Icon name="spark" /> Quiero una pista</button> : <div className={`question-card compact ${safetyCorrect ? 'is-correct' : ''}`}><h2>¿Qué ayuda a trabajar de forma segura?</h2><div className="choice-grid"><button className={safetyCorrect ? 'correct-choice' : ''} disabled={safetyCorrect || Boolean(celebratedStep)} onClick={() => chooseSafety(true)}>Medir y revisar el plan{safetyCorrect ? ' ✓' : ''}</button><button disabled={safetyCorrect || Boolean(celebratedStep)} onClick={() => chooseSafety(false)}>Hacer todo muy rápido</button></div>{safetyCorrect ? <CorrectAnswerFeedback message="¡Excelente respuesta! Revisar el plan ayuda a trabajar con seguridad." /> : <p className="feedback" role="status">{message}</p>}<button className="primary-button" disabled={!safetyCorrect} onClick={() => finish(hinted ? 'hinted' : 'independent')}>Completar planificación</button></div>}
  </ActivityFrame>
}

function BuildActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-build', 'TE03 OA 03')
  const { playCorrect } = useAudio()
  const [deck, setDeck] = useState<'paper' | 'wood' | ''>('')
  const [supports, setSupports] = useState(0)
  const [tested, setTested] = useState(false)
  const [message, setMessage] = useState('Elige una plataforma y agrega apoyos.')
  const test = () => {
    setTested(true)
    if (deck === 'wood' && supports >= 2) { setMessage(''); playCorrect() }
    else setMessage('¡Buen descubrimiento! El puente se curva. Prueba una plataforma rígida y al menos dos apoyos.')
  }
  if (done) return <TechCompletion title="¡Construcción virtual completada!" text="Seleccionaste materiales digitales, ensamblaste partes y comprobaste su función." navigate={navigate} />
  const works = tested && deck === 'wood' && supports >= 2
  return <ActivityFrame eyebrow="TE03 OA 03 · Elaborar" title="Construye un puente virtual" intro="Esta simulación te permite ensamblar piezas en pantalla y probar una estructura.">
    <div className={`bridge-lab ${works ? 'works' : tested ? 'bends' : ''}`}><div className="river">≈ ≈ ≈ ≈</div>{deck && <div className={`bridge-deck ${deck}`}>▣</div>}<div className="bridge-supports">{Array.from({ length: supports }, (_, index) => <i key={index} />)}</div>{tested && <div className="test-car">🚙</div>}</div>
    <div className="build-controls"><ControlGroup label="Plataforma"><button disabled={works} className={works && deck === 'wood' ? 'correct-choice' : deck === 'paper' ? 'active' : ''} onClick={() => { setDeck('paper'); setTested(false) }}>Cartón delgado</button><button disabled={works} className={works && deck === 'wood' ? 'correct-choice' : deck === 'wood' ? 'active' : ''} onClick={() => { setDeck('wood'); setTested(false) }}>Madera rígida{works ? ' ✓' : ''}</button></ControlGroup><ControlGroup label={`Apoyos: ${supports}`}><button disabled={works} onClick={() => { setSupports(Math.max(0, supports - 1)); setTested(false) }}>Quitar</button><button disabled={works} className={works ? 'correct-choice' : ''} onClick={() => { setSupports(Math.min(3, supports + 1)); setTested(false) }}>Agregar apoyo{works ? ' ✓' : ''}</button></ControlGroup></div>
    {works ? <CorrectAnswerFeedback message="¡Lo lograste! El puente sostiene el vehículo." detail="La plataforma rígida y los apoyos distribuyen el peso." /> : <p className="feedback centered" role="status">{message}</p>}<div className="completion-actions"><button className="secondary-button" disabled={!deck || works} onClick={test}>Probar puente</button><button className="primary-button" disabled={!works} onClick={() => finish(tested ? 'independent' : 'guided')}>Guardar construcción</button></div>
  </ActivityFrame>
}

function TestActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-test', 'TE03 OA 04')
  const { playCorrect } = useAudio()
  const [material, setMaterial] = useState('plastic')
  const [base, setBase] = useState('narrow')
  const [tested, setTested] = useState(false)
  const safe = material === 'recycled' && base === 'wide'
  const testDesign = () => { setTested(true); if (safe) playCorrect() }
  if (done) return <TechCompletion title="¡Mejorar también es crear!" text="Evaluaste funcionamiento, estabilidad e impacto ambiental." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 04 · Probar y evaluar" title="Mejora un soporte para libros" intro="La primera idea puede enseñarnos qué cambiar. Prueba el soporte y mejora dos criterios.">
    <div className="evaluation-layout"><div className={`book-stand ${base} ${tested && base === 'narrow' ? 'falling' : ''}`}><span>📕</span><span>📗</span><i /></div><div className="criteria"><div><span>Función</span><strong>{tested ? (base === 'wide' ? 'Estable ✓' : 'Se inclina') : 'Por probar'}</strong></div><div><span>Ambiente</span><strong>{material === 'recycled' ? 'Reutiliza material ✓' : 'Puede mejorar'}</strong></div><div><span>Seguridad</span><strong>{base === 'wide' ? 'Base firme ✓' : 'Base angosta'}</strong></div></div></div>
    <div className="build-controls"><ControlGroup label="Material"><button disabled={tested && safe} className={material === 'plastic' ? 'active' : ''} onClick={() => { setMaterial('plastic'); setTested(false) }}>Plástico nuevo</button><button disabled={tested && safe} className={tested && safe ? 'correct-choice' : material === 'recycled' ? 'active' : ''} onClick={() => { setMaterial('recycled'); setTested(false) }}>Cartón reutilizado{tested && safe ? ' ✓' : ''}</button></ControlGroup><ControlGroup label="Base"><button disabled={tested && safe} className={base === 'narrow' ? 'active' : ''} onClick={() => { setBase('narrow'); setTested(false) }}>Angosta</button><button disabled={tested && safe} className={tested && safe ? 'correct-choice' : base === 'wide' ? 'active' : ''} onClick={() => { setBase('wide'); setTested(false) }}>Ancha{tested && safe ? ' ✓' : ''}</button></ControlGroup></div>
    {tested && !safe && <p className="feedback centered">¡Buen descubrimiento! Ahora sabemos qué podemos mejorar. Busca una base estable y un material que podamos reutilizar.</p>}
    {tested && safe && <CorrectAnswerFeedback message="¡Excelente mejora! El soporte es estable, seguro y reutiliza material." />}<div className="completion-actions"><button className="secondary-button" disabled={tested && safe} onClick={testDesign}>Probar diseño</button><button className="primary-button" disabled={!tested || !safe} onClick={() => finish('independent')}>Aceptar mejora</button></div>
  </ActivityFrame>
}

function SlidesActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress, setProgress } = useProgress()
  const { done, finish } = useTechCompletion('tech-slides', 'TE03 OA 05')
  const { playCorrect } = useAudio()
  const saved = progress.savedSlide
  const [title, setTitle] = useState(saved?.title ?? 'Mi animal favorito')
  const [text, setText] = useState(saved?.text ?? 'El zorro vive en la naturaleza.')
  const [shape, setShape] = useState<'circle' | 'square' | 'star'>(saved?.shape ?? 'circle')
  const [color, setColor] = useState(saved?.color ?? '#7657d6')
  const [position, setPosition] = useState({ x: saved?.x ?? 66, y: saved?.y ?? 52 })
  const [savedMessage, setSavedMessage] = useState('')
  const move = (dx: number, dy: number) => setPosition((p) => ({ x: Math.max(8, Math.min(88, p.x + dx)), y: Math.max(28, Math.min(78, p.y + dy)) }))
  const save = () => {
    setProgress((current) => ({ ...current, savedSlide: { title: title.slice(0, 50), text: text.slice(0, 120), shape, color, ...position } }))
    setSavedMessage('¡Diapositiva guardada en este navegador!')
    playCorrect()
  }
  if (done) return <TechCompletion title="¡Comunicaste una idea!" text="Creaste, organizaste y guardaste una diapositiva digital." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 05 · Presentaciones" title="Crea una diapositiva" intro="Organiza un título, una idea y una forma. Los controles también funcionan con teclado y pantalla táctil.">
    <div className="slide-editor"><div className="slide-canvas"><h2>{title || 'Tu título'}</h2><p>{text || 'Tu texto'}</p><div className={`slide-shape ${shape}`} style={{ backgroundColor: color, left: `${position.x}%`, top: `${position.y}%` }}>{shape === 'star' ? '★' : ''}</div></div><div className="editor-panel">
      <label>Título<input lang="es-CL" spellCheck={false} value={title} maxLength={50} onChange={(e) => setTitle(e.target.value)} /></label><label>Texto<textarea lang="es-CL" spellCheck={false} value={text} maxLength={120} onChange={(e) => setText(e.target.value)} /></label>
      <ControlGroup label="Forma"><button className={shape === 'circle' ? 'active' : ''} onClick={() => setShape('circle')}>Círculo</button><button className={shape === 'square' ? 'active' : ''} onClick={() => setShape('square')}>Cuadrado</button><button className={shape === 'star' ? 'active' : ''} onClick={() => setShape('star')}>Estrella</button></ControlGroup>
      <label>Color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
      <div className="move-pad" aria-label="Mover forma"><button onClick={() => move(0, -6)} aria-label="Mover arriba">↑</button><button onClick={() => move(-6, 0)} aria-label="Mover izquierda">←</button><button onClick={() => move(6, 0)} aria-label="Mover derecha">→</button><button onClick={() => move(0, 6)} aria-label="Mover abajo">↓</button></div>
    </div></div>
    {savedMessage && <CorrectAnswerFeedback message="¡Excelente creación!" detail={savedMessage} />}<div className="completion-actions"><button className="secondary-button" disabled={!title.trim() || !text.trim()} onClick={save}>Guardar localmente</button><button className="primary-button" disabled={!savedMessage || !title.trim()} onClick={() => finish('independent', title)}>Completar actividad</button></div>
  </ActivityFrame>
}

function DocumentActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress, setProgress } = useProgress()
  const { done, finish } = useTechCompletion('tech-document', 'TE03 OA 06')
  const { playCorrect } = useAudio()
  const saved = progress.savedDocument
  const [title, setTitle] = useState(saved?.title ?? 'Tres cosas que me gustan')
  const [body, setBody] = useState(saved?.body ?? '')
  const [bold, setBold] = useState(saved?.bold ?? false)
  const [size, setSize] = useState(saved?.size ?? 18)
  const [savedMessage, setSavedMessage] = useState('')
  const save = () => {
    setProgress((current) => ({ ...current, savedDocument: { title: title.slice(0, 60), body: body.slice(0, 800), bold, size } }))
    setSavedMessage('Documento guardado en este navegador.')
    playCorrect()
  }
  if (done) return <TechCompletion title="¡Tu documento está listo!" text="Escribiste, editaste, diste formato y guardaste información." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 06 · Procesador de textos" title="Escribe un documento breve" intro="Escribe tres cosas que te gustan y prueba las herramientas de formato.">
    <div className="document-editor" lang="es-CL"><div className="document-toolbar"><button className={bold ? 'active' : ''} onClick={() => setBold((v) => !v)} aria-pressed={bold}><strong>B</strong> Negrita</button><label>Tamaño <select value={size} onChange={(e) => setSize(Number(e.target.value))}><option value="16">Pequeño</option><option value="18">Mediano</option><option value="22">Grande</option></select></label></div><div className="paper-preview"><input aria-label="Título del documento" lang="es-CL" spellCheck={false} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} /><textarea aria-label="Contenido del documento" lang="es-CL" spellCheck={false} placeholder={'1. Me gusta…\n2. Me gusta…\n3. Me gusta…'} value={body} maxLength={800} onChange={(e) => setBody(e.target.value)} style={{ fontWeight: bold ? 700 : 400, fontSize: `${size}px` }} /></div></div>
    <p className="helper-text">Tu texto tiene {body.trim().split(/\s+/).filter(Boolean).length} palabras. No hay una cantidad mínima: escribe a tu ritmo.</p>{savedMessage && <CorrectAnswerFeedback message="¡Muy buen trabajo de escritura!" detail={savedMessage} />}<div className="completion-actions"><button className="secondary-button" disabled={!body.trim()} onClick={save}>Guardar localmente</button><button className="primary-button" disabled={!savedMessage} onClick={() => finish('independent', title)}>Completar actividad</button></div>
  </ActivityFrame>
}

const searchResults = {
  pingüinos: [
    { title: 'Museo de Ciencias: Pingüinos de Chile', text: 'Artículo educativo con autor y fecha de actualización.', safe: true },
    { title: '¡Haz clic y gana un pingüino!', text: 'Pide tu dirección y un número de tarjeta para continuar.', safe: false },
    { title: 'Enciclopedia Infantil: ¿Dónde viven?', text: 'Información sobre hábitat, alimentación y especies.', safe: true },
  ],
}

function SearchActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { setProgress } = useProgress()
  const { done, finish } = useTechCompletion('tech-search', 'TE03 OA 07')
  const { playCorrect } = useAudio()
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState(false)
  const [selected, setSelected] = useState<number[]>([])
  const [message, setMessage] = useState('Elige palabras que describan exactamente lo que quieres aprender.')
  const [successMessage, setSuccessMessage] = useState('')
  const [successLocked, setSuccessLocked] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)
  const goodQuery = query.toLowerCase().includes('pingüin') && (query.toLowerCase().includes('chile') || query.toLowerCase().includes('viven'))
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])
  const celebrate = (text: string) => {
    setSuccessMessage(text); setSuccessLocked(true); playCorrect()
    window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setSuccessLocked(false), SUCCESS_FEEDBACK_MS)
  }
  const runSearch = () => {
    if (successLocked) return
    if (!goodQuery) { setSuccessMessage(''); setMessage('Todavía puede ser más precisa. Prueba “dónde viven los pingüinos en Chile”.'); return }
    setSearched(true); setMessage('Ahora compara los resultados: busca autor, propósito y señales de seguridad.'); celebrate('¡Excelente búsqueda! Elegiste palabras precisas.')
  }
  const toggleResult = (index: number) => {
    if (successLocked) return
    const result = searchResults.pingüinos[index]
    if (!result.safe) { setSuccessMessage(''); setMessage('Buena revisión: ese sitio pide datos personales y promete un premio. No lo seleccionaremos.'); return }
    const removing = selected.includes(index)
    if (!removing) celebrate('¡Correcto! Elegiste una fuente que explica su contenido y no pide datos personales.')
    else setSuccessMessage('')
    setSelected((items) => removing ? items.filter((i) => i !== index) : [...items, index])
  }
  const save = () => {
    setProgress((current) => ({ ...current, savedSearches: [...current.savedSearches, query].slice(-20) }))
    finish(selected.length === 2 ? 'independent' : 'hinted', query)
  }
  if (done) return <TechCompletion title="¡Búsqueda segura completada!" text="Elegiste palabras útiles, comparaste fuentes y protegiste tus datos personales." navigate={navigate} />
  return <ActivityFrame eyebrow="TE03 OA 07 · Buscar información" title="Investiga sobre pingüinos" intro="Este es un buscador ficticio y seguro. No abre internet ni envía tus datos.">
    <div className="fake-search"><div className="search-bar"><Icon name="spark" /><input aria-label="Búsqueda simulada" lang="es-CL" spellCheck={false} disabled={successLocked} value={query} onChange={(e) => setQuery(e.target.value.slice(0, 80))} placeholder="¿Qué quieres saber?" onKeyDown={(e) => e.key === 'Enter' && runSearch()} /><button disabled={successLocked} onClick={runSearch}>Buscar</button></div><div className="query-suggestions"><span>Prueba:</span><button disabled={successLocked} onClick={() => setQuery('dónde viven los pingüinos en Chile')}>dónde viven + pingüinos + Chile</button></div>
      {searched && <div className="search-results">{searchResults.pingüinos.map((result, index) => <button disabled={successLocked} key={result.title} className={selected.includes(index) ? 'selected' : ''} onClick={() => toggleResult(index)}><small>Resultado educativo {index + 1}</small><h3>{result.title}</h3><p>{result.text}</p><em>{selected.includes(index) ? 'Guardado ✓' : 'Revisar y guardar'}</em></button>)}</div>}
    </div>{successMessage ? <CorrectAnswerFeedback message={successMessage} /> : <p className="feedback centered" role="status">{message}</p>}{searched && <button className="primary-button centered-button" disabled={selected.length < 2 || successLocked} onClick={save}>Guardar fuentes útiles</button>}
  </ActivityFrame>
}

type Direction = 'N' | 'E' | 'S' | 'W'
type RobotCommand = 'forward' | 'left' | 'right'
const dirOrder: Direction[] = ['N', 'E', 'S', 'W']

function simulateRobot(commands: RobotCommand[]) {
  let x = 0; let y = 3; let dirIndex = 0
  for (const command of commands) {
    if (command === 'left') dirIndex = (dirIndex + 3) % 4
    else if (command === 'right') dirIndex = (dirIndex + 1) % 4
    else {
      const direction = dirOrder[dirIndex]
      if (direction === 'N') y -= 1; if (direction === 'S') y += 1; if (direction === 'E') x += 1; if (direction === 'W') x -= 1
      x = Math.max(0, Math.min(3, x)); y = Math.max(0, Math.min(3, y))
    }
  }
  return { x, y, direction: dirOrder[dirIndex] }
}

function RobotActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-robot')
  const { playCorrect } = useAudio()
  const [commands, setCommands] = useState<RobotCommand[]>([])
  const [position, setPosition] = useState({ x: 0, y: 3, direction: 'N' as Direction })
  const [message, setMessage] = useState('Lleva el robot hasta la estrella. Puedes cambiar los comandos todas las veces que quieras.')
  const target = { x: 2, y: 1 }
  const addCommand = (command: RobotCommand) => setCommands((current) => [...current, command].slice(0, 12))
  const run = () => {
    const result = simulateRobot(commands); setPosition(result)
    if (result.x === target.x && result.y === target.y) { setMessage(''); playCorrect() }
    else setMessage('¡Buen experimento! El camino nos mostró qué comando podemos ajustar.')
  }
  if (done) return <TechCompletion title="¡Misión del robot completada!" text="Creaste, probaste y ajustaste una secuencia de instrucciones." navigate={navigate} />
  const arrived = position.x === target.x && position.y === target.y
  return <ActivityFrame eyebrow="Exploración · Robótica" title="Guía al robot" intro="Agrega instrucciones. El robot comienza abajo a la izquierda mirando hacia arriba.">
    <div className="robot-layout"><div className={`robot-grid ${arrived ? 'success' : ''}`}>{Array.from({ length: 16 }, (_, i) => { const x = i % 4; const y = Math.floor(i / 4); return <div key={i} className={(x === 1 && y === 2) ? 'obstacle' : ''}>{x === target.x && y === target.y && <span className="target-star">★</span>}{x === position.x && y === position.y && <span className={`robot-token dir-${position.direction}`}>▲</span>}</div> })}</div><div className="command-panel"><div className="command-bank"><button disabled={arrived} onClick={() => addCommand('forward')}>↑ Avanzar</button><button disabled={arrived} onClick={() => addCommand('left')}>↶ Izquierda</button><button disabled={arrived} onClick={() => addCommand('right')}>↷ Derecha</button></div><div className={`command-sequence ${arrived ? 'success' : ''}`}>{commands.length ? commands.map((c, i) => <button disabled={arrived} key={`${c}-${i}`} onClick={() => setCommands((items) => items.filter((_, n) => n !== i))} title="Quitar comando">{c === 'forward' ? '↑' : c === 'left' ? '↶' : '↷'}</button>) : <span>Toca comandos para agregarlos</span>}</div><div className="completion-actions"><button className="quiet-button" disabled={arrived} onClick={() => { setCommands([]); setPosition({ x: 0, y: 3, direction: 'N' }); setMessage('Lista limpia. Armemos un camino nuevo.') }}>Limpiar</button><button className="secondary-button" disabled={arrived} onClick={run}>Ejecutar</button></div></div></div>
    {arrived ? <CorrectAnswerFeedback message="¡Lo lograste! El robot llegó a la estrella." detail="Tu secuencia dio instrucciones claras." /> : <p className="feedback centered" role="status">{message}</p>}<button className="hint-button centered-button" disabled={arrived} onClick={() => { setCommands(['forward', 'forward', 'right', 'forward', 'forward']); setMessage('Preparé una secuencia posible. Puedes ejecutarla y observar.') }}><Icon name="spark" /> Mostrar una secuencia posible</button>{arrived && <button className="primary-button centered-button" onClick={() => finish(commands.length === 5 ? 'independent' : 'hinted')}>Completar misión</button>}
  </ActivityFrame>
}

function ProgrammingActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-programming')
  const { playCorrect } = useAudio()
  const [blocks, setBlocks] = useState<string[]>([])
  const [message, setMessage] = useState('Haz que el personaje dé tres pasos y salude.')
  const [success, setSuccess] = useState(false)
  const run = () => {
    const expanded = blocks.flatMap((block) => block === 'repeat3' ? ['step', 'step', 'step'] : [block])
    const correct = expanded.join(',') === 'step,step,step,hello'
    setSuccess(correct)
    if (correct) { setMessage(''); playCorrect() }
    else setMessage('¡Buen intento! Necesitamos exactamente tres pasos y después un saludo. Revisa el orden.')
  }
  if (done) return <TechCompletion title="¡Programa depurado!" text="Usaste instrucciones, una secuencia, una repetición y una prueba para corregir." navigate={navigate} />
  return <ActivityFrame eyebrow="Exploración · Programación" title="Construye una secuencia" intro="Toca bloques para agregarlos. Toca un bloque de tu programa si quieres quitarlo.">
    <div className="coding-lab"><div className="block-bank"><strong>Bloques</strong><button disabled={success} className="block step" onClick={() => setBlocks((b) => [...b, 'step'].slice(0, 8))}>↑ Dar un paso</button><button disabled={success} className="block loop" onClick={() => setBlocks((b) => [...b, 'repeat3'].slice(0, 8))}>↻ Repetir 3 pasos</button><button disabled={success} className="block hello" onClick={() => setBlocks((b) => [...b, 'hello'].slice(0, 8))}>👋 Saludar</button></div><div className={`program-area ${success ? 'success' : ''}`}><strong>Mi programa</strong>{blocks.length === 0 && <p>Agrega bloques aquí</p>}{blocks.map((block, index) => <button disabled={success} key={`${block}-${index}`} className={`block ${block}`} onClick={() => setBlocks((items) => items.filter((_, i) => i !== index))}>{block === 'step' ? '↑ Dar un paso' : block === 'repeat3' ? '↻ Repetir 3 pasos' : '👋 Saludar'} <small>×</small></button>)}</div><div className={`code-character ${success ? 'success' : ''}`}>☺<span>{success ? '¡Hola!' : '…'}</span></div></div>
    {success ? <CorrectAnswerFeedback message="¡Funciona! Tu programa completó el desafío." detail="El bloque “repetir 3” hace la secuencia más corta." /> : <p className="feedback centered" role="status">{message}</p>}<div className="completion-actions"><button className="quiet-button" disabled={success} onClick={() => { setBlocks([]); setSuccess(false) }}>Limpiar</button><button className="secondary-button" disabled={success} onClick={run}>Ejecutar</button>{success && <button className="primary-button" onClick={() => finish(blocks.includes('repeat3') ? 'independent' : 'hinted')}>Completar</button>}</div>
  </ActivityFrame>
}

function AiActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { done, finish } = useTechCompletion('tech-ai')
  const { playCorrect } = useAudio()
  const examples = [{ emoji: '🐕', label: 'animal', clue: 'Tiene ojos y patas' }, { emoji: '🐈', label: 'animal', clue: 'Tiene ojos y patas' }, { emoji: '🚲', label: 'object', clue: 'Tiene ruedas' }, { emoji: '🐟', label: 'animal', clue: 'Tiene ojos y aletas' }]
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [message, setMessage] = useState('Enséñale ejemplos al clasificador. Recuerda: una IA puede equivocarse.')
  const [computerGuess, setComputerGuess] = useState('')
  const [correctChoice, setCorrectChoice] = useState('')
  const [predictionCorrect, setPredictionCorrect] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])
  const classify = (label: string) => {
    if (correctChoice) return
    if (label !== examples[index].label) { setMessage(`Todavía no coincide. Pista: ${examples[index].clue.toLowerCase()}. Prueba otra vez.`); return }
    const next = [...answers, label]
    setAnswers(next); setCorrectChoice(label); playCorrect()
    feedbackTimer.current = window.setTimeout(() => {
      setCorrectChoice(''); setMessage('Observa las características y elige una etiqueta.')
      if (index < examples.length - 1) setIndex((i) => i + 1)
      else setComputerGuess('animal')
    }, SUCCESS_FEEDBACK_MS)
  }
  const reviewPrediction = (isObject: boolean) => {
    if (predictionCorrect) return
    if (!isObject) { setMessage('Todavía no: los ojos de un juguete no significan que esté vivo. Revisa la pista y prueba otra vez.'); return }
    setPredictionCorrect(true); setMessage(''); playCorrect()
  }
  if (done) return <TechCompletion title="¡Comprobaste una predicción!" text="Viste que los computadores buscan patrones, aprenden de ejemplos y pueden necesitar revisión humana." navigate={navigate} />
  return <ActivityFrame eyebrow="Exploración · Inteligencia artificial" title="Enseña con ejemplos" intro="Esta es una simulación con reglas locales, no una IA real. Clasifica ejemplos y luego revisa una predicción.">
    {!computerGuess ? <div className={`ai-trainer ${correctChoice ? 'is-correct' : ''}`}><div className="ai-card"><span>{examples[index].emoji}</span><p>{examples[index].clue}</p></div><h2>¿Es un animal o un objeto?</h2><div className="choice-grid"><button className={correctChoice === 'animal' ? 'correct-choice' : ''} disabled={Boolean(correctChoice)} onClick={() => classify('animal')}>Animal{correctChoice === 'animal' ? ' ✓' : ''}</button><button className={correctChoice === 'object' ? 'correct-choice' : ''} disabled={Boolean(correctChoice)} onClick={() => classify('object')}>Objeto{correctChoice === 'object' ? ' ✓' : ''}</button></div><div className="training-dots">{examples.map((_, i) => <i key={i} className={i < answers.length ? 'done' : i === index ? 'current' : ''} />)}</div></div> : <div className={`ai-result ${predictionCorrect ? 'is-correct' : ''}`}><div className="ai-card"><span>🧸</span><p>Tiene ojos, pero no está vivo.</p></div><p>La computadora dice: <strong>{computerGuess === 'animal' ? 'ANIMAL' : 'OBJETO'}</strong></p><h2>¿La predicción es correcta?</h2><div className="choice-grid"><button disabled={predictionCorrect} onClick={() => reviewPrediction(false)}>Sí</button><button className={predictionCorrect ? 'correct-choice' : ''} disabled={predictionCorrect} onClick={() => reviewPrediction(true)}>No, es un objeto{predictionCorrect ? ' ✓' : ''}</button></div><button className="primary-button" onClick={() => finish('independent')} disabled={!predictionCorrect}>Completar exploración</button></div>}
    {correctChoice ? <CorrectAnswerFeedback message="¡Correcto! Clasificaste bien este ejemplo." detail="La computadora compara características." /> : predictionCorrect ? <CorrectAnswerFeedback message="¡Excelente revisión! Es un objeto." detail="Las personas deben revisar las predicciones." /> : <p className="feedback centered" role="status">{message}</p>}
  </ActivityFrame>
}
