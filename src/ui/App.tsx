import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from 'lucide-react';
import { levels, readProgress, saveProgress, type LevelId, type Progress } from '../data/progress';
import { questAsset, questConfig } from '../data/quest.config';
import { Action, Star } from './QuestElements';
import { CodeClue } from './levels/Clue';
import Whack from './levels/Whack';
import Memory from './levels/Memory';
import Word from './levels/Word';
import Gifts from './levels/Gifts';

type Screen = 'welcome' | 'route' | 'cleared' | 'final' | LevelId;
const heroElf = questAsset(questConfig.elf.hero);
const portraitSources = questConfig.elf.heroMobile ? `${questAsset(questConfig.elf.heroMobile)} 320w, ${heroElf} 384w` : undefined;
const portraitSizes = '(max-width: 575px) 180px, (max-width: 900px) 230px, 290px';

function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="screen hero" data-enter aria-labelledby="screen-title">
      <div className="wrap">
        <div className="hero-text hero-layout">
          <div className="hero-info">
            <div className="hero-copy">
              <div className="hero-rule" aria-hidden="true"><Star /></div>
              <h1 id="screen-title" tabIndex={-1}>Новогодний <em>квест</em></h1>
              <p className="hero-lead hero__lead">5 испытаний. 1 подарок</p>
            </div>
            <div className="hero-action"><Action className="btn--xl" onClick={onStart}>Начать</Action></div>
          </div>
          <div className="hero-art hero__media" data-visual>
            <div className="portrait-arch" data-moment="cursor-spotlight" data-moment-opts='{"rest":[0.62,0.28],"radius":310,"grid":false}'>
              <img className="portrait-tree" src={questAsset('art/christmas-tree-mobile.webp')} width="380" height="570" alt="" />
              <Star className="portrait-star portrait-star-top" />
              <Star className="portrait-star portrait-star-left" />
              <Star className="portrait-star portrait-star-right" />
            </div>
            <img className="portrait-elf" src={heroElf} srcSet={portraitSources} sizes={portraitSizes}
              width="384" height="780" alt="Новогодний эльф" fetchPriority="high" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Route({ completed, onOpen }: { completed: number; onOpen: (level: LevelId) => void }) {
  return (
    <section className="screen route screen-in" aria-labelledby="screen-title">
      <div className="wrap route-layout">
        <header className="route-heading">
          <Star className="route-star" />
          <h1 id="screen-title" tabIndex={-1}>Маршрут</h1>
          <p aria-live="polite">Пройдено {completed} из {levels.length}</p>
          <img className="route-tree" src={questAsset('art/christmas-tree-mobile.webp')} width="380" height="570" alt="" decoding="async" />
        </header>
        <ol className="route-list" aria-label="Уровни квеста">
          {levels.map(({ id, title, art }) => {
            const status = id <= completed ? 'done' : id === completed + 1 ? 'current' : 'locked';
            return (
              <li key={id} data-state={status}>
                <button type="button" className="route-step" disabled={status !== 'current'} onClick={() => onOpen(id)}
                  aria-current={status === 'current' ? 'step' : undefined}
                  aria-label={`${id}. ${title}${status === 'locked' ? ', закрыто' : status === 'done' ? ', пройдено' : ''}`}>
                  <span className="route-index">{id}</span>
                  <img src={questAsset(art)} width="48" height="48" alt="" draggable={false} />
                  <span className="route-name">{title}</span>
                  <span className="route-status" aria-hidden="true">
                    {status === 'done' ? <Check /> : status === 'locked' ? <LockKeyhole /> : <ArrowRight />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function LevelHeader({ level, cleared, onRoute }: { level: LevelId; cleared?: boolean; onRoute: () => void }) {
  return (
    <header className="level-header">
      <button type="button" className="back-button" onClick={onRoute} aria-label="К маршруту"><ArrowLeft size={21} /></button>
      <ol className="level-track" aria-label={`${cleared ? 'Пройдено' : 'Уровень'} ${level} из ${levels.length}`}>
        {levels.map(({ id }) => <li key={id} data-state={id < level ? 'done' : id === level ? (cleared ? 'done' : 'current') : 'locked'} aria-hidden="true" />)}
      </ol>
    </header>
  );
}

function LevelCleared({ level, onNext, onRoute }: { level: typeof levels[number]; onNext: () => void; onRoute: () => void }) {
  return (
    <section className="screen level level-cleared screen-in" aria-labelledby="screen-title">
      <LevelHeader level={level.id} cleared onRoute={onRoute} />
      <div className="level-body">
        <div className="clear-content">
          <div className="clear-art" aria-hidden="true">
            <Star className="clear-spark clear-spark-left" />
            <img src={questAsset(level.art)} width="240" height="240" alt="" />
            <Star className="clear-spark clear-spark-right" />
          </div>
          <h1 id="screen-title" tabIndex={-1}>Уровень пройден</h1>
          <Action onClick={onNext}>Следующий уровень</Action>
        </div>
      </div>
    </section>
  );
}

const confetti = Array.from({ length: 34 }, (_, index) => ({
  '--x': `${(index * 47 + 3) % 100}%`,
  '--delay': `${(index % 9) * 74}ms`,
  '--drift': `${(index % 2 ? 1 : -1) * (18 + index * 2)}px`,
  '--turn': `${225 + index * 23}deg`,
  '--size': `${4 + (index % 4) * 2}px`,
}) as CSSProperties);

function Finale({ celebrate }: { celebrate: boolean }) {
  const [opened, setOpened] = useState(false);
  const hint = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (opened) hint.current?.focus();
  }, [opened]);

  return (
    <section className="screen finale screen-in" aria-labelledby="screen-title">
      {celebrate && <div className="confetti" aria-hidden="true">{confetti.map((style, index) => <i key={index} style={style} />)}</div>}
      <div className="wrap finale-inner">
        <div className="finale-portrait">
          <Star className="finale-star" />
          <img src={heroElf} srcSet={portraitSources} sizes={portraitSizes} width="384" height="780" alt="Новогодний эльф" />
        </div>
        <h1 id="screen-title" tabIndex={-1}>Ты справилась!</h1>
        {questConfig.finalHint.trim() && (
          <div className="finale-letter">
            {opened ? <p className="final-hint" ref={hint} tabIndex={-1}>{questConfig.finalHint}</p> : (
              <Action className="letter-action" onClick={() => setOpened(true)}>
                <span><img src={questAsset('art/envelope.webp')} width="32" height="32" alt="" />Открыть письмо</span>
              </Action>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [progress, setProgress] = useState(readProgress);
  const [screen, setScreen] = useState<Screen>(() => progress.completed === levels.length ? 'final' : progress.started ? 'route' : 'welcome');
  const [celebrate, setCelebrate] = useState(false);
  const currentProgress = useRef(progress);
  const lastScreen = useRef(screen);
  const nextLevel = levels[progress.completed];

  useLayoutEffect(() => {
    if (lastScreen.current === screen) return;
    lastScreen.current = screen;
    window.scrollTo(0, 0);
    document.getElementById('screen-title')?.focus({ preventScroll: true });
  }, [screen]);

  function record(changes: Partial<Progress>) {
    const next = { ...currentProgress.current, ...changes };
    currentProgress.current = next;
    saveProgress(next);
    setProgress(next);
  }

  function open(level: LevelId) {
    if (level === currentProgress.current.completed + 1) setScreen(level);
  }

  function complete(level: LevelId) {
    if (level !== currentProgress.current.completed + 1) return;
    record({ completed: level });
    if (level === levels.length) {
      setCelebrate(true);
      setScreen('final');
    } else if (level === 2) {
      window.setTimeout(() => setScreen(current => current === level ? 'cleared' : current), 220);
    } else setScreen('cleared');
  }

  return (
    <>
      <a className="skip-link" href="#top">К содержанию</a>
      <main id="top" tabIndex={-1}>
        {screen === 'welcome' && <Hero onStart={() => { record({ started: true }); setScreen('route'); }} />}
        {screen === 'route' && <Route completed={progress.completed} onOpen={open} />}
        {screen === 'cleared' && <LevelCleared level={levels[progress.completed - 1]} onNext={() => open(nextLevel.id)} onRoute={() => setScreen('route')} />}
        {screen === 'final' && <Finale celebrate={celebrate} />}
        {typeof screen === 'number' && (
          <section key={screen} className="screen level screen-in" data-level={screen} aria-labelledby="screen-title">
            <LevelHeader level={screen} onRoute={() => setScreen('route')} />
            <div className="level-body">
              {screen === 1 && <CodeClue word="ВОНЯЕТ" code={questConfig.codes.first} onSuccess={() => complete(1)} />}
              {screen === 2 && <Whack onWin={() => complete(2)} />}
              {screen === 3 && <Memory solved={progress.memorySolved} onSolved={() => record({ memorySolved: true })} onWin={() => complete(3)} />}
              {screen === 4 && <Word solved={progress.wordSolved} onSolved={() => record({ wordSolved: true })} onWin={() => complete(4)} />}
              {screen === 5 && <Gifts onWin={() => complete(5)} />}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
