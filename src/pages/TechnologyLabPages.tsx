/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { useAudio } from '../audio/AudioProvider'
import { CorrectAnswerFeedback } from '../components/CorrectAnswerFeedback'
import { Icon } from '../components/Icons'
import { useProgress } from '../context/ProgressContext'
import { useLearningSupport } from '../hooks/useLearningSupport'
import { findTechnologyLab, type TechnologyLab } from '../lib/technologyLabs'
import type { CompletionMode, Screen } from '../types'

export type TechnologyEngine = 'existing' | 'placement' | 'planning' | 'sequence' | 'assembly' | 'metrics' | 'editor' | 'safety-sort' | 'robot-maze' | 'condition' | 'ai-review'

export function technologyLabEngine(lab: TechnologyLab): TechnologyEngine {
  if (lab.mechanic === 'existing') return 'existing'
  if (lab.mechanic === 'editor') return 'editor'
  if (lab.id === 'plan-sequence') return 'sequence'
  if (lab.id === 'logic-maze') return 'robot-maze'
  if (lab.id === 'logic-condition') return 'condition'
  if (lab.id === 'logic-ai-check') return 'ai-review'
  if (lab.mechanic === 'design') return 'placement'
  if (lab.mechanic === 'plan') return 'planning'
  if (lab.mechanic === 'construct') return 'assembly'
  if (lab.mechanic === 'evaluate') return 'metrics'
  return 'safety-sort'
}

export function requiredDecisions(lab: TechnologyLab) {
  return lab.level === 'Explorar' ? 1 : lab.level === 'Construir' ? 2 : 3
}

export function TechnologyMiniLab({ labId, navigate }: { labId: string; navigate: (screen: Screen) => void }) {
  const lab = findTechnologyLab(labId)
  if (!lab || lab.mechanic === 'existing') return <MissingLab navigate={navigate} />
  switch (technologyLabEngine(lab)) {
    case 'placement': return <PlacementLab lab={lab} navigate={navigate} />
    case 'planning': return <PlanningLab lab={lab} navigate={navigate} />
    case 'sequence': return <SequenceLab lab={lab} navigate={navigate} />
    case 'assembly': return <AssemblyLab lab={lab} navigate={navigate} />
    case 'metrics': return <MetricsLab lab={lab} navigate={navigate} />
    case 'editor': return <EditorLab lab={lab} navigate={navigate} />
    case 'safety-sort': return <SafetySortLab lab={lab} navigate={navigate} />
    case 'robot-maze': return <RobotMazeLab lab={lab} navigate={navigate} />
    case 'condition': return <ConditionLab lab={lab} navigate={navigate} />
    case 'ai-review': return <AiReviewLab lab={lab} navigate={navigate} />
    default: return <MissingLab navigate={navigate} />
  }
}

function MissingLab({ navigate }: { navigate: (screen: Screen) => void }) {
  return <section className="completion-card"><h1>Esta aventura vive en la colección principal</h1><button className="primary-button" onClick={() => navigate({ id: 'technology' })}>Volver a Tecnología</button></section>
}

function LabHeader({ lab }: { lab: TechnologyLab }) {
  return <div className="activity-top"><div><span className="eyebrow">{lab.objective} · Nivel {lab.level}</span><h1>{lab.title}</h1><p>{lab.summary}</p></div><span className="lab-mechanic">{lab.icon}</span></div>
}

function LabCompletion({ lab, repeat, navigate }: { lab: TechnologyLab; repeat: () => void; navigate: (screen: Screen) => void }) {
  return <section className="completion-card tech-completion"><div className="celebration-star"><Icon name="star" /></div><span className="eyebrow">Laboratorio completado</span><h1>¡Creaste, probaste y aprendiste!</h1><p>{lab.title} queda disponible para volver a experimentar.</p><div className="earned"><Icon name="star" /> Ganaste 1 estrella por tu esfuerzo</div><div className="completion-actions"><button className="primary-button" onClick={() => navigate({ id: 'technology' })}>Probar otra actividad</button><button className="secondary-button" onClick={repeat}>Repetir</button></div></section>
}

