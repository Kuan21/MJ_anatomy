import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, X} from 'lucide-react';
import {TOUR_STEPS, markTourSeen, nextStep, prevStep} from './welcome-tour-steps';

/** 30 秒新手導覽: a small card at the bottom of the page (it covers neither the model nor the buttons it talks about); 略過 or 完成 both remember that it was seen. Escape also skips. */
export default function WelcomeTour({onClose, remember = true}: {onClose: () => void; /** false when the tour was forced by the address (?tour=1): closing it leaves nothing in the storage */ remember?: boolean}) {
  const [index, setIndex] = useState(0), card = useRef<HTMLElement>(null), step = TOUR_STEPS[index];
  const close = () => {if (remember) markTourSeen(); onClose();};
  useEffect(() => {card.current?.focus();}, [index]);
  useEffect(() => {const key = (e: KeyboardEvent) => {if (e.key === 'Escape') {if (remember) markTourSeen(); onClose();}}; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);}, [onClose, remember]);
  const next = () => {const n = nextStep(index); if (n.done) close(); else setIndex(n.index);};
  return <section ref={card} tabIndex={-1} className="welcome-tour glass" role="dialog" aria-label="新手導覽" aria-live="polite" data-step={step.id}>
    <div className="welcome-tour-head"><span className="welcome-tour-count">新手導覽 · {index + 1} / {TOUR_STEPS.length}</span><button type="button" className="welcome-tour-skip" data-action="skip" onClick={close} aria-label="略過新手導覽"><X size={16}/>略過</button></div>
    <h2>{step.title}</h2><p>{step.body}</p>
    <div className="welcome-tour-actions">
      <button type="button" className="welcome-tour-back" disabled={index === 0} onClick={() => setIndex(prevStep(index))}><ArrowLeft size={16}/>上一步</button>
      <button type="button" className="welcome-tour-next" data-action="next" onClick={next}>{index + 1 >= TOUR_STEPS.length ? '開始使用' : '下一步'}<ArrowRight size={16}/></button>
    </div>
  </section>;
}
