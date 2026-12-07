import { useEffect, useRef, useState } from 'react';
import { questAsset, questConfig } from '../../data/quest.config';
import { Action, Score, Star } from '../QuestElements';

const { seconds, target } = questConfig.whack;
const elf = questAsset(questConfig.elf.regular);
const hitElf = questConfig.elf.hit ? questAsset(questConfig.elf.hit) : elf;
const holes = Array.from({ length: 9 }, (_, index) => index);

type Round = {
  deadline: number;
  score: number;
  hole: number | null;
  previous: number;
  cycle: number;
  clock: number;
};

function stopRound(round: Round | null) {
  if (!round) return;
  window.clearTimeout(round.cycle);
  window.clearInterval(round.clock);
}

function playClick(context: AudioContext) {
  const now = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(740, now);
  tone.frequency.exponentialRampToValueAtTime(240, now + 0.045);
  volume.gain.setValueAtTime(0.001, now);
  volume.gain.linearRampToValueAtTime(0.11, now + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  tone.connect(volume).connect(context.destination);
  tone.onended = () => { tone.disconnect(); volume.disconnect(); };
  tone.start(now);
  tone.stop(now + 0.062);
}

export default function Whack({ onWin }: { onWin: () => void }) {
  const [status, setStatus] = useState<'ready' | 'running' | 'lost' | 'won'>('ready');
  const [time, setTime] = useState(seconds);
  const [score, setScore] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [hit, setHit] = useState<number | null>(null);
  const [hitAvailable, setHitAvailable] = useState(hitElf !== elf);
  const round = useRef<Round | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    new Image().src = elf;
    const image = new Image();
    if (hitElf !== elf) {
      image.onerror = () => setHitAvailable(false);
      image.src = hitElf;
    }
    return () => {
      image.onerror = null;
      stopRound(round.current);
      round.current = null;
      const context = audio.current;
      audio.current = null;
      if (context) void context.close().catch(() => undefined);
    };
  }, []);

  function finish(won: boolean) {
    stopRound(round.current);
    round.current = null;
    setActive(null);
    if (won) {
      setStatus('won');
      onWin();
    } else {
      setTime(0);
      setHit(null);
      setStatus('lost');
    }
  }

  function showElf(attempt: Round) {
    if (round.current !== attempt) return;
    const remaining = attempt.deadline - performance.now();
    if (remaining <= 0) {
      finish(false);
      return;
    }

    const difficulty = 1 - remaining / (seconds * 1000);
    let next = Math.floor(Math.random() * (attempt.previous === -1 ? 9 : 8));
    if (attempt.previous !== -1 && next >= attempt.previous) next += 1;
    attempt.hole = next;
    attempt.previous = next;
    setHit(null);
    setActive(next);
    attempt.cycle = window.setTimeout(() => {
      attempt.hole = null;
      setActive(null);
      attempt.cycle = window.setTimeout(() => showElf(attempt), 270 - 110 * difficulty);
    }, 1040 - 550 * difficulty);
  }

  function start() {
    if (round.current) return;
    const attempt: Round = { deadline: performance.now() + seconds * 1000, score: 0, hole: null, previous: -1, cycle: 0, clock: 0 };
    round.current = attempt;
    setScore(0);
    setTime(seconds);
    setStatus('running');
    board.current?.focus({ preventScroll: true });
    attempt.cycle = window.setTimeout(() => showElf(attempt), 320);
    attempt.clock = window.setInterval(() => {
      const remaining = Math.ceil((attempt.deadline - performance.now()) / 1000);
      if (remaining <= 0) finish(false);
      else setTime(remaining);
    }, 80);
  }

  function strike(index: number) {
    const attempt = round.current;
    if (!attempt || attempt.hole !== index) return;
    if (performance.now() >= attempt.deadline) {
      finish(false);
      return;
    }
    attempt.hole = null;
    window.clearTimeout(attempt.cycle);
    attempt.score += 1;
    setScore(attempt.score);
    setHit(index);
    setActive(null);
    try {
      const context = audio.current ??= new AudioContext();
      if (context.state === 'running') playClick(context);
      else void context.resume().then(() => {
        if (audio.current === context) playClick(context);
      }).catch(() => undefined);
    } catch {
      // Звук не влияет на игру в браузерах, где Web Audio недоступен.
    }
    if (attempt.score >= target) finish(true);
    else attempt.cycle = window.setTimeout(() => showElf(attempt), 300);
  }

  return (
    <div className="game whack-game">
      <h1 id="screen-title" tabIndex={-1}>Поймай эльфа</h1>
      <Score label="Попадания" score={score} target={target} seconds={time} />
      <div className="whack-board play-surface" ref={board} tabIndex={-1} role="group" aria-label="Девять отверстий">
        {holes.map(index => (
          <div className="elf-hole" key={index} data-hit={index === hit || undefined}>
            <div className="elf-window">
              <button type="button" className="elf-target" data-peek={index === active || index === hit || undefined}
                disabled={index !== active} aria-label={`Эльф, отверстие ${index + 1}`} onClick={() => strike(index)}>
                <img src={index === hit && hitAvailable ? hitElf : elf} width="224" height="250" alt="" draggable={false} />
              </button>
            </div>
            {index === hit && <Star className="hit-star" />}
          </div>
        ))}
        {(status === 'ready' || status === 'lost') && (
          <div className="game-overlay">
            {status === 'lost' && <p role="status">Время вышло</p>}
            <Action onClick={start} autoFocus={status === 'lost'}>{status === 'ready' ? 'Начать игру' : 'Попробовать снова'}</Action>
          </div>
        )}
      </div>
    </div>
  );
}
