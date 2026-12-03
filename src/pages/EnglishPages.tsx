import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icons'
import { CorrectAnswerFeedback, SUCCESS_FEEDBACK_MS } from '../components/CorrectAnswerFeedback'
import { useProgress } from '../context/ProgressContext'
import { cellsBetween, generateWordSearch } from '../lib/wordSearch'
import type { Screen } from '../types'
import { useAudio } from '../audio/AudioProvider'

export function EnglishHub({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress } = useProgress()
  const englishCount = progress.records.filter((record) => record.module === 'english').length
  return <>
    <section className="page-heading english-heading"><div className="heading-icon"><Icon name="english" /></div><div><span className="eyebrow">Inglés</span><h1>Little words, big adventures</h1><p>Busca palabras y lee historias breves. Las instrucciones siempre están en español.</p></div></section>
    <section className="activity-pair">
      <button className="large-activity-card wordsearch-card" onClick={() => navigate({ id: 'word-search' })}><div className="activity-card-art mini-grid" aria-hidden="true">{['C','A','T','R','B','L','U','E','D','O','G','S'].map((l,i)=><i key={i}>{l}</i>)}</div><div><span className="tag">4–6 palabras · 3 min</span><h2>Sopa de letras</h2><p>Encuentra palabras en inglés sobre animales, colores, escuela y comida.</p><span className="module-cta">Comenzar a buscar</span></div></button>
      <button className="large-activity-card reading-card" onClick={() => navigate({ id: 'reading' })}><div className="activity-card-art story-art" aria-hidden="true"><span>Once upon a sunny day…</span><i>☀</i></div><div><span className="tag">Historia corta · 4 min</span><h2>Comprensión lectora</h2><p>Lee una historia sencilla y responde preguntas amables.</p><span className="module-cta">Leer una historia</span></div></button>
    </section>
    <section className="calm-summary"><Icon name="spark" /><div><h2>Tu English journey</h2><p>Ya completaste {englishCount} {englishCount === 1 ? 'actividad' : 'actividades'} de inglés. Cada palabra nueva cuenta.</p></div></section>
  </>
}

