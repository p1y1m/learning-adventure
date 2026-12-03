import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icons'
import { CorrectAnswerFeedback, SUCCESS_FEEDBACK_MS } from '../components/CorrectAnswerFeedback'
import { SupportPanel } from '../components/SupportPanel'
import { useProgress } from '../context/ProgressContext'
import { useLearningSupport } from '../hooks/useLearningSupport'
import { createMultiplicationSession, multiplicationQuestionHints, suggestedDifficulty, type MultiplicationQuestion } from '../lib/math'
import type { CompletionMode, Screen } from '../types'
import { useAudio } from '../audio/AudioProvider'
import { mathInteractiveLabs } from './MathInteractivePages'

const nextSessionId = () => Date.now() + Math.floor(Math.random() * 10_000)
export const CORRECT_FEEDBACK_MS = SUCCESS_FEEDBACK_MS

export function MathHub({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress } = useProgress()
  return <>
    <section className="page-heading math-heading">
      <div className="heading-icon"><Icon name="math" /></div><div><span className="eyebrow">Matemáticas</span><h1>Multiplicar es crear grupos</h1><p>Elige una tabla o mezcla todas. Cada aventura tiene solo 5 preguntas.</p></div>
    </section>
    <section className="featured-activity math-feature">
      <div><span className="tag">Recomendado · 3 minutos</span><h2>Mezcla de tablas</h2><p>Cada sesión combina cinco retos: arreglos, historias, patrones, números escondidos y más.</p><button className="primary-button" onClick={() => navigate({ id: 'multiply', table: 'mixed', sessionId: nextSessionId() })}>Comenzar mezcla</button></div>
      <div className="array-art" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} />)}</div>
    </section>
    <section className="section-block">
      <div className="section-title"><div><span className="eyebrow">A tu ritmo</span><h2>Elige una tabla</h2></div><span className="soft-label">{progress.tablesExplored.length}/10 exploradas</span></div>
      <div className="table-grid">{Array.from({ length: 10 }, (_, i) => i + 1).map((table) => <button key={table} className={`table-button ${progress.tablesExplored.includes(table) ? 'explored' : ''}`} onClick={() => navigate({ id: 'multiply', table, sessionId: nextSessionId() })}><span>×</span><strong>{table}</strong><small>{progress.tablesExplored.includes(table) ? 'Explorada ✓' : `Tabla del ${table}`}</small></button>)}</div>
    </section>
    <section className="section-block">
      <div className="section-title"><div><span className="eyebrow">Tocar, mover y construir</span><h2>Laboratorios matemáticos</h2></div><span className="soft-label">10 aventuras manipulables</span></div>
      <div className="math-lab-grid">{mathInteractiveLabs.map((lab) => <button key={lab.id} className="math-lab-card" onClick={() => navigate({ id: 'math-lab', labId: lab.id })}><i>{lab.icon}</i><span>{lab.multiplication ? 'Multiplicación' : '3° básico'}</span><h3>{lab.title}</h3><p>{lab.summary}</p><em>Abrir laboratorio</em></button>)}</div>
    </section>
    <section className="secondary-banner">
      <span className="secondary-icon">◒</span><div><span className="eyebrow">20% de la práctica</span><h2>Otros desafíos matemáticos</h2><p>Sumas, fracciones, perímetro, medición, tiempo, dinero y datos en sesiones cortas.</p></div><button className="secondary-button" onClick={() => navigate({ id: 'math-extra' })}>Explorar</button>
    </section>
  </>
}

