export interface WordPlacement {
  word: string
  start: [number, number]
  end: [number, number]
  cells: string[]
}

export interface WordSearchPuzzle {
  grid: string[][]
  placements: WordPlacement[]
  theme: string
}

const themes = [
  { theme: 'Animals', words: ['CAT', 'DOG', 'FROG', 'BIRD', 'FISH'] },
  { theme: 'Colors', words: ['RED', 'BLUE', 'GREEN', 'PINK', 'BLACK'] },
  { theme: 'School', words: ['BOOK', 'PEN', 'DESK', 'BAG', 'RULER'] },
  { theme: 'Food', words: ['APPLE', 'BREAD', 'MILK', 'RICE', 'PEAR'] },
]

export function generateWordSearch(themeIndex = 0): WordSearchPuzzle {
  const selected = themes[themeIndex % themes.length]
  const size = 9
  const grid = Array.from({ length: size }, () => Array<string>(size).fill(''))
  const placements: WordPlacement[] = []
  selected.words.forEach((word, index) => {
    const horizontal = index % 2 === 0
    const row = horizontal ? index * 2 : 0
    const col = horizontal ? 0 : index === 1 ? 6 : 8
    const cells: string[] = []
    for (let i = 0; i < word.length; i += 1) {
      const r = row + (horizontal ? 0 : i)
      const c = col + (horizontal ? i : 0)
      grid[r][c] = word[i]
      cells.push(`${r}-${c}`)
    }
    placements.push({
      word,
      start: [row, col],
      end: [row + (horizontal ? 0 : word.length - 1), col + (horizontal ? word.length - 1 : 0)],
      cells,
    })
  })
  const letters = 'ABCDEFGHIJKLMNOPRSTUVWY'
  grid.forEach((row, r) => row.forEach((cell, c) => {
    if (!cell) grid[r][c] = letters[(r * 7 + c * 3 + themeIndex) % letters.length]
  }))
  return { grid, placements, theme: selected.theme }
}

export function cellsBetween(start: [number, number], end: [number, number]): string[] {
  const [r1, c1] = start
  const [r2, c2] = end
  const dr = Math.sign(r2 - r1)
  const dc = Math.sign(c2 - c1)
  const length = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1))
  if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return []
  return Array.from({ length: length + 1 }, (_, i) => `${r1 + dr * i}-${c1 + dc * i}`)
}
