export const levels = [
  { id: 1, title: 'Поиск кода', art: 'art/envelope.webp' },
  { id: 2, title: 'Поймай эльфа', art: 'art/bell.webp' },
  { id: 3, title: 'Фотографии', art: 'art/bear.webp' },
  { id: 4, title: 'Зашифрованное слово', art: 'art/train.webp' },
  { id: 5, title: 'Подарки', art: 'art/box-red.webp' },
] as const;

export type LevelId = typeof levels[number]['id'];
export type Progress = { started: boolean; completed: number; memorySolved: boolean; wordSolved: boolean };
export const progressKey = 'new-year-quest-progress-v1';

export function readProgress(): Progress {
  const empty = { started: false, completed: 0, memorySolved: false, wordSolved: false };
  try {
    const stored = JSON.parse(localStorage.getItem(progressKey) ?? '{}');
    const completed = Number.isInteger(stored?.completed) ? Math.min(levels.length, Math.max(0, stored.completed)) : 0;
    return {
      started: stored?.started === true || completed > 0,
      completed,
      memorySolved: completed >= 3 || (completed === 2 && stored?.memorySolved === true),
      wordSolved: completed >= 4 || (completed === 3 && stored?.wordSolved === true),
    };
  } catch {
    return empty;
  }
}

export function saveProgress(progress: Progress) {
  try {
    const saved = readProgress();
    localStorage.setItem(progressKey, JSON.stringify({
      started: progress.started || saved.started,
      completed: Math.max(progress.completed, saved.completed),
      memorySolved: progress.memorySolved || saved.memorySolved,
      wordSolved: progress.wordSolved || saved.wordSolved,
    }));
  } catch {
    // Прохождение остаётся доступным в текущей вкладке.
  }
}
