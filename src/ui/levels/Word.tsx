import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { questConfig } from '../../data/quest.config';
import { CodeClue } from './Clue';

const letters = ['Т', 'И', 'Б', 'Л', 'У', 'Ы'];
const word = 'БУТЫЛИ';
type Slots = (number | null)[];
type Drag = { id: number; pointer: number; x: number; y: number; moving: boolean };

export default function Word({ solved, onSolved, onWin }: { solved: boolean; onSolved: () => void; onWin: () => void }) {
  const [slots, setSlots] = useState<Slots>(() => letters.map(() => null));
  const [ghost, setGhost] = useState<{ id: number; x: number; y: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const preventClick = useRef(false);

  function arrange(id: number, destination: number) {
    if (destination < 0) return;
    const origin = slots.indexOf(id);
    const next = [...slots];
    if (origin !== -1) next[origin] = next[destination];
    next[destination] = id;
    setSlots(next);
    if (next.map(letter => letter === null ? '' : letters[letter]).join('') === word) onSolved();
  }

  function remove(id: number) {
    setSlots(current => current.map(letter => letter === id ? null : letter));
  }

  function tap(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    if (!preventClick.current || event.detail === 0) action();
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    preventClick.current = false;
    const tile = (event.target as HTMLElement).closest<HTMLElement>('[data-word-letter]');
    if (!tile) return;
    drag.current = { id: Number(tile.dataset.wordLetter), pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    if (!active.moving) {
      if (Math.hypot(active.x - event.clientX, active.y - event.clientY) < 7) return;
      active.moving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setGhost({ id: active.id, x: event.clientX, y: event.clientY });
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    preventClick.current = drag.current.moving;
    drag.current = null;
    setGhost(null);
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    cancelDrag(event);
    if (!active.moving) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const slot = hit?.closest<HTMLElement>('[data-word-slot]');
    if (slot) arrange(active.id, Number(slot.dataset.wordSlot));
    else if (hit?.closest('.word-pool')) remove(active.id);
  }

  if (solved) return <CodeClue word={word} code={questConfig.codes.fourth} onSuccess={onWin} />;

  return (
    <div className="game word-game">
      <h1 id="screen-title" tabIndex={-1}>Зашифрованное слово</h1>
      <p className="game-instruction">Собери слово.</p>
      <div className="word-board play-surface" onPointerDown={pointerDown} onPointerMove={pointerMove}
        onPointerUp={pointerUp} onPointerCancel={cancelDrag} onLostPointerCapture={event => {
          if (event.target === event.currentTarget) cancelDrag(event);
        }}>
        <div className="word-slots" role="group" aria-label="Собранные буквы">
          {slots.map((id, index) => (
            <div className="word-slot" data-word-slot={index} key={index}>
              {id !== null && <button className="word-tile" type="button" data-word-letter={id}
                data-dragging={ghost?.id === id || undefined} aria-label={`Убрать ${letters[id]}, ячейка ${index + 1}`}
                onClick={event => tap(event, () => remove(id))}>{letters[id]}</button>}
            </div>
          ))}
        </div>
        <div className="word-pool" role="group" aria-label="Доступные буквы">
          {letters.map((letter, id) => (
            <div className="word-slot" key={id}>
              {!slots.includes(id) && <button className="word-tile" type="button" data-word-letter={id}
                data-dragging={ghost?.id === id || undefined} onClick={event => tap(event, () => arrange(id, slots.indexOf(null)))}>{letter}</button>}
            </div>
          ))}
        </div>
        {ghost && <span className="word-tile word-ghost" aria-hidden="true" style={{ left: ghost.x, top: ghost.y }}>{letters[ghost.id]}</span>}
      </div>
    </div>
  );
}
