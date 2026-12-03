import type { MultiplicationFactStats } from '../types'

export interface MultiplicationQuestion {
  a: number
  b: number
  answer: number
  expectedAnswer: number
  choices: number[]
  key: string
  format: MultiplicationFormat
  prompt: string
}

export type MultiplicationFormat = 'equation' | 'choice' | 'missing-factor' | 'match' | 'array' | 'puzzle' | 'story' | 'money' | 'pattern' | 'commutative' | 'related-division'

interface SessionOptions {
  table: number | 'mixed'
  recentKeys?: string[]
  factStats?: Record<string, MultiplicationFactStats>
  length?: number
  random?: () => number
}

const gentleFactors = [1, 2, 5, 10]
const middleFactors = [3, 4, 6]
const formats: MultiplicationFormat[] = ['equation', 'choice', 'missing-factor', 'match', 'array', 'puzzle', 'story', 'money', 'pattern', 'commutative', 'related-division']

export function multiplicationQuestionKey(a: number, b: number) {
  return `${Math.min(a, b)}x${Math.max(a, b)}`
}

function shuffled<T>(items: T[], random: () => number) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function createChoices(answer: number, random: () => number) {
  const nearby = shuffled([-10, -5, -3, -2, -1, 1, 2, 3, 5, 10], random)
  const alternatives: number[] = []
  for (const difference of nearby) {
    const candidate = answer + difference
    if (candidate > 0 && candidate <= 100 && candidate !== answer && !alternatives.includes(candidate)) alternatives.push(candidate)
    if (alternatives.length === 2) break
  }
  while (alternatives.length < 2) {
    const candidate = Math.max(1, Math.min(100, answer + alternatives.length + 1))
    if (candidate !== answer && !alternatives.includes(candidate)) alternatives.push(candidate)
  }
  return shuffled([answer, ...alternatives], random)
}

function difficultyBucket(a: number, b: number) {
  if (gentleFactors.includes(a) || gentleFactors.includes(b)) return 'gentle'
  if (middleFactors.includes(a) || middleFactors.includes(b)) return 'middle'
  return 'stretch'
}

export function createMultiplicationSession({
  table,
  recentKeys = [],
  factStats = {},
  length = 5,
  random = Math.random,
}: SessionOptions): MultiplicationQuestion[] {
  const facts = table === 'mixed'
    ? Array.from({ length: 10 }, (_, a) => Array.from({ length: 10 }, (__, b) => ({ a: a + 1, b: b + 1 }))).flat()
    : Array.from({ length: 10 }, (_, index) => ({ a: table, b: index + 1 }))
  const uniqueFacts = [...new Map(facts.map((fact) => [multiplicationQuestionKey(fact.a, fact.b), fact])).values()]
  const recent = new Set(recentKeys)
  const fresh = uniqueFacts.filter((fact) => !recent.has(multiplicationQuestionKey(fact.a, fact.b)))
  const pool = fresh.length >= length ? fresh : uniqueFacts
  const selected: typeof pool = []
  const selectedKeys = new Set<string>()

  const takeOne = (candidates: typeof pool) => {
    const available = shuffled(candidates, random).find((fact) => !selectedKeys.has(multiplicationQuestionKey(fact.a, fact.b)))
    if (!available) return
    selected.push(available)
    selectedKeys.add(multiplicationQuestionKey(available.a, available.b))
  }
  const takeUntil = (candidates: typeof pool, target: number) => {
    for (const fact of shuffled(candidates, random)) {
      if (selected.length >= target) break
      const key = multiplicationQuestionKey(fact.a, fact.b)
      if (!selectedKeys.has(key)) {
        selected.push(fact)
        selectedKeys.add(key)
      }
    }
  }

  // Roughly one session in three gently revisits an older fact that previously needed support.
  const challenging = pool.filter((fact) => {
    const stats = factStats[multiplicationQuestionKey(fact.a, fact.b)]
    return stats && (stats.wrong > 0 || stats.assisted > stats.correct / 2)
  })
  if (challenging.length && random() < 0.34) takeOne(challenging)

  const buckets = {
    gentle: pool.filter((fact) => difficultyBucket(fact.a, fact.b) === 'gentle'),
    middle: pool.filter((fact) => difficultyBucket(fact.a, fact.b) === 'middle'),
    stretch: pool.filter((fact) => difficultyBucket(fact.a, fact.b) === 'stretch'),
  }
  takeUntil(buckets.gentle, Math.min(2, length))
  takeUntil(buckets.middle, Math.min(4, length))
  takeUntil(buckets.stretch, length)
  takeUntil(pool, length)

  const sessionFormats = shuffled(formats, random)
  return shuffled(selected, random).map(({ a, b }, index) => {
    const format = sessionFormats[index % sessionFormats.length]
    const answer = a * b
    const expectedAnswer = format === 'missing-factor' || format === 'related-division' ? b : answer
    return {
      a,
      b,
      answer,
      expectedAnswer,
      choices: createChoices(expectedAnswer, random),
      key: multiplicationQuestionKey(a, b),
      format,
      prompt: multiplicationPrompt(format, a, b),
    }
  })
}

