export const SUCCESS_FEEDBACK_MS = 2200

interface CorrectAnswerFeedbackProps {
  message?: string
  detail?: string
  compact?: boolean
}

export function CorrectAnswerFeedback({
  message = '¡Correcto! ¡Muy bien!',
  detail,
  compact = false,
}: CorrectAnswerFeedbackProps) {
  return <div className={`correct-feedback ${compact ? 'compact' : ''}`} role="status" aria-live="assertive" aria-atomic="true">
    <span className="correct-feedback-check" aria-hidden="true">✓</span>
    <span className="correct-feedback-copy"><strong>{message}</strong>{detail && <span>{detail}</span>}</span>
  </div>
}
