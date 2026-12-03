import { describe, expect, it } from 'vitest'
import {
  compareFractions,
  createFractionSession,
  curriculumFractions,
  fractionExerciseBank,
  fractionMechanics,
  fractionVariationCount,
  sameFraction,
} from './fractions'

function seededRandom(seed: number) {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

describe('generador de práctica de fracciones MA03 OA 11', () => {
  it('produce más de 30 variaciones combinatorias y seis mecánicas reales', () => {
    expect(fractionVariationCount).toBeGreaterThanOrEqual(30)
    expect(new Set(fractionExerciseBank.map((exercise) => exercise.key)).size).toBe(fractionVariationCount)
    expect(new Set(fractionExerciseBank.map((exercise) => exercise.mechanic))).toEqual(new Set(fractionMechanics))
  })

  it('se limita a 1/2, 1/3, 1/4, 2/3 y 3/4', () => {
    expect(curriculumFractions).toEqual([
      { numerator: 1, denominator: 2 },
      { numerator: 1, denominator: 3 },
      { numerator: 1, denominator: 4 },
      { numerator: 2, denominator: 3 },
      { numerator: 3, denominator: 4 },
    ])
    for (const exercise of fractionExerciseBank) {
      expect(exercise.numerator).toBeGreaterThan(0)
      expect(exercise.numerator).toBeLessThan(exercise.denominator)
      if (exercise.mechanic === 'compare') expect(exercise.right?.denominator).toBe(exercise.denominator)
    }
  })

  it('crea sesiones breves sin repetir mecánica ni ejercicio', () => {
    const session = createFractionSession([], seededRandom(8))
    expect(session).toHaveLength(5)
    expect(new Set(session.map((exercise) => exercise.key)).size).toBe(5)
    expect(new Set(session.map((exercise) => exercise.mechanic)).size).toBe(5)
  })

  it('evita los ejercicios de la sesión reciente cuando hay alternativas', () => {
    const first = createFractionSession([], seededRandom(12))
    const second = createFractionSession(first.map((exercise) => exercise.key), seededRandom(12))
    expect(second.map((exercise) => exercise.key)).not.toEqual(first.map((exercise) => exercise.key))
    expect(second.some((exercise) => first.some((old) => old.key === exercise.key))).toBe(false)
  })

  it('mantiene representaciones y comparaciones matemáticamente correctas', () => {
    expect(sameFraction({ numerator: 1, denominator: 2 }, { numerator: 2, denominator: 4 })).toBe(true)
    expect(sameFraction({ numerator: 1, denominator: 3 }, { numerator: 2, denominator: 3 })).toBe(false)
    expect(compareFractions({ numerator: 1, denominator: 4 }, { numerator: 3, denominator: 4 })).toBe('<')
    expect(compareFractions({ numerator: 2, denominator: 3 }, { numerator: 1, denominator: 3 })).toBe('>')
    for (const exercise of fractionExerciseBank.filter((item) => item.mechanic === 'select' || item.mechanic === 'context')) {
      expect(exercise.choices?.filter((choice) => choice.numerator === exercise.numerator && choice.denominator === exercise.denominator)).toHaveLength(1)
      expect(exercise.choices?.filter((choice) => sameFraction(choice, exercise))).toHaveLength(1)
    }
  })
})