function multiplicationPrompt(format: MultiplicationFormat, a: number, b: number) {
  const product = a * b
  switch (format) {
    case 'choice': return 'Elige el resultado correcto.'
    case 'missing-factor': return `Encuentra el número que falta: ${a} × ? = ${product}`
    case 'match': return `Une mentalmente ${a} grupos de ${b} con su resultado.`
    case 'array': return `Observa el arreglo de ${a} filas con ${b} puntos.`
    case 'puzzle': return `Pista secreta: el resultado es ${a} veces ${b}.`
    case 'story': return `Hay ${a} cajas con ${b} objetos en cada una. ¿Cuántos objetos hay?`
    case 'money': return `Cada grupo de monedas vale $${b}. Hay ${a} grupos. ¿Cuánto dinero hay?`
    case 'pattern': return `Continúa los múltiplos de ${b} hasta el lugar ${a}.`
    case 'commutative': return `Si ${a} × ${b}, también puedes pensar ${b} × ${a}.`
    case 'related-division': return `Usa la multiplicación para resolver ${product} ÷ ${a}.`
    default: return 'Resuelve la multiplicación.'
  }
}

export function multiplicationHints(a: number, b: number): string[] {
  if (a === 1 || b === 1) return [`Multiplicar por 1 deja el mismo número: piensa en un solo grupo.`, `Un grupo de ${Math.max(a, b)} tiene ${Math.max(a, b)} elementos.`, `${a} × ${b} = ${a * b}. ¡Lo construimos!`]
  if (a === 10 || b === 10) return [`Multiplicar por 10 agrega un cero al número.`, `Piensa en ${Math.min(a, b)} grupos de diez.`, `${a} × ${b} = ${a * b}. ¡Lo conseguimos!`]
  if (a === 9 || b === 9) {
    const other = a === 9 ? b : a
    return [`Una pista: ¿cuánto es 10 × ${other}?`, `A ${10 * other} podemos quitarle ${other}.`, `10 × ${other} = ${10 * other}; ${10 * other} − ${other} = ${9 * other}. Entonces 9 × ${other} = ${9 * other}.`]
  }
  if (a === 5 || b === 5) {
    const other = a === 5 ? b : a
    return [`Cuenta de 5 en 5, ${other} veces.`, `También puedes calcular 10 × ${other} y buscar la mitad.`, `10 × ${other} = ${10 * other}; la mitad es ${5 * other}.`]
  }
  if (a % 2 === 0 || b % 2 === 0) {
    const even = a % 2 === 0 ? a : b
    const other = a % 2 === 0 ? b : a
    return [`Separa ${even} en ${even / 2} + ${even / 2}.`, `Calcula ${even / 2} × ${other} y luego duplica el resultado.`, `${even / 2} × ${other} = ${(even / 2) * other}; el doble es ${a * b}.`]
  }
  return [`Puedes sumar ${b} un total de ${a} veces.`, `Usa una tabla conocida: ${(a - 1)} × ${b} = ${(a - 1) * b}, y suma ${b}.`, `${(a - 1) * b} + ${b} = ${a * b}. ¡Lo resolvimos!`]
}

export function multiplicationQuestionHints(question: MultiplicationQuestion): string[] {
  if (question.format === 'missing-factor') return [`Busca qué número repetido ${question.a} veces forma ${question.answer}.`, `Puedes pensar: ${question.answer} ÷ ${question.a}.`, `${question.a} × ${question.b} = ${question.answer}; el número que falta es ${question.b}.`]
  if (question.format === 'related-division') return [`Pregunta: ¿${question.a} por cuánto da ${question.answer}?`, `Recuerda la familia ${question.a} × ${question.b} = ${question.answer}.`, `${question.answer} ÷ ${question.a} = ${question.b}. ¡Multiplicar ayudó a dividir!`]
  if (question.format === 'pattern') return [`Cuenta de ${question.b} en ${question.b}.`, `Escribe mentalmente ${question.a} saltos iguales.`, `El salto ${question.a} llega a ${question.answer}.`]
  if (question.format === 'money') return [`Suma $${question.b} un total de ${question.a} veces.`, `También puedes calcular ${question.a} × ${question.b}.`, `${question.a} grupos de $${question.b} son $${question.answer}.`]
  return multiplicationHints(question.a, question.b)
}

export function suggestedDifficulty(correct: number, assisted: number) {
  if (correct >= 4 && assisted <= 1) return 'advance'
  if (correct <= 2 || assisted >= 3) return 'support'
  return 'steady'
}
