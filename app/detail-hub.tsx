import {useEffect, useRef} from 'react';
import {X} from 'lucide-react';
import {DETAIL_GROUPS, detailHref} from './detail-hub-data';

/** 詳細模式入口頁: a full-page list of the detail modes grouped by body part. It is a layer of the atlas, so closing it (× or Esc) returns to the atlas exactly as it was. */
export function DetailHub({onClose, onLung}: {onClose: () => void; onLung: () => void}) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {if (e.key === 'Escape') {e.preventDefault(); onClose();}};
    window.addEventListener('keydown', key);
    close.current?.focus();
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return <div className="detail-hub" role="dialog" aria-modal="true" aria-labelledby="detail-hub-title">
    <header className="detail-hub-head">
      <div><h2 id="detail-hub-title">詳細模式</h2><p lang="en">Detail modes</p></div>
      <button ref={close} type="button" className="detail-hub-close" aria-label="關閉詳細模式" title="關閉（Esc）" onClick={onClose}><X size={20}/></button>
    </header>
    <div className="detail-hub-body">
      {DETAIL_GROUPS.map(group => <section key={group.id} className="detail-hub-group" aria-labelledby={`detail-group-${group.id}`}>
        <h3 id={`detail-group-${group.id}`}>{group.zh}<small lang="en">{group.en}</small></h3>
        <div className="detail-hub-cards">
          {group.cards.map(card => {
            const inner = <><b>{card.zh}</b><small lang="en">{card.en}</small><span>{card.note}</span></>;
            return 'action' in card
              ? <button key={card.id} type="button" className="detail-card" onClick={onLung}>{inner}</button>
              : <a key={card.id} className="detail-card" href={detailHref(card)}>{inner}</a>;
          })}
        </div>
      </section>)}
    </div>
  </div>;
}
