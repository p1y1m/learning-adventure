import { describe, expect, it } from 'vitest'
import { cellsBetween, generateWordSearch } from './wordSearch'

describe('sopa de letras', () => {
  it('coloca todas las palabras realmente dentro de la cuadrícula', () => {
    for (let theme = 0; theme < 4; theme += 1) {
      const puzzle = generateWordSearch(theme)
      expect(puzzle.grid).toHaveLength(9)
      for (const placement of puzzle.placements) {
        const letters = placement.cells.map((cell) => {
          const [row, col] = cell.split('-').map(Number)
          return puzzle.grid[row][col]
        }).join('')
        expect(letters).toBe(placement.word)
      }
    }
  })

  it('valida selecciones horizontales, verticales y diagonales', () => {
    expect(cellsBetween([1, 1], [1, 3])).toEqual(['1-1', '1-2', '1-3'])
    expect(cellsBetween([1, 1], [3, 1])).toEqual(['1-1', '2-1', '3-1'])
    expect(cellsBetween([1, 1], [3, 3])).toEqual(['1-1', '2-2', '3-3'])
    expect(cellsBetween([1, 1], [2, 3])).toEqual([])
  })
})

