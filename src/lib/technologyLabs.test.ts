import { describe, expect, it } from 'vitest'
import { technologyLabCounts, technologyLabs } from './technologyLabs'
import { requiredDecisions, runRobotCommands, technologyLabEngine } from '../pages/TechnologyLabPages'

describe('catálogo de laboratorios tecnológicos', () => {
  it('incluye 48 experiencias: seis por cada OA y seis de enriquecimiento', () => {
    expect(technologyLabs).toHaveLength(48)
    for (let objective = 1; objective <= 7; objective += 1) expect(technologyLabCounts[`TE03 OA 0${objective}`]).toBe(6)
    expect(technologyLabCounts.Enriquecimiento).toBe(6)
  })

  it('ofrece niveles suaves, pistas y mecánicas realmente variadas', () => {
    expect(new Set(technologyLabs.map((lab) => lab.level))).toEqual(new Set(['Explorar', 'Construir', 'Descubrir']))
    expect(new Set(technologyLabs.map((lab) => lab.mechanic))).toEqual(new Set(['existing', 'design', 'plan', 'construct', 'evaluate', 'editor', 'safety', 'logic']))
    technologyLabs.filter((lab) => lab.mechanic !== 'existing' && lab.mechanic !== 'editor').forEach((lab) => {
      expect(lab.options?.length).toBeGreaterThanOrEqual(5)
      expect(lab.hint).toBeTruthy()
    })
  })

  it('asigna a cada uno de los 48 laboratorios un motor ejecutable y una progresión real', () => {
    const supported = new Set(['existing', 'placement', 'planning', 'sequence', 'assembly', 'metrics', 'editor', 'safety-sort', 'robot-maze', 'condition', 'ai-review'])
    technologyLabs.forEach((lab) => {
      expect(supported.has(technologyLabEngine(lab))).toBe(true)
      expect(requiredDecisions(lab)).toBe(lab.level === 'Explorar' ? 1 : lab.level === 'Construir' ? 2 : 3)
    })
  })

  it('ejecuta una secuencia real del robot y detecta obstáculos', () => {
    const solved = runRobotCommands(['Repetir 2', 'Avanzar', 'Girar derecha', 'Repetir 2', 'Avanzar'])
    expect(solved.success).toBe(true)
    expect(solved.path.at(-1)).toMatchObject({ x: 3, y: 0 })
    expect(runRobotCommands(['Avanzar', 'Avanzar', 'Girar derecha', 'Avanzar']).blocked).toBe(true)
  })
})