export function WordSearchActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress, complete } = useProgress()
  const { playCorrect } = useAudio()
  const themeIndex = progress.records.filter((record) => record.id.startsWith('word-search')).length % 4
  const puzzle = useMemo(() => generateWordSearch(themeIndex), [themeIndex])
  const [start, setStart] = useState<[number, number] | null>(null)
  const [preview, setPreview] = useState<string[]>([])
  const [found, setFound] = useState<string[]>([])
  const [message, setMessage] = useState('Toca la primera y la última letra de una palabra.')
  const [celebratedWord, setCelebratedWord] = useState('')
  const [locked, setLocked] = useState(false)
  const [hintStage, setHintStage] = useState(0)
  const [done, setDone] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)
  const foundCells = puzzle.placements.filter((item) => found.includes(item.word)).flatMap((item) => item.cells)
  const hintWord = puzzle.placements.find((item) => !found.includes(item.word))
  const hintCells = hintStage === 1 ? hintWord?.cells.slice(0, 1) ?? [] : hintStage === 2 ? hintWord?.cells.slice(0, 2) ?? [] : hintStage >= 3 ? hintWord?.cells ?? [] : []

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])

  const select = (row: number, col: number) => {
    if (locked) return
    if (!start) { setStart([row, col]); setPreview([`${row}-${col}`]); setMessage('Ahora toca la última letra de la palabra.'); return }
    const cells = cellsBetween(start, [row, col])
    const placement = puzzle.placements.find((item) => sameCells(item.cells, cells) || sameCells([...item.cells].reverse(), cells))
    setStart(null); setPreview([])
    if (!placement) { setMessage('¡Buena búsqueda! Esa línea no forma una palabra de la lista. Probemos otra.'); return }
    if (found.includes(placement.word)) { setMessage(`${placement.word} ya está encontrada. ¡Busca otra!`); return }
    const next = [...found, placement.word]
    playCorrect()
    setFound(next); setHintStage(0); setCelebratedWord(placement.word); setLocked(true)
    feedbackTimer.current = window.setTimeout(() => {
      if (next.length === puzzle.placements.length) {
        complete(`word-search-${puzzle.theme.toLowerCase()}`, 'english', hintStage ? 'hinted' : 'independent', puzzle.theme)
        setDone(true)
      } else {
        setCelebratedWord(''); setLocked(false); setMessage('¡Muy bien! Busca otra palabra de la lista.')
      }
    }, SUCCESS_FEEDBACK_MS)
  }
  const hint = () => {
    setHintStage((stage) => Math.min(stage + 1, 3))
    setMessage(hintStage === 0 ? '¡Buena búsqueda! Mira la letra iluminada.' : hintStage === 1 ? 'Encontré el comienzo. Sigue el camino iluminado.' : `La palabra ${hintWord?.word ?? ''} está marcada. Toca sus extremos.`)
  }
  if (done) return <EnglishCompletion title="¡Búsqueda completada!" text={`Encontraste las ${puzzle.placements.length} palabras de ${puzzle.theme}.`} navigate={navigate} />
  return <section className="activity-shell word-search-shell">
    <div className="activity-top"><div><span className="eyebrow">Sopa de letras · {puzzle.theme}</span><h1>Encuentra las palabras</h1></div><span className="progress-count">{found.length}/{puzzle.placements.length}</span></div>
    <div className="word-list" lang="en" aria-label="Palabras por encontrar">{puzzle.placements.map(({ word }) => <span key={word} className={found.includes(word) ? 'found' : ''}>{found.includes(word) && '✓ '}{word}</span>)}</div>
    <div className="word-grid" lang="en" role="grid" aria-label={`Sopa de letras: ${puzzle.theme}`} onPointerLeave={() => start && setPreview([`${start[0]}-${start[1]}`])}>
      {puzzle.grid.map((row, r) => row.map((letter, c) => { const key = `${r}-${c}`; return <button key={key} role="gridcell" disabled={locked} aria-label={`${letter}, fila ${r + 1}, columna ${c + 1}`} className={`${foundCells.includes(key) ? 'found' : ''} ${preview.includes(key) ? 'selected' : ''} ${hintCells.includes(key) ? 'hinted' : ''}`} onClick={() => select(r, c)} onPointerEnter={() => start && setPreview(cellsBetween(start, [r, c]))}>{letter}</button> }))}
    </div>
    {celebratedWord ? <CorrectAnswerFeedback message={`¡Excelente! Encontraste ${celebratedWord}.`} detail="La palabra quedó marcada en verde." /> : <p className="feedback centered" role="status">{message}</p>}
    <button className="hint-button centered-button" disabled={locked} onClick={hint}><Icon name="spark" /> {hintStage ? 'Otra pista' : 'Quiero una pista'}</button>
  </section>
}

function sameCells(a: string[], b: string[]) { return a.length === b.length && a.every((item, index) => item === b[index]) }

const stories = [
  {
    title: 'Mia and the Little Bird',
    sentences: ['Mia sees a little blue bird in the garden.', 'The bird is next to a yellow flower.', 'Mia gives the bird some water.', 'The bird sings a happy song.'],
    questions: [
      { question: 'What color is the bird?', options: ['Blue', 'Yellow', 'Green'], answer: 'Blue', sentence: 0 },
      { question: 'Where is the bird?', options: ['In the school', 'In the garden', 'In the house'], answer: 'In the garden', sentence: 0 },
      { question: 'What does Mia give the bird?', options: ['Food', 'A flower', 'Water'], answer: 'Water', sentence: 2 },
    ],
  },
  {
    title: 'Ben Makes Breakfast',
    sentences: ['Ben is in the kitchen with his dad.', 'They make toast and cut a red apple.', 'Ben puts milk on the table.', 'The family eats breakfast together.'],
    questions: [
      { question: 'Where is Ben?', options: ['In the kitchen', 'In the garden', 'At school'], answer: 'In the kitchen', sentence: 0 },
      { question: 'What color is the apple?', options: ['Green', 'Blue', 'Red'], answer: 'Red', sentence: 1 },
      { question: 'What does Ben put on the table?', options: ['Milk', 'Toast', 'A book'], answer: 'Milk', sentence: 2 },
    ],
  },
  {
    title: 'A Day at School',
    sentences: ['Lina has a new book in her school bag.', 'She reads the book with her friend Tom.', 'The story is about a funny frog.', 'Lina and Tom draw the frog after lunch.'],
    questions: [
      { question: 'What is in Lina’s school bag?', options: ['A new book', 'A frog', 'An apple'], answer: 'A new book', sentence: 0 },
      { question: 'Who reads with Lina?', options: ['Her dad', 'Tom', 'Mia'], answer: 'Tom', sentence: 1 },
      { question: 'What animal is in the story?', options: ['A bird', 'A dog', 'A frog'], answer: 'A frog', sentence: 2 },
    ],
  },
]

