import { useEffect, useMemo, useState } from 'react'
import { useAudio } from '../audio/AudioProvider'
import { CorrectAnswerFeedback, SUCCESS_FEEDBACK_MS } from '../components/CorrectAnswerFeedback'
import { Icon } from '../components/Icons'
import { useProgress } from '../context/ProgressContext'
import { useLearningSupport } from '../hooks/useLearningSupport'
import {
  compareFractions,
  createFractionSession,
  formatFraction,
  type FractionExercise,
  type FractionShape,
  type SimpleFraction,
} from '../lib/fractions'
import type { Screen } from '../types'

interface FractionPracticeProps {
  lab: { id: string; title: string; summary: string; icon: string }
  navigate: (screen: Screen) => void
}

function exactFraction(left: SimpleFraction, right: SimpleFraction) {
  return left.numerator === right.numerator && left.denominator === right.denominator
}

export function FractionPractice({ lab, navigate }: FractionPracticeProps) {
  const { progress, setProgress, complete } = useProgress()
  const { playCorrect } = useAudio()
  const [session, setSession] = useState(() => createFractionSession(progress.recentFractionExercises))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [success, setSuccess] = useState(false)
  const [done, setDone] = useState(false)
  const [assisted, setAssisted] = useState(false)
  const exercise = session[questionIndex]
  const support = useLearningSupport(exercise?.hints ?? [])

  useEffect(() => {
    const keys = session.map((item) => item.key)
    setProgress((current) => ({
      ...current,
      recentFractionExercises: [...current.recentFractionExercises, ...keys].slice(-20),
    }))
  }, [session, setProgress])

  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => {
      if (questionIndex === session.length - 1) {
        complete(
          `math-lab-${lab.id}`,
          'math',
          assisted || support.stage > 0 ? 'hinted' : 'independent',
          'Completó una sesión variada de 5 fracciones (MA03 OA 11)',
        )
        setDone(true)
      } else {
        setQuestionIndex((current) => current + 1)
        setSuccess(false)
        support.reset()
      }
    }, SUCCESS_FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [assisted, complete, lab.id, questionIndex, session.length, success, support])

  const markCorrect = () => {
    if (success) return
    playCorrect()
    setSuccess(true)
  }

  const tryAgain = () => {
    setAssisted(true)
    support.requestHint()
  }

  const replay = () => {
    const recent = [...progress.recentFractionExercises, ...session.map((item) => item.key)]
    setSession(createFractionSession(recent))
    setQuestionIndex(0)
    setSuccess(false)
    setDone(false)
    setAssisted(false)
    support.reset()
  }

  if (done) return <section className="completion-card">
    <div className="celebration-star"><Icon name="star" /></div>
    <h1>¡Exploraste cinco fracciones!</h1>
    <p>Representaste, comparaste y completaste enteros con mucha atención.</p>
    <div className="earned"><Icon name="star" /> Ganaste 1 estrella por tu esfuerzo</div>
    <div className="completion-actions">
      <button className="primary-button" onClick={replay}>Practicar con nuevos desafíos</button>
      <button className="secondary-button" onClick={() => navigate({ id: 'math' })}>Otra aventura</button>
    </div>
  </section>

  return <section className="activity-shell math-manipulative fraction-practice" data-session-size={session.length}>
    <div className="activity-top">
      <div>
        <span className="eyebrow">Fracciones · MA03 OA 11 · 2–5 minutos</span>
        <h1>{exercise.title}</h1>
        <p>{exercise.prompt}</p>
      </div>
      <span className="lab-mechanic" aria-hidden="true">{lab.icon}</span>
    </div>
    <div className="fraction-progress" aria-label={`Desafío ${questionIndex + 1} de ${session.length}`}>
      <strong>{questionIndex + 1} de {session.length}</strong>
      <span>{session.map((_, index) => <i key={index} className={index <= questionIndex ? 'active' : ''} />)}</span>
    </div>
    <div className={success ? 'fraction-question is-correct' : 'fraction-question'} data-mechanic={exercise.mechanic} data-key={exercise.key} data-numerator={exercise.numerator} data-denominator={exercise.denominator}>
      <FractionInteraction key={exercise.key} exercise={exercise} disabled={success} onCorrect={markCorrect} onTryAgain={tryAgain} />
    </div>
    {success && <CorrectAnswerFeedback message="¡Correcto! ¡Muy bien!" detail={successDetail(exercise)} />}
    {!success && <div className="fraction-help">
      <button className="hint-button" onClick={() => { setAssisted(true); support.requestHint() }}><Icon name="spark" /> Quiero una pista</button>
      {support.message && <div className="support-message" role="status"><p>{support.message}</p></div>}
    </div>}
  </section>
}

