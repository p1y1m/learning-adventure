export type FractionMechanic = 'select' | 'fill' | 'match' | 'complete' | 'compare' | 'context'
export type FractionShape = 'circle' | 'bar' | 'rectangle' | 'chocolate'

export interface SimpleFraction {
  numerator: number
  denominator: number
}

export interface FractionExercise extends SimpleFraction {
  key: string
  mechanic: FractionMechanic
  shape: FractionShape
  title: string
  prompt: string
  hints: [string, string, string]
  choices?: SimpleFraction[]
  pairs?: SimpleFraction[]
  right?: SimpleFraction
  context?: FractionContext
}

export interface FractionContext {
  name: string
  article: 'un' | 'una'
  emoji: string
  action: string
}

export const curriculumFractions: SimpleFraction[] = [
  { numerator: 1, denominator: 2 },
  { numerator: 1, denominator: 3 },
  { numerator: 1, denominator: 4 },
  { numerator: 2, denominator: 3 },
  { numerator: 3, denominator: 4 },
]

export const fractionMechanics: FractionMechanic[] = ['select', 'fill', 'match', 'complete', 'compare', 'context']

const shapes: FractionShape[] = ['circle', 'bar', 'rectangle', 'chocolate']
const contexts: FractionContext[] = [
  { name: 'pizza', article: 'una', emoji: '🍕', action: 'se compartió' },
  { name: 'barra de chocolate', article: 'una', emoji: '🍫', action: 'se comió' },
  { name: 'sandía', article: 'una', emoji: '🍉', action: 'se sirvió' },
  { name: 'sándwich', article: 'un', emoji: '🥪', action: 'se compartió' },
]

const fractionName = ({ numerator, denominator }: SimpleFraction) => `${numerator}/${denominator}`

export function fractionValue(fraction: SimpleFraction) {
  return fraction.numerator / fraction.denominator
}

export function sameFraction(left: SimpleFraction, right: SimpleFraction) {
  return left.numerator * right.denominator === right.numerator * left.denominator
}

export function compareFractions(left: SimpleFraction, right: SimpleFraction): '<' | '=' | '>' {
  const difference = left.numerator * right.denominator - right.numerator * left.denominator
  return difference === 0 ? '=' : difference < 0 ? '<' : '>'
}

export function formatFraction(fraction: SimpleFraction) {
  return fractionName(fraction)
}

function choicesFor(target: SimpleFraction): SimpleFraction[] {
  const candidates: SimpleFraction[] = [
    target,
    { numerator: Math.max(1, target.numerator - 1), denominator: target.denominator },
    { numerator: Math.min(target.denominator - 1, target.numerator + 1), denominator: target.denominator },
    { numerator: 1, denominator: target.denominator === 2 ? 4 : 2 },
  ]
  const unique = candidates.filter((item, index, all) =>
    item.numerator < item.denominator
    && all.findIndex((other) => other.numerator === item.numerator && other.denominator === item.denominator) === index
    && (item === target || !sameFraction(item, target)),
  )
  for (const item of curriculumFractions) {
    if (unique.length >= 3) break
    if (!sameFraction(item, target) && !unique.some((other) => other.numerator === item.numerator && other.denominator === item.denominator)) unique.push(item)
  }
  return unique.slice(0, 3)
}

function hintsFor(mechanic: FractionMechanic, fraction: SimpleFraction, right?: SimpleFraction): [string, string, string] {
  const value = fractionName(fraction)
  switch (mechanic) {
    case 'select': return [
      `Cuenta las ${fraction.denominator} partes iguales.`,
      `Hay ${fraction.numerator} ${fraction.numerator === 1 ? 'parte pintada' : 'partes pintadas'}.`,
      `La representación corresponde a ${value}.`,
    ]
    case 'fill': return [
      `La figura está dividida en ${fraction.denominator} partes iguales.`,
      `Toca ${fraction.numerator} ${fraction.numerator === 1 ? 'parte' : 'partes'} para pintarlas.`,
      `Necesitas dejar pintadas exactamente ${fraction.numerator} de ${fraction.denominator}.`,
    ]
    case 'match': return [
      'Elige primero una tarjeta con números.',
      'Después busca el dibujo con la misma cantidad de partes pintadas.',
      'El número de arriba indica partes pintadas; el de abajo, partes iguales.',
    ]
    case 'complete': return [
      `El entero tiene ${fraction.denominator} espacios iguales.`,
      `Ya hay ${fraction.numerator}; faltan ${fraction.denominator - fraction.numerator}.`,
      `Coloca ${fraction.denominator - fraction.numerator} ${fraction.denominator - fraction.numerator === 1 ? 'pieza' : 'piezas'} para completar el entero.`,
    ]
    case 'compare': return [
      `Mira cuántas partes iguales tiene cada figura.`,
      right?.denominator === fraction.denominator
        ? `Ambas tienen ${fraction.denominator} partes: compara cuántas están pintadas.`
        : 'Compara el tamaño de las zonas pintadas.',
      `La relación correcta es ${value} ${right ? compareFractions(fraction, right) : '='} ${right ? fractionName(right) : value}.`,
    ]
    case 'context': return [
      `El entero se dividió en ${fraction.denominator} partes iguales.`,
      `La historia habla de ${fraction.numerator} ${fraction.numerator === 1 ? 'parte' : 'partes'}.`,
      `La fracción de la historia es ${value}.`,
    ]
  }
}

