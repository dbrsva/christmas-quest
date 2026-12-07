import { useEffect, useRef, useState } from 'react';
import { questAsset, questConfig } from '../../data/quest.config';
import { Score, Star } from '../QuestElements';
import { AnswerForm } from './Clue';

const { photos, question, answer } = questConfig.memory;

function makeDeck() {
  const deck = photos.flatMap((photo, pair) => [0, 1].map(copy => ({ photo, pair, id: `${pair}-${copy}` })));
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  return deck;
}

function normalize(value: string) {
  return value.trim().replace(/\s+/gu, ' ').toLocaleLowerCase('ru');
}

export default function Memory({ solved, onSolved, onWin }: { solved: boolean; onSolved: () => void; onWin: () => void }) {
  const [deck] = useState(makeDeck);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [showQuestion, setShowQuestion] = useState(solved);
  const flipBack = useRef(0);

  useEffect(() => () => window.clearTimeout(flipBack.current), []);

  function flip(index: number) {
    if (open.length === 2 || open.includes(index) || matched.includes(deck[index].pair)) return;
    const first = open[0];
    if (first === undefined) {
      setOpen([index]);
      return;
    }
    if (deck[first].pair === deck[index].pair) {
      setMatched([...matched, deck[index].pair]);
      setOpen([]);
      if (matched.length + 1 === photos.length) {
        onSolved();
        flipBack.current = window.setTimeout(() => setShowQuestion(true), 500);
      }
    } else {
      setOpen([first, index]);
      flipBack.current = window.setTimeout(() => setOpen([]), 780);
    }
  }

  if (showQuestion) {
    return (
      <div className="clue memory-question">
        <h1 id="screen-title" tabIndex={-1} lang="sah">{question}</h1>
        <AnswerForm label="Ответ" button="Ответить" error="Неверный ответ" validate={value => normalize(value) === normalize(answer)} onSuccess={onWin} />
      </div>
    );
  }

  return (
    <div className="game memory-game">
      <h1 id="screen-title" tabIndex={-1}>Фотографии</h1>
      <Score label="Найдено пар" score={matched.length} target={photos.length} />
      <div className="memory-board play-surface" role="group" aria-label="Карточки с фотографиями">
        {deck.map(({ id, photo, pair }, index) => {
          const found = matched.includes(pair);
          const visible = found || open.includes(index);
          const name = `Карточка ${index + 1}`;
          return (
            <button type="button" key={id} className="memory-card" data-open={visible} data-found={found}
              aria-label={visible ? `${name}, снимок ${pair + 1}${found ? ', пара найдена' : ''}` : name}
              aria-pressed={visible} aria-disabled={visible || open.length === 2} onClick={() => flip(index)}>
              <span className="memory-card-turn">
                <span className="card-back"><Star /></span>
                <span className="card-photo"><img src={questAsset(photo)} alt="" draggable={false} /></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