export function MultiplicationPractice({ table, navigate }: { table: number | 'mixed'; navigate: (screen: Screen) => void }) {
  const { progress, complete, setProgress } = useProgress()
  const { playCorrect } = useAudio()
  const sessionKey = table === 'mixed' ? 'mixed' : `table-${table}`
  const [questions] = useState(() => createMultiplicationSession({
    table,
    recentKeys: progress.recentMultiplicationQuestions[sessionKey] ?? [],
    factStats: progress.multiplicationFactStats,
  }))
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [correct, setCorrect] = useState(0)
  const [assisted, setAssisted] = useState(0)
  const [showingCorrect, setShowingCorrect] = useState(false)
  const [done, setDone] = useState(false)
  const advanceTimer = useRef<number | undefined>(undefined)
  const question = questions[index]
  const hints = useMemo(() => multiplicationQuestionHints(question), [question])
  const support = useLearningSupport(hints)

  useEffect(() => {
    setProgress((current) => ({
      ...current,
      recentMultiplicationQuestions: {
        ...current.recentMultiplicationQuestions,
        [sessionKey]: questions.map((item) => item.key),
      },
    }))
  }, [questions, sessionKey, setProgress])

  useEffect(() => () => window.clearTimeout(advanceTimer.current), [])

  const submit = (selectedAnswer?: number) => {
    if (showingCorrect) return
    support.interact()
    const value = selectedAnswer ?? Number(answer)
    if (selectedAnswer === undefined && (!answer.trim() || !Number.isFinite(value))) { setFeedback('Escribe un número o elige una opción y lo revisamos juntas.'); return }
    if (value !== question.expectedAnswer) {
      support.requestHint()
      setFeedback('Todavía no es la respuesta. ¡Buen intento! Mira la pista y prueba otra vez.')
      setProgress((current) => {
        const previous = current.multiplicationFactStats[question.key] ?? { correct: 0, assisted: 0, wrong: 0 }
        return { ...current, multiplicationFactStats: { ...current.multiplicationFactStats, [question.key]: { ...previous, wrong: previous.wrong + 1 } } }
      })
      return
    }
    setAnswer(String(value))
    playCorrect()
    const nextCorrect = correct + 1
    const nextAssisted = assisted + (support.stage > 0 ? 1 : 0)
    setProgress((current) => {
      const previous = current.multiplicationFactStats[question.key] ?? { correct: 0, assisted: 0, wrong: 0 }
      return {
        ...current,
        multiplicationFactStats: {
          ...current.multiplicationFactStats,
          [question.key]: { ...previous, correct: previous.correct + 1, assisted: previous.assisted + (support.stage > 0 ? 1 : 0) },
        },
      }
    })
    setCorrect(nextCorrect); setAssisted(nextAssisted)
    setShowingCorrect(true)
    setFeedback('¡Correcto! ¡Muy bien!')
    advanceTimer.current = window.setTimeout(() => {
      if (index === questions.length - 1) {
        const mode: CompletionMode = nextAssisted === 0 ? 'independent' : support.stage >= 3 ? 'guided' : 'hinted'
        complete(`multiplicacion-${table}`, 'math', mode, table === 'mixed' ? 'Tablas mezcladas' : `Tabla del ${table}`)
        if (typeof table === 'number') setProgress((current) => ({
          ...current,
          tablesExplored: current.tablesExplored.includes(table) ? current.tablesExplored : [...current.tablesExplored, table].sort((a, b) => a - b),
          multiplicationAttempts: {
            ...current.multiplicationAttempts,
            [table]: {
              correct: (current.multiplicationAttempts[table]?.correct ?? 0) + nextCorrect,
              assisted: (current.multiplicationAttempts[table]?.assisted ?? 0) + nextAssisted,
            },
          },
        }))
        setDone(true)
      } else {
        setIndex((current) => current + 1); setAnswer(''); setFeedback(''); setShowingCorrect(false); support.reset()
      }
    }, CORRECT_FEEDBACK_MS)
  }

  if (done) {
    const adaptation = suggestedDifficulty(correct, assisted)
    return <Completion title="¡Excelente esfuerzo!" text={adaptation === 'advance' ? 'Tus tablas están creciendo. La próxima mezcla tendrá nuevos desafíos.' : adaptation === 'support' ? 'Aprendiste nuevas estrategias. Volver a esta tabla hará que se sienta cada vez más fácil.' : 'Completaste cinco multiplicaciones con mucha atención.'} navigate={navigate} repeat={() => navigate({ id: 'multiply', table, sessionId: nextSessionId() })} />
  }
  return <section className="activity-shell">
    <div className="activity-top"><div><span className="eyebrow">{table === 'mixed' ? 'Mezcla de tablas' : `Tabla del ${table}`}</span><h1>Resuelve a tu manera</h1></div><span className="progress-count">{index + 1} de 5</span></div>
    <div className="progress-track"><span style={{ width: `${((index + 1) / 5) * 100}%` }} /></div>
    <div className={`question-card math-question ${showingCorrect ? 'is-correct' : ''}`}>
      <span className="format-badge">{formatName(question)}</span><p>{question.prompt}</p><MultiplicationVisual question={question} solved={showingCorrect} />
      <label htmlFor="math-answer">Tu respuesta</label><div className="answer-row"><input id="math-answer" inputMode="numeric" pattern="[0-9]*" value={answer} disabled={showingCorrect} onChange={(event) => { setAnswer(event.target.value.slice(0, 3)); support.interact() }} onKeyDown={(event) => event.key === 'Enter' && submit()} autoFocus /><button className="primary-button" disabled={showingCorrect} onClick={() => submit()}>Comprobar</button></div>
      <div className="quick-choices" aria-label="Opciones de respuesta"><span>O elige una opción:</span><div>{question.choices.map((choice) => <button key={choice} className={showingCorrect && choice === question.expectedAnswer ? 'correct-choice' : ''} disabled={showingCorrect} onClick={() => submit(choice)}>{choice}</button>)}</div></div>
      {showingCorrect ? <CorrectAnswerFeedback message={feedback} detail={`${question.a} × ${question.b} = ${question.answer} ✓`} /> : feedback && <p className="feedback" role="status">{feedback}</p>}
    </div>
    <SupportPanel message={support.message} onHint={support.requestHint} stage={support.stage} />
  </section>
}