function useLab(lab: TechnologyLab) {
  const { complete } = useProgress()
  const { playCorrect } = useAudio()
  const [done, setDone] = useState(false)
  const support = useLearningSupport(useMemo(() => [lab.hint ?? 'Observa qué necesita resolver el objeto.', `Prueba primero con “${lab.helpful?.[0] ?? 'una opción segura'}”.`, 'Puedes cambiar tus decisiones y volver a probar sin perder nada.'], [lab.helpful, lab.hint]))
  const finish = useCallback((mode: CompletionMode, detail: string) => {
    complete(`tech-${lab.id}`, 'technology', mode, detail, lab.objective === 'Enriquecimiento' ? undefined : lab.objective)
    setDone(true)
  }, [complete, lab.id, lab.objective])
  const succeed = useCallback(() => playCorrect(), [playCorrect])
  return { done, setDone, finish, succeed, support }
}

function Frame({ lab, children }: { lab: TechnologyLab; children: React.ReactNode }) {
  return <section className="activity-shell tech-activity" lang="es-CL"><LabHeader lab={lab} />{children}</section>
}

function Support({ state }: { state: ReturnType<typeof useLab> }) {
  return <><button className="hint-button" onClick={state.support.requestHint}><Icon name="spark" /> Quiero una pista</button>{state.support.message && <div className="support-message" role="status"><p>{state.support.message}</p></div>}</>
}

function PlacementLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [placed, setPlaced] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [tested, setTested] = useState(false)
  const options = lab.options ?? []
  const good = lab.helpful ?? []
  const limit = Math.min(2, good.length)
  const place = (item: string) => { state.support.interact(); setPlaced((old) => old.includes(item) ? old : [...old, item].slice(-4)); setTested(false); setSelected('') }
  const test = () => { setTested(true); if (placed.length >= requiredDecisions(lab) && good.filter((item) => placed.includes(item)).length >= limit) state.succeed() }
  const success = tested && placed.length >= requiredDecisions(lab) && good.filter((item) => placed.includes(item)).length >= limit
  const reset = () => { setPlaced([]); setTested(false); state.setDone(false) }
  if (state.done) return <LabCompletion lab={lab} repeat={reset} navigate={navigate} />
  return <Frame lab={lab}><p className="lab-prompt"><strong>Tu misión:</strong> {lab.prompt}</p><div className="placement-workbench"><div className="piece-tray" aria-label="Piezas disponibles">{options.map((item) => <button draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item)} className={selected === item ? 'active' : ''} key={item} onClick={() => setSelected(item)}>{item}</button>)}</div><div className="design-board" onDragOver={(event) => event.preventDefault()} onDrop={(event) => place(event.dataTransfer.getData('text/plain'))}><span>{lab.icon}</span><div className="design-slots">{placed.length ? placed.map((item) => <button key={item} onClick={() => setPlaced((old) => old.filter((part) => part !== item))}>{item} ×</button>) : <p>Arrastra una pieza aquí o selecciónala y toca “Colocar”.</p>}</div>{selected && <button className="secondary-button" onClick={() => place(selected)}>Colocar {selected}</button>}</div></div>{success ? <CorrectAnswerFeedback message="¡Excelente diseño! Tus partes cumplen el propósito." detail="Puedes modificarlo y probar otras combinaciones cuando quieras." /> : tested ? <p className="feedback">¡Buen descubrimiento! La prueba muestra qué parte conviene cambiar. Usa una pista y vuelve a probar.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!placed.length || success} onClick={test}>Probar diseño</button><button className="primary-button" disabled={!success} onClick={() => state.finish(state.support.stage ? 'hinted' : 'independent', placed.join(', '))}>Completar</button></div></Frame>
}

function PlanningLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [steps, setSteps] = useState<string[]>([])
  const [tested, setTested] = useState(false)
  const helpful = lab.helpful ?? []
  const needed = Math.min(2, helpful.length)
  const toggle = (item: string) => { state.support.interact(); setSteps((old) => old.includes(item) ? old.filter((value) => value !== item) : [...old, item]); setTested(false) }
  const success = tested && steps.length >= requiredDecisions(lab) && helpful.filter((item) => steps.includes(item)).length >= needed
  const reset = () => { setSteps([]); setTested(false); state.setDone(false) }
  if (state.done) return <LabCompletion lab={lab} repeat={reset} navigate={navigate} />
  return <Frame lab={lab}><div className="plan-workbench"><div className="step-bank">{lab.options?.map((item) => <button key={item} onClick={() => toggle(item)} disabled={success}>{steps.includes(item) ? '✓ ' : '+ '}{item}</button>)}</div><ol className="plan-timeline">{steps.length ? steps.map((item, index) => <li key={item}><span>{index + 1}</span>{item}<button aria-label={`Quitar ${item}`} onClick={() => toggle(item)}>×</button></li>) : <li>Elige decisiones para crear tu plan.</li>}</ol></div>{success ? <CorrectAnswerFeedback message="¡Plan listo! Elegiste pasos útiles y seguros." /> : tested ? <p className="feedback">La simulación encontró algo por mejorar. Revisa el propósito y vuelve a ordenar.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!steps.length || success} onClick={() => { setTested(true); if (helpful.filter((item) => steps.includes(item)).length >= needed) state.succeed() }}>Simular plan</button><button className="primary-button" disabled={!success} onClick={() => state.finish(state.support.stage ? 'hinted' : 'independent', steps.join(' → '))}>Completar</button></div></Frame>
}

function SequenceLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const correct = lab.helpful ?? []
  const [sequence, setSequence] = useState<string[]>([])
  const [tested, setTested] = useState(false)
  const add = (item: string) => { setSequence((old) => old.includes(item) ? old : [...old, item]); setTested(false) }
  const success = tested && correct.every((item) => sequence.includes(item)) && sequence.findIndex((item) => item === correct[0]) < sequence.findIndex((item) => item === correct[1])
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setSequence([]); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><h2>{lab.prompt}</h2><div className="sequence-studio"><div className="step-bank">{lab.options?.map((item) => <button key={item} onClick={() => add(item)}>{item}</button>)}</div><div className="ordered-steps">{[0, 1, 2].map((index) => <button key={index} onClick={() => setSequence((old) => old.filter((_, i) => i !== index))}><span>{index + 1}</span>{sequence[index] ?? 'Elige un paso'}</button>)}</div></div>{success ? <CorrectAnswerFeedback message="¡La secuencia funciona! Primero imaginaste y luego preparaste la base." /> : tested ? <p className="feedback">Casi. Prueba comenzar por la idea antes de elegir la base.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" onClick={() => { setTested(true); if (correct.every((item) => sequence.includes(item)) && sequence[0] === correct[0]) state.succeed() }}>Ejecutar pasos</button><button className="primary-button" disabled={!success} onClick={() => state.finish('independent', sequence.join(' → '))}>Completar</button></div></Frame>
}

function AssemblyLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [parts, setParts] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [tested, setTested] = useState(false)
  const good = lab.helpful ?? []
  const needed = Math.min(2, good.length)
  const add = (part: string) => { setParts((old) => old.includes(part) ? old : [...old, part].slice(-3)); setSelected(''); setTested(false) }
  const success = tested && parts.length >= requiredDecisions(lab) && good.filter((part) => parts.includes(part)).length >= needed
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setParts([]); setTested(false); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><p className="lab-prompt"><strong>Construye:</strong> {lab.prompt}</p><div className="assembly-layout"><div className="piece-tray">{lab.options?.map((part) => <button draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', part)} className={selected === part ? 'active' : ''} key={part} onClick={() => setSelected(part)}>{part}</button>)}</div><div className={`assembly-stage ${tested ? success ? 'stable' : 'shakes' : ''}`} onDragOver={(event) => event.preventDefault()} onDrop={(event: DragEvent) => add(event.dataTransfer.getData('text/plain'))}><div className="virtual-structure">{parts.map((part) => <button key={part} onClick={() => setParts((old) => old.filter((item) => item !== part))}>{part}</button>)}</div>{selected && <button className="secondary-button" onClick={() => add(selected)}>Ensamblar aquí</button>}<span className="test-load">{tested ? success ? '✅' : '💨' : lab.icon}</span></div></div>{success ? <CorrectAnswerFeedback message="¡La estructura resiste la prueba!" detail="Las piezas trabajan juntas para dar estabilidad." /> : tested ? <p className="feedback">¡Buen descubrimiento! La estructura se mueve, pero puedes cambiar una pieza y volver a probar.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!parts.length || success} onClick={() => { setTested(true); if (good.filter((part) => parts.includes(part)).length >= needed) state.succeed() }}>Probar resistencia</button><button className="primary-button" disabled={!success} onClick={() => state.finish(state.support.stage ? 'hinted' : 'independent', parts.join(', '))}>Completar</button></div></Frame>
}

function MetricsLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [choices, setChoices] = useState<string[]>([])
  const [tested, setTested] = useState(false)
  const helpful = lab.helpful ?? []
  const score = helpful.filter((item) => choices.includes(item)).length
  const needed = Math.min(2, helpful.length)
  const success = tested && choices.length >= requiredDecisions(lab) && score >= needed
  const toggle = (item: string) => { setChoices((old) => old.includes(item) ? old.filter((value) => value !== item) : [...old, item]); setTested(false) }
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setChoices([]); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><h2>{lab.prompt}</h2><div className="evaluation-studio"><div className="improvement-grid">{lab.options?.map((item) => <button key={item} onClick={() => toggle(item)} className={choices.includes(item) ? 'active' : ''}>{choices.includes(item) ? '✓ ' : ''}{item}</button>)}</div><div className="metric-panel">{['Función', 'Seguridad', 'Cuidado'].map((name, index) => <div key={name}><span>{name}</span><i><b style={{ width: `${Math.min(100, 25 + score * 25 - index * 5)}%` }} /></i></div>)}</div></div>{success ? <CorrectAnswerFeedback message="¡Tu segunda versión mejora los resultados!" /> : tested ? <p className="feedback">La comparación muestra una oportunidad. Elige cambios que resuelvan el problema, no solo adornos.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!choices.length || success} onClick={() => { setTested(true); if (score >= needed) state.succeed() }}>Comparar versiones</button><button className="primary-button" disabled={!success} onClick={() => state.finish('independent', choices.join(', '))}>Guardar mejora</button></div></Frame>
}

function SafetySortLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [bins, setBins] = useState<Record<string, 'use' | 'stop'>>({})
  const [selected, setSelected] = useState('')
  const [tested, setTested] = useState(false)
  const helpful = lab.helpful ?? []
  const helpfulBin: 'use' | 'stop' = ['safety-misleading', 'safety-privacy'].includes(lab.id) ? 'stop' : 'use'
  const place = (item: string, bin: 'use' | 'stop') => { setBins((old) => ({ ...old, [item]: bin })); setSelected(''); setTested(false) }
  const correct = (lab.options ?? []).filter((item) => bins[item] && (helpful.includes(item) ? bins[item] === helpfulBin : bins[item] !== helpfulBin)).length
  const target = Math.min(requiredDecisions(lab) + 1, lab.options?.length ?? 0)
  const success = tested && correct >= target
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setBins({}); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><h2>{lab.prompt}</h2><div className="safety-sort"><div className="piece-tray">{lab.options?.map((item) => <button draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item)} className={selected === item ? 'active' : ''} key={item} onClick={() => setSelected(item)}>{item}</button>)}</div><div className="safety-bins">{([['use', 'Puedo usarlo'], ['stop', 'Me detengo y consulto']] as const).map(([bin, label]) => <div key={bin} onDragOver={(event) => event.preventDefault()} onDrop={(event) => place(event.dataTransfer.getData('text/plain'), bin)}><h3>{label}</h3>{Object.entries(bins).filter(([, value]) => value === bin).map(([item]) => <button key={item} onClick={() => setBins((old) => { const next = { ...old }; delete next[item]; return next })}>{item} ×</button>)}{selected && <button onClick={() => place(selected, bin)}>Colocar aquí</button>}</div>)}</div></div>{success ? <CorrectAnswerFeedback message="¡Clasificación segura! Supiste cuándo detenerte y pedir ayuda." /> : tested ? <p className="feedback">Hay una tarjeta para revisar. Pedir ayuda cuando algo presiona o pide datos siempre es una buena decisión.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!Object.keys(bins).length || success} onClick={() => { setTested(true); if (correct >= target) state.succeed() }}>Revisar clasificación</button><button className="primary-button" disabled={!success} onClick={() => state.finish('independent', JSON.stringify(bins))}>Completar</button></div></Frame>
}

type Direction = 0 | 1 | 2 | 3
type RobotState = { x: number; y: number; direction: Direction }
const obstacles = new Set(['1,1', '2,1'])
export function runRobotCommands(commands: string[]) {
  let robot: RobotState = { x: 0, y: 3, direction: 0 }
  const expanded = commands.flatMap((command) => command === 'Repetir 2' ? ['Avanzar', 'Avanzar'] : [command])
  const path = [robot]
  for (const command of expanded) {
    if (command === 'Girar derecha') robot = { ...robot, direction: ((robot.direction + 1) % 4) as Direction }
    if (command === 'Girar izquierda') robot = { ...robot, direction: ((robot.direction + 3) % 4) as Direction }
    if (command === 'Avanzar') {
      const moves = [[0, -1], [1, 0], [0, 1], [-1, 0]]
      const [dx, dy] = moves[robot.direction]
      const next = { ...robot, x: robot.x + dx, y: robot.y + dy }
      if (next.x < 0 || next.x > 3 || next.y < 0 || next.y > 3 || obstacles.has(`${next.x},${next.y}`)) return { path, success: false, blocked: true }
      robot = next
    }
    path.push(robot)
  }
  return { path, success: robot.x === 3 && robot.y === 0, blocked: false }
}

function RobotMazeLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [commands, setCommands] = useState<string[]>([])
  const [robot, setRobot] = useState<RobotState>({ x: 0, y: 3, direction: 0 })
  const [message, setMessage] = useState('Crea una secuencia y ejecútala.')
  const [success, setSuccess] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])
  const run = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer)); timers.current = []
    const result = runRobotCommands(commands); setRobot(result.path[0]); setSuccess(false)
    result.path.slice(1).forEach((position, index) => timers.current.push(window.setTimeout(() => setRobot(position), (index + 1) * 350)))
    timers.current.push(window.setTimeout(() => { setSuccess(result.success); setMessage(result.success ? '¡El robot llegó a la batería!' : result.blocked ? 'La roca detuvo al robot. Cambia el giro y vuelve a ejecutar.' : 'El robot avanzó. Agrega o corrige comandos para llegar.'); if (result.success) state.succeed() }, result.path.length * 350))
  }
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setCommands([]); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><div className="robot-lab-real"><div className="robot-grid">{Array.from({ length: 16 }, (_, index) => { const x = index % 4; const y = Math.floor(index / 4); return <div key={index} className={obstacles.has(`${x},${y}`) ? 'obstacle' : x === 3 && y === 0 ? 'goal' : ''}>{robot.x === x && robot.y === y ? <span className={`robot direction-${robot.direction}`}>🤖</span> : obstacles.has(`${x},${y}`) ? '🪨' : x === 3 && y === 0 ? '🔋' : ''}</div> })}</div><div className="command-builder"><div>{commands.map((command, index) => <button key={`${command}-${index}`} onClick={() => setCommands((old) => old.filter((_, i) => i !== index))}>{index + 1}. {command} ×</button>)}</div>{['Avanzar', 'Girar derecha', 'Girar izquierda', 'Repetir 2'].map((command) => <button key={command} onClick={() => setCommands((old) => [...old, command].slice(0, 12))}>+ {command}</button>)}</div></div>{success ? <CorrectAnswerFeedback message="¡Programa ejecutado! El robot llegó sin tocar obstáculos." /> : <p className="feedback" role="status">{message}</p>}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!commands.length || success} onClick={run}>▶ Ejecutar instrucciones</button><button className="primary-button" disabled={!success} onClick={() => state.finish(state.support.stage ? 'hinted' : 'independent', commands.join(', '))}>Completar</button></div></Frame>
}

function ConditionLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [thenAction, setThenAction] = useState('')
  const [elseAction, setElseAction] = useState('')
  const [weather, setWeather] = useState<'rain' | 'sun'>('rain')
  const [tested, setTested] = useState(false)
  const helpful = lab.helpful ?? []
  const success = tested && helpful.includes(thenAction) && elseAction === 'Guardar paraguas'
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setTested(false); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><div className="condition-builder"><div className="condition-scene"><span>{weather === 'rain' ? '🌧️' : '☀️'}</span><button onClick={() => setWeather((value) => value === 'rain' ? 'sun' : 'rain')}>Cambiar clima</button></div><div className="condition-blocks"><label>SI llueve<select value={thenAction} onChange={(event) => { setThenAction(event.target.value); setTested(false) }}><option value="">Elige una acción</option>{lab.options?.map((item) => <option key={item}>{item}</option>)}</select></label><label>SI NO<select value={elseAction} onChange={(event) => { setElseAction(event.target.value); setTested(false) }}><option value="">Elige una acción</option><option>Guardar paraguas</option><option>Abrir paraguas</option></select></label></div></div>{success ? <CorrectAnswerFeedback message="¡La condición responde a dos situaciones!" detail={weather === 'rain' ? thenAction : elseAction} /> : tested ? <p className="feedback">Depura el programa: con lluvia necesitamos protegernos y con sol podemos guardar el paraguas.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!thenAction || !elseAction || success} onClick={() => { setTested(true); if (helpful.includes(thenAction) && elseAction === 'Guardar paraguas') state.succeed() }}>Ejecutar condición</button><button className="primary-button" disabled={!success} onClick={() => state.finish('independent', `${thenAction}/${elseAction}`)}>Completar</button></div></Frame>
}

function AiReviewLab({ lab, navigate }: LabProps) {
  const state = useLab(lab)
  const [labels, setLabels] = useState<Record<string, string>>({})
  const [prediction, setPrediction] = useState('Desierto')
  const [tested, setTested] = useState(false)
  const sources = ['Enciclopedia con autor', 'Mensaje “créeme”', 'Museo de ciencias']
  const correct = labels[sources[0]] === 'confiable' && labels[sources[1]] === 'revisar' && labels[sources[2]] === 'confiable' && prediction === 'Zona fría'
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setLabels({}); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><h2>Una IA puede equivocarse: revisa sus evidencias.</h2><div className="ai-review-grid">{sources.map((source) => <div key={source}><strong>{source}</strong><button className={labels[source] === 'confiable' ? 'active' : ''} onClick={() => setLabels((old) => ({ ...old, [source]: 'confiable' }))}>Confiable</button><button className={labels[source] === 'revisar' ? 'active' : ''} onClick={() => setLabels((old) => ({ ...old, [source]: 'revisar' }))}>Revisar</button></div>)}</div><div className="prediction-compare"><span>🐧</span><p>Predicción de la IA: <strong>{prediction}</strong></p><button onClick={() => setPrediction('Zona fría')}>Corregir con evidencia</button></div>{correct && tested ? <CorrectAnswerFeedback message="¡Verificaste la predicción! La IA necesitaba mejores ejemplos." /> : tested ? <p className="feedback">Compara autor, propósito y evidencia. Una predicción no se vuelve verdadera solo porque la diga una IA.</p> : null}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={correct && tested} onClick={() => { setTested(true); if (correct) state.succeed() }}>Comparar predicción</button><button className="primary-button" disabled={!correct || !tested} onClick={() => state.finish('independent', 'predicción verificada')}>Completar</button></div></Frame>
}

