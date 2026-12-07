// Пути считаются от папки public. Для сайта в подпапке базовый путь подставляет Vite.
export const questAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const questConfig = {
  codes: {
    // Ровно четыре цифры в кавычках. Кавычки сохраняют начальный ноль.
    first: '0711',
    fourth: '4826',
  },
  memory: {
    question: 'Лэгэнтэй дьиннээх аата?',
    answer: 'Аскалон Павлов',
    // Шесть разных изображений. Заключительные три файла пока содержат кадрирования.
    photos: [
      'quest-assets/memory/photo-1.webp',
      'quest-assets/memory/photo-2.webp',
      'quest-assets/memory/photo-3.webp',
      'quest-assets/memory/photo-4.webp',
      'quest-assets/memory/photo-5.webp',
      'quest-assets/memory/photo-6.webp',
    ],
  },
  // Время одной попытки в секундах и количество очков для победы.
  whack: { seconds: 30, target: 15 },
  gifts: { seconds: 45, target: 15 },
  elf: {
    hero: 'quest-assets/elf/elf-hero.webp',
    // Уменьшенная версия обложки шириной 320 px. Оставь пустой, чтобы везде загружался hero.
    heroMobile: 'quest-assets/elf/elf-hero-mobile.webp',
    regular: 'quest-assets/elf/elf.webp',
    // Можно оставить пустым, тогда для попадания используется обычный эльф.
    hit: 'quest-assets/elf/elf-hit.webp',
  },
  // Текст появляется внутри финального письма после нажатия «Открыть письмо».
  finalHint: 'Холодно.',
};