function formatName(question: MultiplicationQuestion) {
  const names: Record<MultiplicationQuestion['format'], string> = {
    equation: 'Multiplicación', choice: 'Elige', 'missing-factor': 'Número escondido', match: 'Relaciona', array: 'Arreglo visual', puzzle: 'Acertijo', story: 'Historia', money: 'Dinero', pattern: 'Patrón', commutative: 'Cambia el orden', 'related-division': 'Familia de operaciones',
  }
  return names[question.format]
}

function MultiplicationVisual({ question, solved }: { question: MultiplicationQuestion; solved: boolean }) {
  const answerText = solved ? question.expectedAnswer : '?'
  const check = solved && <span className="equation-check" aria-label="Respuesta correcta">✓</span>
  const equation = question.format === 'missing-factor'
    ? <><span>{question.a}</span><b>×</b><span className={`answer-box ${solved ? 'correct-answer' : ''}`}>{answerText}</span><b>=</b><span>{question.answer}</span>{check}</>
    : question.format === 'related-division'
      ? <><span>{question.answer}</span><b>÷</b><span>{question.a}</span><b>=</b><span className={`answer-box ${solved ? 'correct-answer' : ''}`}>{answerText}</span>{check}</>
      : <><span>{question.format === 'commutative' ? question.b : question.a}</span><b>×</b><span>{question.format === 'commutative' ? question.a : question.b}</span><b>=</b><span className={`answer-box ${solved ? 'correct-answer' : ''}`}>{solved ? question.answer : '?'}</span>{check}</>
  return <>
    <div className={`equation ${solved ? 'correct-equation' : ''}`} data-answer={question.expectedAnswer} data-key={question.key} data-format={question.format}>{equation}</div>
    {(question.format === 'array' || question.format === 'equation' || question.format === 'choice' || question.format === 'match') && <div className="groups-preview" aria-label={`${question.a} grupos de ${question.b}`}>{Array.from({ length: Math.min(question.a, 10) }, (_, group) => <span key={group}>{Array.from({ length: Math.min(question.b, 10) }, (_, dot) => <i key={dot} />)}</span>)}</div>}
    {question.format === 'pattern' && <div className="number-pattern" aria-label="Patrón de múltiplos">{Array.from({ length: question.a }, (_, index) => <span key={index}>{index === question.a - 1 && !solved ? '?' : (index + 1) * question.b}</span>)}</div>}
    {question.format === 'money' && <div className="object-groups" aria-label={`${question.a} grupos de monedas`}>{Array.from({ length: question.a }, (_, index) => <span key={index}>🪙 ${question.b}</span>)}</div>}
    {question.format === 'story' && <div className="object-groups" aria-label={`${question.a} cajas`}>{Array.from({ length: question.a }, (_, index) => <span key={index}>📦 × {question.b}</span>)}</div>}
  </>
}

