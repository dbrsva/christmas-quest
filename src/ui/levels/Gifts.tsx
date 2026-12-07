import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { questAsset, questConfig } from '../../data/quest.config';
import { Action, Score } from '../QuestElements';
import { drawField, field, type CatchMark, type FallingItem } from './giftField';

const { seconds, target } = questConfig.gifts;
const giftArt = ['art/box-red.webp', 'art/box-green.webp'];
const center = field.width / 2;

function basketPosition(x: number) {
  const margin = field.basketWidth / 2 + 5;
  return Math.max(margin, Math.min(field.width - margin, x));
}

function basketAt(canvas: HTMLCanvasElement, clientX: number) {
  const { left, width } = canvas.getBoundingClientRect();
  return basketPosition((clientX - left) / width * field.width);
}

function makeItem(difficulty: number): FallingItem {
  const random = Math.random();
  const penalty = .19 + .22 * difficulty;
  const kind = random < penalty / 2 ? 'coal' : random < penalty ? 'snow' : random < (1 + penalty) / 2 ? 'red' : 'green';
  const size = kind === 'red' || kind === 'green' ? 43 : 29;
  return { kind, x: size / 2 + Math.random() * (field.width - size), y: -size / 2, size, speed: 126 + 107 * difficulty + Math.random() * 32 };
}

export default function Gifts({ onWin }: { onWin: () => void }) {
  const [status, setStatus] = useState<'ready' | 'running' | 'lost' | 'won'>('ready');
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(seconds);
  const canvas = useRef<HTMLCanvasElement>(null);
  const art = useRef<HTMLImageElement[]>([]);
  const frame = useRef(0);
  const running = useRef(false);
  const basket = useRef(center);
  const keys = useRef(new Set<string>());
  const activeTouch = useRef<number | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext('2d');
    if (!surface || !context) return;
    context.setTransform(2, 0, 0, 2, 0, 0);
    art.current = giftArt.map(path => {
      const image = new Image();
      image.src = questAsset(path);
      return image;
    });
    drawField(context, center, [], art.current, null, 0);

    const trackTouch = (event: TouchEvent) => {
      if (!running.current) return;
      if (event.cancelable) event.preventDefault();
      const contact = activeTouch.current === null && event.type === 'touchstart'
        ? event.changedTouches.item(0)
        : Array.from(event.changedTouches).find(touch => touch.identifier === activeTouch.current);
      if (!contact) return;
      activeTouch.current = contact.identifier;
      basket.current = basketAt(surface, contact.clientX);
    };

    function releaseTouch(event: TouchEvent) {
      if (Array.from(event.changedTouches).some(touch => touch.identifier === activeTouch.current)) activeTouch.current = null;
    }

    surface.addEventListener('touchstart', trackTouch, { passive: false });
    surface.addEventListener('touchmove', trackTouch, { passive: false });
    surface.addEventListener('touchend', releaseTouch);
    surface.addEventListener('touchcancel', releaseTouch);
    return () => {
      running.current = false;
      activeTouch.current = null;
      surface.removeEventListener('touchstart', trackTouch);
      surface.removeEventListener('touchmove', trackTouch);
      surface.removeEventListener('touchend', releaseTouch);
      surface.removeEventListener('touchcancel', releaseTouch);
      window.cancelAnimationFrame(frame.current);
    };
  }, []);

  function start() {
    const context = canvas.current?.getContext('2d');
    if (!context || running.current) return;
    const ctx = context;
    let last = performance.now();
    const deadline = last + seconds * 1000;
    let displayedTime = seconds;
    let spawnAt = last + 250;
    let count = 0;
    let items: FallingItem[] = [];
    let mark: CatchMark | null = null;
    running.current = true;
    basket.current = center;
    activeTouch.current = null;
    keys.current.clear();
    setStatus('running');
    setScore(0);
    setTime(seconds);
    canvas.current?.focus({ preventScroll: true });

    function update(now: number) {
      if (!running.current) return;
      const remaining = deadline - now;
      const timeLeft = Math.max(0, Math.ceil(remaining / 1000));
      if (timeLeft !== displayedTime) {
        displayedTime = timeLeft;
        setTime(timeLeft);
      }
      if (remaining <= 0) {
        running.current = false;
        drawField(ctx, basket.current, [], art.current, null, now);
        setStatus('lost');
        return;
      }

      const elapsed = Math.min(50, Math.max(0, now - last)) / 1000;
      last = now;
      const difficulty = 1 - remaining / (seconds * 1000);
      const direction = Number(keys.current.has('ArrowRight')) - Number(keys.current.has('ArrowLeft'));
      basket.current = basketPosition(basket.current + direction * elapsed * 270);
      if (now >= spawnAt) {
        items.push(makeItem(difficulty));
        spawnAt = now + 830 - difficulty * 425;
      }

      const falling: FallingItem[] = [];
      for (const item of items) {
        const previousBottom = item.y + item.size * .38;
        item.y += item.speed * elapsed;
        const bottom = item.y + item.size * .38;
        const crossesBasket = previousBottom < field.basketTop && bottom >= field.basketTop;
        const overlapsBasket = Math.abs(item.x - basket.current) < field.basketWidth / 2 + item.size * .29;
        if (crossesBasket && overlapsBasket) {
          const value = item.kind === 'snow' || item.kind === 'coal' ? -1 : 1;
          count = Math.max(0, count + value);
          setScore(count);
          mark = { x: basket.current, start: now, value };
          if (count >= target) {
            running.current = false;
            setStatus('won');
            onWin();
            return;
          }
        } else if (item.y - item.size / 2 < field.height) falling.push(item);
      }
      items = falling;
      drawField(ctx, basket.current, items, art.current, mark, now);
      frame.current = window.requestAnimationFrame(update);
    }

    frame.current = window.requestAnimationFrame(update);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (running.current) basket.current = basketAt(event.currentTarget, event.clientX);
  }

  function key(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!running.current || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    if (event.type === 'keydown') keys.current.add(event.key);
    else keys.current.delete(event.key);
  }

  return (
    <div className="game gifts-game">
      <h1 id="screen-title" tabIndex={-1}>Подарки</h1>
      <Score label="Очки" score={score} target={target} seconds={time} />
      <div className="gift-board play-surface" data-playing={status === 'running' || undefined}>
        <canvas width={field.width * 2} height={field.height * 2} ref={canvas} tabIndex={0}
          aria-label="Игровое поле. Перемещай коробку пальцем или стрелками."
          onPointerDown={event => {
            if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0 || !running.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            move(event);
          }} onPointerMove={event => {
            if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 1)) move(event);
          }} onKeyDown={key} onKeyUp={key}
          onBlur={() => keys.current.clear()} />
        {(status === 'ready' || status === 'lost') && (
          <div className="game-overlay">
            {status === 'ready' ? <p>Лови подарки. Уголь и снежки отнимают очки.</p> : <p role="status">Время вышло</p>}
            <Action onClick={start} autoFocus={status === 'lost'}>{status === 'ready' ? 'Начать игру' : 'Попробовать снова'}</Action>
          </div>
        )}
      </div>
    </div>
  );
}