function EditorLab({ lab, navigate }: LabProps) {
  const { progress, setProgress } = useProgress()
  const state = useLab(lab)
  const saved = progress.savedLabCreations[lab.id]
  const [title, setTitle] = useState(saved?.title ?? lab.title)
  const [body, setBody] = useState(saved?.body ?? '')
  const [color, setColor] = useState(saved?.color ?? '#7657d6')
  const [align, setAlign] = useState<'left' | 'center'>(saved?.align ?? 'left')
  const [bold, setBold] = useState(saved?.bold ?? false)
  const [size, setSize] = useState(saved?.size ?? 18)
  const [shapePosition, setShapePosition] = useState(saved?.shapePosition ?? 'top')
  const [savedNow, setSavedNow] = useState(false)
  const fontSize = size
  const save = () => { setProgress((current) => ({ ...current, savedLabCreations: { ...current.savedLabCreations, [lab.id]: { title: title.slice(0, 80), body: body.slice(0, 800), color, align, bold, size, shapePosition } } })); setSavedNow(true); state.succeed() }
  if (state.done) return <LabCompletion lab={lab} repeat={() => { setSavedNow(false); state.setDone(false) }} navigate={navigate} />
  return <Frame lab={lab}><p className="lab-prompt"><strong>Tu misión:</strong> {lab.prompt}</p><div className="creative-editor"><div className={`creative-canvas shape-${shapePosition}`} style={{ borderColor: color, textAlign: align }}><span className="canvas-shape" style={{ background: color }}>{lab.icon}</span><h2 style={{ color }}>{title || 'Mi título'}</h2><p style={{ fontWeight: bold ? 750 : 400, fontSize }}>{body || 'Tu mensaje aparecerá aquí mientras escribes.'}</p></div><div className="editor-panel"><label>Título<input lang="es-CL" spellCheck={false} maxLength={80} value={title} onChange={(event) => { setTitle(event.target.value); setSavedNow(false) }} /></label><label>Texto<textarea lang="es-CL" spellCheck={false} maxLength={800} value={body} onChange={(event) => { setBody(event.target.value); setSavedNow(false) }} /></label><label>Color<input type="color" value={color} onChange={(event) => setColor(event.target.value)} /></label><label>Tamaño<select value={size} onChange={(event) => setSize(Number(event.target.value))}><option value="16">Pequeño</option><option value="18">Mediano</option><option value="22">Grande</option></select></label><div className="editor-tools"><button className={bold ? 'active' : ''} onClick={() => setBold((value) => !value)}><strong>B</strong> Negrita</button><button onClick={() => setAlign((value) => value === 'left' ? 'center' : 'left')}>Alinear</button><button onClick={() => setShapePosition((value) => value === 'top' ? 'side' : 'top')}>Mover imagen</button></div></div></div>{savedNow && <CorrectAnswerFeedback message="¡Creación guardada!" detail="Solo se guardó en este navegador." />}<div className="completion-actions"><Support state={state} /><button className="secondary-button" disabled={!title.trim() || !body.trim()} onClick={save}>Guardar localmente</button><button className="primary-button" disabled={!savedNow} onClick={() => state.finish(state.support.stage ? 'hinted' : 'independent', title)}>Completar</button></div></Frame>
}

type LabProps = { lab: TechnologyLab; navigate: (screen: Screen) => void }