const extraQuestionBank = [
  { title: 'Sumar en una situación', prompt: 'En una biblioteca había 126 libros y llegaron 34. ¿Cuántos hay ahora?', options: ['150', '160', '170'], answer: '160', hint: 'Suma primero las decenas: 126 + 30, y luego 4.', detail: 'Adición · MA03 OA 06' },
  { title: 'Encontrar la diferencia', prompt: 'Tenías 85 fichas y usaste 27. ¿Cuántas quedan?', options: ['58', '62', '68'], answer: '58', hint: 'Puedes quitar 20 y después quitar 7.', detail: 'Sustracción · MA03 OA 06' },
  { title: 'Repartir en partes iguales', prompt: 'Hay 12 frutillas para 3 platos. ¿Cuántas van en cada plato?', options: ['3', '4', '6'], answer: '4', hint: 'Busca el número que cumple 3 × ? = 12.', detail: 'División · MA03 OA 09' },
  { title: 'Descubrir el patrón', prompt: '5, 10, 15, 20… ¿qué número sigue?', options: ['21', '25', '30'], answer: '25', hint: 'La secuencia avanza de 5 en 5.', detail: 'Patrones · MA03 OA 12' },
  { title: 'Patrón que disminuye', prompt: '40, 36, 32, 28… ¿qué número sigue?', options: ['24', '25', '26'], answer: '24', hint: 'Cada vez quitamos 4.', detail: 'Patrones · MA03 OA 12' },
  { title: 'Una parte de un todo', prompt: 'Una pizza está dividida en 4 partes iguales. Tomas una. ¿Qué fracción es?', options: ['1/2', '1/3', '1/4'], answer: '1/4', hint: 'Una de cuatro partes iguales se escribe 1/4.', detail: 'Fracciones · MA03 OA 11' },
  { title: 'Comparar fracciones', prompt: 'Dos pizzas iguales: ¿qué porción es mayor?', options: ['1/2', '1/4', 'Son iguales'], answer: '1/2', hint: 'Si dividimos en menos partes iguales, cada parte es más grande.', detail: 'Fracciones · MA03 OA 11' },
  { title: 'Leer un gráfico', prompt: 'En un gráfico hay 6 votos por perros y 4 por gatos. ¿Cuál tiene más votos?', options: ['Gatos', 'Perros', 'Tienen igual'], answer: 'Perros', hint: 'Compara las alturas: 6 es mayor que 4.', detail: 'Gráficos · MA03 OA 25' },
  { title: 'Leer un pictograma', prompt: 'Cada ★ representa 2 libros. Si aparecen 4 estrellas, ¿cuántos libros son?', options: ['6', '8', '10'], answer: '8', hint: 'Hay 4 grupos de 2.', detail: 'Pictogramas · MA03 OA 24' },
  { title: 'Mirar las formas', prompt: '¿Qué figura tiene 3 lados y 3 vértices?', options: ['Círculo', 'Triángulo', 'Cuadrado'], answer: 'Triángulo', hint: '“Tri” nos recuerda el número tres.', detail: 'Geometría · MA03 OA 15' },
  { title: 'Calcular perímetro', prompt: 'Un rectángulo mide 5 cm de largo y 3 cm de ancho. ¿Cuál es su perímetro?', options: ['8 cm', '15 cm', '16 cm'], answer: '16 cm', hint: 'Suma sus cuatro lados: 5 + 3 + 5 + 3.', detail: 'Perímetro · MA03 OA 21' },
  { title: 'Medir longitud', prompt: '¿Qué unidad usarías para medir el largo de un lápiz?', options: ['Centímetros', 'Litros', 'Horas'], answer: 'Centímetros', hint: 'Busca una unidad de longitud pequeña.', detail: 'Medición · MA03 OA 22' },
  { title: 'Leer la hora', prompt: 'Una actividad comienza a las 15:00 y dura una hora. ¿Cuándo termina?', options: ['15:30', '16:00', '17:00'], answer: '16:00', hint: 'Avanza una hora desde las 15:00.', detail: 'Tiempo · MA03 OA 20' },
  { title: 'Usar dinero', prompt: 'Tienes $500 y compras una fruta de $320. ¿Cuánto recibes de vuelto?', options: ['$120', '$180', '$220'], answer: '$180', hint: 'Calcula 500 − 320.', detail: 'Dinero · MA03 OA 06' },
  { title: 'Problema cotidiano', prompt: 'Hay 4 mesas con 3 sillas y agregamos 2 sillas. ¿Cuántas hay?', options: ['12', '14', '18'], answer: '14', hint: 'Primero 4 × 3 y después suma 2.', detail: 'Resolución de problemas · MA03 OA 10' },
]

