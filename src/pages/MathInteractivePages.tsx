/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import { useAudio } from '../audio/AudioProvider'
import { CorrectAnswerFeedback } from '../components/CorrectAnswerFeedback'
import { Icon } from '../components/Icons'
import { useProgress } from '../context/ProgressContext'
import { useLearningSupport } from '../hooks/useLearningSupport'
import type { Screen } from '../types'

export type MathLabKind = 'match' | 'array' | 'groups' | 'pattern' | 'division' | 'fraction' | 'perimeter' | 'chart' | 'money'
export const mathInteractiveLabs: { id: string; kind: MathLabKind; title: string; summary: string; multiplication: boolean; icon: string }[] = [
  { id: 'match-products', kind: 'match', title: 'Parejas de productos', summary: 'Une cada multiplicación con su resultado.', multiplication: true, icon: '🔗' },
  { id: 'array-builder', kind: 'array', title: 'Constructor de arreglos', summary: 'Crea filas y columnas para ver la multiplicación.', multiplication: true, icon: '▦' },
  { id: 'group-builder', kind: 'groups', title: 'Fábrica de grupos', summary: 'Reparte objetos en grupos iguales.', multiplication: true, icon: '🟣' },
  { id: 'pattern-builder', kind: 'pattern', title: 'Saltos multiplicativos', summary: 'Completa un patrón moviendo números.', multiplication: true, icon: '🪜' },
  { id: 'division-groups', kind: 'division', title: 'Reparto en grupos', summary: 'Divide objetos construyendo grupos iguales.', multiplication: true, icon: '🍎' },
  { id: 'match-families', kind: 'match', title: 'Familias relacionadas', summary: 'Relaciona multiplicaciones equivalentes.', multiplication: true, icon: '↔️' },
  { id: 'fraction-painter', kind: 'fraction', title: 'Pinta una fracción', summary: 'Toca partes iguales de una figura.', multiplication: false, icon: '◔' },
  { id: 'perimeter-builder', kind: 'perimeter', title: 'Camino del perímetro', summary: 'Ajusta los lados y recorre el borde.', multiplication: false, icon: '📐' },
  { id: 'chart-builder', kind: 'chart', title: 'Construye un gráfico', summary: 'Levanta barras para representar datos.', multiplication: false, icon: '📊' },
  { id: 'money-builder', kind: 'money', title: 'Monedas exactas', summary: 'Combina monedas para alcanzar un precio.', multiplication: false, icon: '🪙' },
]

export function mathLabIsCorrect(kind: MathLabKind, value: number | string) {
  const targets: Partial<Record<MathLabKind, number | string>> = { array: 24, groups: 20, pattern: '5,10,15,20,25', division: 4, fraction: 3, perimeter: 18, chart: '4,2,5', money: 350 }
  return targets[kind] === value
}

export function MathInteractiveHub({ labId, navigate }: { labId: string; navigate: (screen: Screen) => void }) {
  const lab = mathInteractiveLabs.find((item) => item.id === labId)
  if (!lab) return <section className="completion-card"><h1>No encontramos este desafío</h1><button className="primary-button" onClick={() => navigate({ id: 'math' })}>Volver</button></section>
  switch (lab.kind) {
    case 'match': return <MatchLab family={lab.id === 'match-families'} lab={lab} navigate={navigate} />
    case 'array': return <ArrayLab lab={lab} navigate={navigate} />
    case 'groups': return <GroupsLab lab={lab} navigate={navigate} />
    case 'pattern': return <PatternLab lab={lab} navigate={navigate} />
    case 'division': return <DivisionLab lab={lab} navigate={navigate} />
    case 'fraction': return <FractionLab lab={lab} navigate={navigate} />
    case 'perimeter': return <PerimeterLab lab={lab} navigate={navigate} />
    case 'chart': return <ChartLab lab={lab} navigate={navigate} />
    case 'money': return <MoneyLab lab={lab} navigate={navigate} />
  }
}

