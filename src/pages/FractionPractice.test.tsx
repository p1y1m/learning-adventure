import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fractionExerciseBank, type FractionMechanic } from '../lib/fractions'
import { FractionInteraction } from './FractionPractice'

function renderMechanic(mechanic: FractionMechanic) {
  const exercise = fractionExerciseBank.find((item) => item.mechanic === mechanic)
  if (!exercise) throw new Error(`Falta la mecánica ${mechanic}`)
  const onCorrect = vi.fn()
  const onTryAgain = vi.fn()
  const view = render(<FractionInteraction exercise={exercise} disabled={false} onCorrect={onCorrect} onTryAgain={onTryAgain} />)
  return { exercise, onCorrect, onTryAgain, ...view }
}

describe('interacciones de fracciones', () => {
  it('permite seleccionar la fracción representada', () => {
    const { container, onCorrect } = renderMechanic('select')
    fireEvent.click(container.querySelector('[data-correct="true"]')!)
    expect(onCorrect).toHaveBeenCalledOnce()
  })

  it('permite pintar directamente partes iguales', () => {
    const { exercise, onCorrect } = renderMechanic('fill')
    for (let index = 1; index <= exercise.numerator; index += 1) fireEvent.click(screen.getByRole('button', { name: `Parte ${index}` }))
    fireEvent.click(screen.getByRole('button', { name: 'Comprobar lo que pinté' }))
    expect(onCorrect).toHaveBeenCalledOnce()
  })

  it('une tarjetas con tres representaciones visuales', () => {
    const { exercise, onCorrect } = renderMechanic('match')
    for (const fraction of exercise.pairs ?? []) {
      const name = `${fraction.numerator}/${fraction.denominator}`
      fireEvent.click(screen.getByRole('button', { name }))
      fireEvent.click(screen.getByRole('button', { name: `Dibujo ${name}` }))
    }
    expect(onCorrect).toHaveBeenCalledOnce()
  })

  it('completa un entero con alternativa táctil seleccionar y colocar', () => {
    const { exercise, onCorrect } = renderMechanic('complete')
    const missing = exercise.denominator - exercise.numerator
    for (let index = 0; index < missing; index += 1) {
      fireEvent.click(screen.getAllByRole('button', { name: 'Pieza' })[index])
      fireEvent.click(screen.getByRole('button', { name: `Colocar pieza en parte ${exercise.numerator + index + 1}` }))
    }
    fireEvent.click(screen.getByRole('button', { name: 'Comprobar el entero' }))
    expect(onCorrect).toHaveBeenCalledOnce()
  })

  it('compara dos representaciones del mismo entero', () => {
    const { container, onCorrect } = renderMechanic('compare')
    fireEvent.click(container.querySelector('[data-correct="true"]')!)
    expect(onCorrect).toHaveBeenCalledOnce()
  })

  it('identifica una fracción dentro de una situación cotidiana', () => {
    const { container, onCorrect } = renderMechanic('context')
    fireEvent.click(container.querySelector('[data-correct="true"]')!)
    expect(onCorrect).toHaveBeenCalledOnce()
  })
})
