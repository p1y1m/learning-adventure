import { Icon } from './Icons'

export function SupportPanel({ message, onHint, stage }: { message: string; onHint: () => void; stage: number }) {
  return <div className="support-wrap" aria-live="polite">
    {message && <div className="support-message"><span className="support-icon"><Icon name="heart" /></span><p>{message}</p></div>}
    <button className="hint-button" onClick={onHint}><Icon name="spark" /> {stage ? 'Quiero otra pista' : 'Quiero una pista'}</button>
  </div>
}