type Lab = (typeof mathInteractiveLabs)[number]
type Props = { lab: Lab; navigate: (screen: Screen) => void }

function useMathLab(lab: Lab, hints: string[]) {
  const { complete } = useProgress()
  const { playCorrect } = useAudio()
  const [done, setDone] = useState(false)
  const [success, setSuccess] = useState(false)
  const support = useLearningSupport(hints)
  const win = () => { if (!success) playCorrect(); setSuccess(true) }
  const finish = (detail: string) => { complete(`math-lab-${lab.id}`, 'math', support.stage ? 'hinted' : 'independent', detail); setDone(true) }
  return { done, setDone, success, setSuccess, support, win, finish }
}

function LabFrame({ lab, state, children, navigate, detail }: { lab: Lab; state: ReturnType<typeof useMathLab>; children: React.ReactNode; navigate: Props['navigate']; detail: string }) {
  if (state.done) return <section className="completion-card"><div className="celebration-star"><Icon name="star" /></div><h1>¡Construiste la respuesta!</h1><p>Podías tocar, cambiar y volver a probar con calma.</p><div className="earned"><Icon name="star" /> Ganaste 1 estrella</div><div className="completion-actions"><button className="primary-button" onClick={() => navigate({ id: 'math' })}>Otra aventura</button><button className="secondary-button" onClick={() => { state.setDone(false); state.setSuccess(false) }}>Repetir</button></div></section>
  return <section className="activity-shell math-manipulative"><div className="activity-top"><div><span className="eyebrow">Matemáticas manipulables · 2–4 minutos</span><h1>{lab.title}</h1><p>{lab.summary}</p></div><span className="lab-mechanic">{lab.icon}</span></div>{children}{state.success && <CorrectAnswerFeedback message="¡Correcto! ¡Muy bien!" detail={detail} />}<div className="completion-actions"><button className="hint-button" onClick={state.support.requestHint}><Icon name="spark" /> Quiero una pista</button><button className="primary-button" disabled={!state.success} onClick={() => state.finish(detail)}>Completar</button></div>{state.support.message && !state.success && <div className="support-message"><p>{state.support.message}</p></div>}</section>
}

function MatchLab({ lab, navigate, family }: Props & { family: boolean }) {
  const pairs = family ? [['3 × 4', '4 × 3'], ['2 × 8', '4 × 4'], ['5 × 6', '3 × 10']] : [['3 × 4', '12'], ['5 × 3', '15'], ['4 × 6', '24']]
  const state = useMathLab(lab, ['Elige una tarjeta de cada columna.', 'Calcula con grupos o cambia el orden.', 'Las parejas correctas son 12, 15 y 24.'])
  const [left, setLeft] = useState('')
  const [matched, setMatched] = useState<string[]>([])
  const right = [...pairs.map((pair) => pair[1])].reverse()
  const chooseRight = (item: string) => {
    if (!left) return
    const pair = pairs.find(([a]) => a === left)
    if (pair?.[1] === item) { const next = [...matched, left]; setMatched(next); setLeft(''); if (next.length === pairs.length) state.win() }
    else { state.support.requestHint(); setLeft('') }
  }
  return <LabFrame lab={lab} state={state} navigate={navigate} detail="Completaste tres parejas ✓"><div className="matching-board"><div>{pairs.map(([item]) => <button key={item} disabled={matched.includes(item)} className={left === item ? 'active' : matched.includes(item) ? 'matched' : ''} onClick={() => setLeft(item)}>{matched.includes(item) ? '✓ ' : ''}{item}</button>)}</div><span>↔</span><div>{right.map((item) => <button key={item} disabled={pairs.some(([a, b]) => b === item && matched.includes(a))} onClick={() => chooseRight(item)}>{item}</button>)}</div></div></LabFrame>
}

function ArrayLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Construye 4 filas.', 'Pon 6 puntos en cada fila.', '4 filas de 6 forman 24.'])
  const [rows, setRows] = useState(2); const [columns, setColumns] = useState(3)
  const check = () => rows * columns === 24 ? state.win() : state.support.requestHint()
  return <LabFrame lab={lab} state={state} navigate={navigate} detail={`${rows} × ${columns} = 24 ✓`}><div className="array-builder"><div className="array-controls"><Stepper label="Filas" value={rows} set={setRows} /><Stepper label="Columnas" value={columns} set={setColumns} /></div><div className="interactive-array" style={{ gridTemplateColumns: `repeat(${columns},1fr)` }}>{Array.from({ length: rows * columns }, (_, i) => <i key={i} />)}</div></div><button className="secondary-button centered-button" disabled={state.success} onClick={check}>Comprobar arreglo</button></LabFrame>
}

function Stepper({ label, value, set, min = 1, max = 10 }: { label: string; value: number; set: (n: number) => void; min?: number; max?: number }) {
  return <div className="math-stepper"><strong>{label}</strong><button onClick={() => set(Math.max(min, value - 1))}>−</button><span>{value}</span><button onClick={() => set(Math.min(max, value + 1))}>+</button></div>
}

function GroupsLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Crea 4 canastos.', 'Pon 5 objetos en cada uno.', '4 grupos de 5 son 20.'])
  const [groups, setGroups] = useState(2); const [each, setEach] = useState(3)
  return <LabFrame lab={lab} state={state} navigate={navigate} detail={`${groups} grupos de ${each} = 20 ✓`}><div className="groups-builder"><div className="array-controls"><Stepper label="Grupos" value={groups} set={setGroups} /><Stepper label="En cada grupo" value={each} set={setEach} /></div><div>{Array.from({ length: groups }, (_, g) => <span key={g}>{Array.from({ length: each }, (_, i) => <i key={i}>●</i>)}</span>)}</div></div><button className="secondary-button centered-button" onClick={() => groups * each === 20 ? state.win() : state.support.requestHint()}>Probar grupos</button></LabFrame>
}

function PatternLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Los saltos aumentan de 5 en 5.', 'Después de 10 viene 15.', 'El patrón es 5, 10, 15, 20, 25.'])
  const [slots, setSlots] = useState([5, 10, 0, 0, 0])
  const bank = [15, 20, 25]
  const add = (value: number) => setSlots((old) => { const next = [...old]; const index = next.indexOf(0); if (index >= 0) next[index] = value; return next })
  return <LabFrame lab={lab} state={state} navigate={navigate} detail="5, 10, 15, 20, 25 ✓"><div className="pattern-builder"><div>{slots.map((value, index) => <button key={index} onClick={() => index > 1 && setSlots((old) => old.map((item, i) => i === index ? 0 : item))}>{value || '?'}</button>)}</div><div>{bank.map((value) => <button key={value} onClick={() => add(value)}>{value}</button>)}</div></div><button className="secondary-button centered-button" onClick={() => slots.join(',') === '5,10,15,20,25' ? state.win() : state.support.requestHint()}>Probar patrón</button></LabFrame>
}

function DivisionLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Hay 12 manzanas.', 'Reparte en 3 canastos iguales.', 'Cada canasto recibe 4.'])
  const [baskets, setBaskets] = useState(2)
  const each = 12 / baskets
  return <LabFrame lab={lab} state={state} navigate={navigate} detail={`12 ÷ 3 = ${each} ✓`}><div className="division-builder"><Stepper label="Canastos" value={baskets} set={setBaskets} min={2} max={6} /><div>{Array.from({ length: baskets }, (_, basket) => <span key={basket}>{Number.isInteger(each) ? Array.from({ length: each }, (_, i) => <i key={i}>🍎</i>) : 'No queda igual'}</span>)}</div></div><button className="secondary-button centered-button" onClick={() => baskets === 3 ? state.win() : state.support.requestHint()}>Comprobar reparto</button></LabFrame>
}

function FractionLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['La figura tiene 8 partes iguales.', 'Toca exactamente 3 partes.', 'Has pintado 3/8.'])
  const [selected, setSelected] = useState<number[]>([])
  return <LabFrame lab={lab} state={state} navigate={navigate} detail="3 de 8 partes = 3/8 ✓"><h2>Pinta 3/8 de la figura</h2><div className="fraction-painter">{Array.from({ length: 8 }, (_, i) => <button aria-label={`Parte ${i + 1}`} className={selected.includes(i) ? 'painted' : ''} key={i} onClick={() => setSelected((old) => old.includes(i) ? old.filter((n) => n !== i) : [...old, i])} />)}</div><button className="secondary-button centered-button" onClick={() => selected.length === 3 ? state.win() : state.support.requestHint()}>Comprobar fracción</button></LabFrame>
}

function PerimeterLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Ajusta el largo a 6.', 'Ajusta el ancho a 3.', 'Suma 6 + 3 + 6 + 3 = 18.'])
  const [width, setWidth] = useState(4); const [height, setHeight] = useState(2)
  return <LabFrame lab={lab} state={state} navigate={navigate} detail={`${width} + ${height} + ${width} + ${height} = 18 cm ✓`}><div className="perimeter-builder"><div className="array-controls"><Stepper label="Largo" value={width} set={setWidth} /><Stepper label="Ancho" value={height} set={setHeight} /></div><div className="perimeter-shape" style={{ width: `${100 + width * 18}px`, height: `${70 + height * 14}px` }}><span>{width} cm</span><i>{height} cm</i></div></div><button className="secondary-button centered-button" onClick={() => 2 * (width + height) === 18 ? state.win() : state.support.requestHint()}>Recorrer el borde</button></LabFrame>
}

function ChartLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Los datos son: perros 4, gatos 2, aves 5.', 'Sube cada barra tocándola.', 'Las alturas correctas son 4, 2 y 5.'])
  const [values, setValues] = useState([1, 1, 1]); const labels = ['Perros', 'Gatos', 'Aves']
  return <LabFrame lab={lab} state={state} navigate={navigate} detail="Gráfico: 4 perros, 2 gatos y 5 aves ✓"><p className="data-prompt">Datos: Perros 4 · Gatos 2 · Aves 5</p><div className="chart-builder">{values.map((value, i) => <button key={labels[i]} onClick={() => setValues((old) => old.map((n, index) => index === i ? n % 5 + 1 : n))}><i style={{ height: `${value * 34}px` }} /><strong>{value}</strong><span>{labels[i]}</span></button>)}</div><button className="secondary-button centered-button" onClick={() => values.join(',') === '4,2,5' ? state.win() : state.support.requestHint()}>Leer gráfico</button></LabFrame>
}

function MoneyLab({ lab, navigate }: Props) {
  const state = useMathLab(lab, ['Necesitas reunir $350.', 'Puedes usar $100 tres veces.', '$100 + $100 + $100 + $50 = $350.'])
  const [coins, setCoins] = useState<number[]>([]); const total = coins.reduce((sum, coin) => sum + coin, 0)
  return <LabFrame lab={lab} state={state} navigate={navigate} detail={`$${coins.join(' + $')} = $350 ✓`}><h2>Compra un cuaderno de $350</h2><div className="money-builder"><div className="coin-bank">{[50, 100, 500].map((coin) => <button key={coin} onClick={() => setCoins((old) => [...old, coin].slice(-8))}>${coin}</button>)}</div><div className="money-wallet"><strong>Total: ${total}</strong>{coins.map((coin, index) => <button key={`${coin}-${index}`} onClick={() => setCoins((old) => old.filter((_, i) => i !== index))}>${coin} ×</button>)}</div></div><button className="secondary-button centered-button" onClick={() => total === 350 ? state.win() : state.support.requestHint()}>Pagar exacto</button></LabFrame>
}