export function MathExtra({ navigate }: { navigate: (screen: Screen) => void }) {
  const { complete } = useProgress()
  const { playCorrect } = useAudio()
  const [extraQuestions] = useState(() => [...extraQuestionBank].sort(() => Math.random() - 0.5).slice(0, 5))
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('')
  const [usedHint, setUsedHint] = useState(false)
  const [correctChoice, setCorrectChoice] = useState('')
  const [done, setDone] = useState(false)
  const advanceTimer = useRef<number | undefined>(undefined)
  const question = extraQuestions[index]
  useEffect(() => () => window.clearTimeout(advanceTimer.current), [])
  const choose = (option: string) => {
    if (correctChoice) return
    if (option !== question.answer) { setMessage('¡Buena idea! Miremos una pista y probemos otra vez.'); setUsedHint(true); return }
    playCorrect()
    setCorrectChoice(option)
    setMessage('¡Correcto! ¡Muy bien!')
    advanceTimer.current = window.setTimeout(() => {
      if (index === extraQuestions.length - 1) { complete('matematicas-variadas', 'math', usedHint ? 'hinted' : 'independent', 'Cinco temas de 3° básico'); setDone(true) }
      else { setIndex((n) => n + 1); setMessage(''); setCorrectChoice('') }
    }, CORRECT_FEEDBACK_MS)
  }
  if (done) return <Completion title="¡Exploraste cinco ideas!" text="Dividiste, descubriste patrones y observaste fracciones, datos y figuras." navigate={navigate} repeat={() => navigate({ id: 'math-extra' })} />
  return <section className="activity-shell"><div className="activity-top"><div><span className="eyebrow">{question.detail}</span><h1>{question.title}</h1></div><span className="progress-count">{index + 1} de 5</span></div><div className="progress-track"><span style={{ width: `${((index + 1) / 5) * 100}%` }} /></div><div className={`question-card ${correctChoice ? 'is-correct' : ''}`}><h2>{question.prompt}</h2><div className="choice-grid">{question.options.map((option) => <button key={option} className={correctChoice === option ? 'correct-choice' : ''} disabled={Boolean(correctChoice)} onClick={() => choose(option)}>{option}{correctChoice === option ? ' ✓' : ''}</button>)}</div>{correctChoice ? <CorrectAnswerFeedback message={message} /> : message && <p className="feedback" role="status">{message}</p>}</div><div className="support-wrap">{usedHint && <div className="support-message"><p>{question.hint}</p></div>}<button className="hint-button" disabled={Boolean(correctChoice)} onClick={() => setUsedHint(true)}><Icon name="spark" /> Quiero una pista</button></div></section>
}

function Completion({ title, text, navigate, repeat }: { title: string; text: string; navigate: (screen: Screen) => void; repeat: () => void }) {
  return <section className="completion-card"><div className="celebration-star"><Icon name="star" /></div><span className="eyebrow">Aventura completada</span><h1>{title}</h1><p>{text}</p><div className="earned"><Icon name="star" /> Ganaste 1 estrella</div><div className="completion-actions"><button className="primary-button" onClick={() => navigate({ id: 'home' })}>Volver al inicio</button><button className="secondary-button" onClick={repeat}>Repetir</button></div></section>
}
