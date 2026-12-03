import { describe, expect, it } from 'vitest'
import { createMultiplicationSession, multiplicationHints, multiplicationQuestionHints, multiplicationQuestionKey, suggestedDifficulty } from './math'

function seededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

describe('multiplicación aleatoria', () => {
  it('crea cinco preguntas y alternativas correctas para cada tabla', () => {
    for (let table = 1; table <= 10; table += 1) {
      const questions = createMultiplicationSession({ table, random: seededRandom(table) })
      expect(questions).toHaveLength(5)
      questions.forEach((question) => {
        expect(question.a).toBe(table)
        expect(question.answer).toBe(question.a * question.b)
        expect(question.choices).toHaveLength(3)
        expect(new Set(question.choices).size).toBe(3)
        expect(question.choices).toContain(question.expectedAnswer)
      })
    }
  })

  it('produce sesiones frescas y orden diferente con fuentes aleatorias distintas', () => {
    const first = createMultiplicationSession({ table: 'mixed', random: seededRandom(11) })
    const second = createMultiplicationSession({ table: 'mixed', random: seededRandom(99) })
    expect(second.map((question) => question.key)).not.toEqual(first.map((question) => question.key))
  })

  it('combina cinco formatos diferentes en una sesión corta', () => {
    const questions = createMultiplicationSession({ table: 'mixed', random: seededRandom(27) })
    expect(new Set(questions.map((question) => question.format)).size).toBe(5)
    questions.forEach((question) => {
      expect(question.answer).toBe(question.a * question.b)
      expect(question.choices).toContain(question.expectedAnswer)
    })
  })

  it('mantiene respuestas y pistas correctas para factor faltante y división relacionada', () => {
    const session = createMultiplicationSession({ table: 8, length: 11, random: seededRandom(3) })
    const missing = session.find((question) => question.format === 'missing-factor')!
    const division = session.find((question) => question.format === 'related-division')!
    expect(missing.expectedAnswer).toBe(missing.b)
    expect(division.expectedAnswer).toBe(division.b)
    expect(multiplicationQuestionHints(missing).at(-1)).toContain(`es ${missing.b}`)
    expect(multiplicationQuestionHints(division).at(-1)).toContain(`= ${division.b}`)
  })

  it('evita todas las preguntas de la sesión anterior cuando hay alternativas', () => {
    const first = createMultiplicationSession({ table: 7, random: seededRandom(4) })
    const second = createMultiplicationSession({ table: 7, recentKeys: first.map((question) => question.key), random: seededRandom(4) })
    const previous = new Set(first.map((question) => question.key))
    expect(second.every((question) => !previous.has(question.key))).toBe(true)
  })

  it('puede recuperar suavemente un hecho desafiante que no está en la sesión reciente', () => {
    const challengingKey = multiplicationQuestionKey(7, 8)
    const session = createMultiplicationSession({
      table: 'mixed',
      factStats: { [challengingKey]: { correct: 0, assisted: 1, wrong: 2 } },
      random: () => 0,
    })
    expect(session.some((question) => question.key === challengingKey)).toBe(true)
  })

  it('usa una estrategia matemática correcta para 9 × 8', () => {
    const hints = multiplicationHints(9, 8)
    expect(hints[0]).toContain('10 × 8')
    expect(hints[1]).toContain('80')
    expect(hints[2]).toContain('72')
  })

  it('adapta sin castigar', () => {
    expect(suggestedDifficulty(5, 0)).toBe('advance')
    expect(suggestedDifficulty(2, 3)).toBe('support')
    expect(suggestedDifficulty(3, 1)).toBe('steady')
  })
})
