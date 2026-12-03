import { describe, expect, it } from 'vitest'
import { mathInteractiveLabs, mathLabIsCorrect } from './MathInteractivePages'

describe('laboratorios matemáticos manipulables', () => {
  it('mantiene predominio de multiplicación y variedad visual', () => {
    expect(mathInteractiveLabs).toHaveLength(10)
    expect(mathInteractiveLabs.filter((lab) => lab.multiplication)).toHaveLength(6)
    expect(new Set(mathInteractiveLabs.map((lab) => lab.kind)).size).toBe(9)
  })

  it('valida arreglos, grupos, fracciones, gráficos, perímetro y dinero', () => {
    expect(mathLabIsCorrect('array', 24)).toBe(true)
    expect(mathLabIsCorrect('groups', 20)).toBe(true)
    expect(mathLabIsCorrect('fraction', 3)).toBe(true)
    expect(mathLabIsCorrect('chart', '4,2,5')).toBe(true)
    expect(mathLabIsCorrect('perimeter', 18)).toBe(true)
    expect(mathLabIsCorrect('money', 350)).toBe(true)
    expect(mathLabIsCorrect('money', 300)).toBe(false)
  })
})