function successDetail(exercise: FractionExercise) {
  if (exercise.mechanic === 'compare' && exercise.right) return `${formatFraction(exercise)} ${compareFractions(exercise, exercise.right)} ${formatFraction(exercise.right)} ✓`
  if (exercise.mechanic === 'complete') return `${exercise.numerator}/${exercise.denominator} y ${exercise.denominator - exercise.numerator}/${exercise.denominator} forman un entero ✓`
  if (exercise.mechanic === 'match') return 'Cada fracción quedó unida con su dibujo ✓'
  return `${formatFraction(exercise)} representa ${exercise.numerator} de ${exercise.denominator} partes iguales ✓`
}

interface InteractionProps {
  exercise: FractionExercise
  disabled: boolean
  onCorrect: () => void
  onTryAgain: () => void
}

export function FractionInteraction(props: InteractionProps) {
  switch (props.exercise.mechanic) {
    case 'select': return <SelectFraction {...props} />
    case 'fill': return <FillFraction {...props} />
    case 'match': return <MatchFractions {...props} />
    case 'complete': return <CompleteWhole {...props} />
    case 'compare': return <CompareVisuals {...props} />
    case 'context': return <EverydayFraction {...props} />
  }
}

function SelectFraction({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const choices = useMemo(() => shuffled(exercise.choices ?? []), [exercise.choices])
  const choose = (choice: SimpleFraction) => exactFraction(choice, exercise) ? onCorrect() : onTryAgain()
  return <div className="fraction-mechanic select-fraction">
    <FractionVisual fraction={exercise} shape={exercise.shape} label={`${exercise.numerator} de ${exercise.denominator} partes pintadas`} />
    <div className="fraction-choice-row">{choices.map((choice) => <button key={formatFraction(choice)} disabled={disabled} data-correct={exactFraction(choice, exercise) || undefined} onClick={() => choose(choice)}>{formatFraction(choice)}</button>)}</div>
  </div>
}

function FillFraction({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const [selected, setSelected] = useState<number[]>([])
  const check = () => selected.length === exercise.numerator ? onCorrect() : onTryAgain()
  return <div className="fraction-mechanic fill-fraction">
    <div className={`fraction-fill-shape ${exercise.shape}`} style={{ gridTemplateColumns: `repeat(${exercise.denominator}, 1fr)` }}>
      {Array.from({ length: exercise.denominator }, (_, index) => <button
        key={index}
        aria-label={`Parte ${index + 1}`}
        aria-pressed={selected.includes(index)}
        className={selected.includes(index) ? 'painted' : ''}
        disabled={disabled}
        onClick={() => setSelected((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index])}
      />)}
    </div>
    <p className="fraction-live-count">Pintaste <strong>{selected.length}</strong> de {exercise.denominator} partes.</p>
    <button className="secondary-button centered-button" disabled={disabled} onClick={check}>Comprobar lo que pinté</button>
  </div>
}

function MatchFractions({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const pairs = useMemo(() => exercise.pairs ?? [], [exercise.pairs])
  const visuals = useMemo(() => shuffled(pairs), [pairs])
  const [selected, setSelected] = useState<SimpleFraction | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const chooseVisual = (visual: SimpleFraction) => {
    if (!selected) return
    if (!exactFraction(selected, visual)) {
      setSelected(null)
      onTryAgain()
      return
    }
    const next = [...matched, formatFraction(selected)]
    setMatched(next)
    setSelected(null)
    if (next.length === pairs.length) onCorrect()
  }
  return <div className="fraction-matching-board">
    <div className="fraction-card-column" aria-label="Tarjetas de fracciones">{pairs.map((fraction) => {
      const name = formatFraction(fraction)
      return <button key={name} disabled={disabled || matched.includes(name)} className={selected && exactFraction(selected, fraction) ? 'active' : matched.includes(name) ? 'matched' : ''} onClick={() => setSelected(fraction)}>{matched.includes(name) ? '✓ ' : ''}{name}</button>
    })}</div>
    <span aria-hidden="true">↔</span>
    <div className="fraction-card-column visuals" aria-label="Dibujos de fracciones">{visuals.map((fraction) => {
      const name = formatFraction(fraction)
      return <button key={name} aria-label={`Dibujo ${name}`} disabled={disabled || matched.includes(name)} onClick={() => chooseVisual(fraction)}><FractionVisual compact fraction={fraction} shape={exercise.shape} /></button>
    })}</div>
  </div>
}

function CompleteWhole({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const missing = exercise.denominator - exercise.numerator
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)
  const [placed, setPlaced] = useState(0)
  const place = () => {
    if (selectedPiece === null || placed >= missing) return
    setPlaced((current) => current + 1)
    setSelectedPiece(null)
  }
  const pieceIds = Array.from({ length: missing + 1 }, (_, index) => index)
  return <div className="complete-whole">
    <div className="fraction-piece-bank" aria-label="Piezas disponibles">
      <p>Arrastra o toca una pieza:</p>
      <div>{pieceIds.map((id) => <button
        key={id}
        draggable={!disabled}
        aria-pressed={selectedPiece === id}
        className={selectedPiece === id ? 'active' : ''}
        disabled={disabled || id < placed}
        onDragStart={(event) => { event.dataTransfer.setData('text/plain', String(id)); setSelectedPiece(id) }}
        onClick={() => setSelectedPiece(id)}
      >Pieza</button>)}</div>
    </div>
    <div
      className="whole-slots"
      style={{ gridTemplateColumns: `repeat(${exercise.denominator}, 1fr)` }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); setSelectedPiece(Number(event.dataTransfer.getData('text/plain'))); if (placed < missing) setPlaced((current) => current + 1) }}
    >
      {Array.from({ length: exercise.denominator }, (_, index) => {
        const alreadyThere = index < exercise.numerator
        const newlyPlaced = index >= exercise.numerator && index < exercise.numerator + placed
        return <button key={index} disabled={disabled || alreadyThere || newlyPlaced} className={alreadyThere ? 'given' : newlyPlaced ? 'placed' : ''} aria-label={alreadyThere ? `Parte ${index + 1} ya colocada` : newlyPlaced ? `Parte ${index + 1} colocada` : `Colocar pieza en parte ${index + 1}`} onClick={place}>{alreadyThere || newlyPlaced ? '✓' : '+'}</button>
      })}
    </div>
    <p className="fraction-live-count">Hay {exercise.numerator + placed} de {exercise.denominator} partes.</p>
    <button className="secondary-button centered-button" disabled={disabled} onClick={() => placed === missing ? onCorrect() : onTryAgain()}>Comprobar el entero</button>
  </div>
}

function CompareVisuals({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const right = exercise.right ?? exercise
  const answer = compareFractions(exercise, right)
  return <div className="compare-fractions">
    <div><FractionVisual fraction={exercise} shape={exercise.shape} /><strong>{formatFraction(exercise)}</strong></div>
    <span className="comparison-space">?</span>
    <div><FractionVisual fraction={right} shape={exercise.shape} /><strong>{formatFraction(right)}</strong></div>
    <div className="comparison-buttons" aria-label="Elige la relación">{(['<', '=', '>'] as const).map((symbol) => <button key={symbol} disabled={disabled} data-correct={symbol === answer || undefined} aria-label={symbol === '<' ? 'Menor que' : symbol === '>' ? 'Mayor que' : 'Igual a'} onClick={() => symbol === answer ? onCorrect() : onTryAgain()}>{symbol}</button>)}</div>
  </div>
}

function EverydayFraction({ exercise, disabled, onCorrect, onTryAgain }: InteractionProps) {
  const choices = useMemo(() => shuffled(exercise.choices ?? []), [exercise.choices])
  return <div className="everyday-fraction">
    <div className="everyday-scene" aria-label={`${exercise.context?.name}, ${exercise.numerator} de ${exercise.denominator} partes`}>
      <span aria-hidden="true">{exercise.context?.emoji}</span>
      <FractionVisual fraction={exercise} shape={exercise.context?.name === 'pizza' ? 'circle' : 'rectangle'} />
      <p>{exercise.numerator} {exercise.numerator === 1 ? 'parte' : 'partes'} de un total de {exercise.denominator}</p>
    </div>
    <div className="fraction-choice-row">{choices.map((choice) => <button key={formatFraction(choice)} disabled={disabled} data-correct={exactFraction(choice, exercise) || undefined} onClick={() => exactFraction(choice, exercise) ? onCorrect() : onTryAgain()}>{formatFraction(choice)}</button>)}</div>
  </div>
}

export function FractionVisual({ fraction, shape, compact = false, label }: { fraction: SimpleFraction; shape: FractionShape; compact?: boolean; label?: string }) {
  if (shape === 'circle') {
    const degrees = fraction.numerator / fraction.denominator * 360
    const step = 360 / fraction.denominator
    return <div className={`fraction-visual circle ${compact ? 'compact' : ''}`} role="img" aria-label={label ?? `${fraction.numerator} de ${fraction.denominator} partes pintadas`} style={{ background: `repeating-conic-gradient(transparent 0deg ${step - 2}deg, #6550ac ${step - 2}deg ${step}deg), conic-gradient(#8065dc 0deg ${degrees}deg, #ffffff ${degrees}deg 360deg)` }}><span aria-hidden="true" /></div>
  }
  return <div className={`fraction-visual segments ${shape} ${compact ? 'compact' : ''}`} role="img" aria-label={label ?? `${fraction.numerator} de ${fraction.denominator} partes pintadas`} style={{ gridTemplateColumns: `repeat(${fraction.denominator}, 1fr)` }}>
    {Array.from({ length: fraction.denominator }, (_, index) => <i key={index} className={index < fraction.numerator ? 'painted' : ''} />)}
  </div>
}

function shuffled<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5)
}