export function ReadingActivity({ navigate }: { navigate: (screen: Screen) => void }) {
  const { progress, complete } = useProgress()
  const { playCorrect } = useAudio()
  const storyIndex = progress.records.filter((record) => record.id.startsWith('reading')).length % stories.length
  const story = stories[storyIndex]
  const [index, setIndex] = useState(0)
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const [message, setMessage] = useState('Puedes volver al texto todas las veces que quieras.')
  const [hinted, setHinted] = useState(false)
  const [correctChoice, setCorrectChoice] = useState('')
  const [done, setDone] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)
  const question = story.questions[index]
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])
  const choose = (option: string) => {
    if (correctChoice) return
    if (option !== question.answer) { setHighlighted(question.sentence); setHinted(true); setMessage('Todavía no es la respuesta. Leamos otra vez la oración iluminada y probemos de nuevo.'); return }
    playCorrect()
    setCorrectChoice(option)
    feedbackTimer.current = window.setTimeout(() => {
      if (index === story.questions.length - 1) { complete(`reading-${storyIndex}`, 'english', hinted ? 'hinted' : 'independent', story.title); setDone(true) }
      else { setIndex((value) => value + 1); setHighlighted(null); setCorrectChoice(''); setMessage('Puedes volver al texto todas las veces que quieras.') }
    }, SUCCESS_FEEDBACK_MS)
  }
  if (done) return <EnglishCompletion title="¡Excelente comprensión!" text={`Comprendiste “${story.title}” y aprendiste con calma.`} navigate={navigate} />
  return <section className="activity-shell reading-shell">
    <div className="activity-top"><div><span className="eyebrow">Comprensión lectora</span><h1>{story.title}</h1></div><span className="progress-count">{index + 1} de {story.questions.length}</span></div>
    <article className="story-paper" lang="en">{story.sentences.map((sentence, sentenceIndex) => <p key={sentence} className={highlighted === sentenceIndex ? 'highlighted' : ''}>{sentence}</p>)}</article>
    <div className={`question-card ${correctChoice ? 'is-correct' : ''}`}><span className="eyebrow">Pregunta {index + 1}</span><h2 lang="en">{question.question}</h2><div className="choice-grid" lang="en">{question.options.map((option) => <button key={option} className={correctChoice === option ? 'correct-choice' : ''} disabled={Boolean(correctChoice)} onClick={() => choose(option)}>{option}{correctChoice === option ? ' ✓' : ''}</button>)}</div>{correctChoice ? <CorrectAnswerFeedback message="¡Correcto! ¡Muy bien!" detail="Encontraste la respuesta en el texto." /> : <p className="feedback" role="status">{message}</p>}</div>
    <button className="hint-button centered-button" disabled={Boolean(correctChoice)} onClick={() => { setHighlighted(question.sentence); setHinted(true); setMessage('La oración iluminada contiene la respuesta.') }}><Icon name="spark" /> Quiero una pista</button>
  </section>
}

function EnglishCompletion({ title, text, navigate }: { title: string; text: string; navigate: (screen: Screen) => void }) {
  return <section className="completion-card"><div className="celebration-star"><Icon name="star" /></div><span className="eyebrow">Actividad completada</span><h1>{title}</h1><p>{text}</p><div className="earned"><Icon name="star" /> Ganaste 1 estrella</div><div className="completion-actions"><button className="primary-button" onClick={() => navigate({ id: 'english' })}>Otra actividad</button><button className="secondary-button" onClick={() => navigate({ id: 'home' })}>Ir al inicio</button></div></section>
}