function titleFor(mechanic: FractionMechanic) {
  return {
    select: 'Descubre la fracción',
    fill: 'Pinta partes iguales',
    match: 'Une fracciones y dibujos',
    complete: 'Completa el entero',
    compare: 'Compara dos fracciones',
    context: 'Fracciones cotidianas',
  }[mechanic]
}

function promptFor(mechanic: FractionMechanic, fraction: SimpleFraction, context?: FractionContext) {
  const value = fractionName(fraction)
  switch (mechanic) {
    case 'select': return '¿Qué fracción está pintada?'
    case 'fill': return `Pinta ${value} de la figura.`
    case 'match': return 'Forma las tres parejas correctas.'
    case 'complete': return `Ya hay ${value} del entero. Agrega lo que falta.`
    case 'compare': return '¿Qué relación hay entre las dos fracciones?'
    case 'context': return `${context?.article ?? 'una'} ${context?.name ?? 'figura'} se dividió en ${fraction.denominator} partes iguales y ${context?.action ?? 'se usó'} ${fraction.numerator} ${fraction.numerator === 1 ? 'parte' : 'partes'}. ¿Qué fracción es?`
  }
}

function buildCandidates(): FractionExercise[] {
  const candidates: FractionExercise[] = []
  for (const mechanic of fractionMechanics) {
    curriculumFractions.forEach((fraction, fractionIndex) => {
      shapes.forEach((shape, shapeIndex) => {
        // Clickable circular wedges are avoided here: clipped columns would not have equal areas.
        // Circles remain available in the visual recognition, matching and comparison mechanics.
        if (mechanic === 'fill' && shape === 'circle') return
        if (mechanic === 'compare') {
          const sameDenominator = curriculumFractions.filter((item) => item.denominator === fraction.denominator && item.numerator !== fraction.numerator)
          if (sameDenominator.length === 0) return
          const right = sameDenominator[shapeIndex % sameDenominator.length]
          candidates.push({
            ...fraction,
            right,
            mechanic,
            shape,
            key: `${mechanic}-${fractionName(fraction)}-${fractionName(right)}-${shape}`,
            title: titleFor(mechanic),
            prompt: promptFor(mechanic, fraction),
            hints: hintsFor(mechanic, fraction, right),
          })
          return
        }
        const context = contexts[(fractionIndex + shapeIndex) % contexts.length]
        candidates.push({
          ...fraction,
          mechanic,
          shape,
          context: mechanic === 'context' ? context : undefined,
          choices: mechanic === 'select' || mechanic === 'context' ? choicesFor(fraction) : undefined,
          pairs: mechanic === 'match'
            ? [fraction, curriculumFractions[(fractionIndex + 1) % curriculumFractions.length], curriculumFractions[(fractionIndex + 2) % curriculumFractions.length]]
            : undefined,
          key: `${mechanic}-${fractionName(fraction)}-${mechanic === 'context' ? `scene-${shapeIndex}` : shape}`,
          title: titleFor(mechanic),
          prompt: promptFor(mechanic, fraction, context),
          hints: hintsFor(mechanic, fraction),
        })
      })
    })
  }
  return candidates
}

export const fractionExerciseBank = buildCandidates()
export const fractionVariationCount = fractionExerciseBank.length

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1))
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
  }
  return copy
}

export function createFractionSession(
  recentKeys: string[] = [],
  random: () => number = Math.random,
  length = 5,
): FractionExercise[] {
  const recent = new Set(recentKeys)
  const mechanicOrder = shuffle(fractionMechanics, random)
  const selected: FractionExercise[] = []

  for (const mechanic of mechanicOrder) {
    if (selected.length >= length) break
    const fresh = shuffle(fractionExerciseBank.filter((item) => item.mechanic === mechanic && !recent.has(item.key)), random)
    const fallback = shuffle(fractionExerciseBank.filter((item) => item.mechanic === mechanic), random)
    const candidate = fresh[0] ?? fallback[0]
    if (candidate && !selected.some((item) => item.key === candidate.key)) selected.push(candidate)
  }

  if (selected.length < length) {
    const remaining = shuffle(fractionExerciseBank.filter((item) => !recent.has(item.key) && !selected.some((chosen) => chosen.key === item.key)), random)
    selected.push(...remaining.slice(0, length - selected.length))
  }
  return selected
}
