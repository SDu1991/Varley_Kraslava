/* Языки. Ключ перевода — русская строка, сами переводы лежат в src/i18n/*.json. */
import { store } from '@/game/core/save';
import be from '@/i18n/be.json';
import de from '@/i18n/de.json';
import en from '@/i18n/en.json';
import ltg from '@/i18n/ltg.json';
import lv from '@/i18n/lv.json';
import pl from '@/i18n/pl.json';
import yi from '@/i18n/yi.json';

type Dictionary = Record<string, string>;

export const LANGS: { code: string; name: string; words: Dictionary | null }[] = [
  { code: 'lv', name: 'Latviešu', words: lv },
  { code: 'ltg', name: 'Latgalīšu', words: ltg },
  { code: 'ru', name: 'Русский', words: null },
  { code: 'be', name: 'Беларуская', words: be },
  { code: 'pl', name: 'Polski', words: pl },
  { code: 'yi', name: 'ייִדיש', words: yi },
  { code: 'de', name: 'Deutsch', words: de },
  { code: 'en', name: 'English', words: en },
];
const RUSSIAN = 2;
/** Еврейское письмо: такие строки идут справа налево. */
export const HEBREW = /[\u0590-\u05ff\ufb1d-\ufb4f]/;

/** Язык из сохранения, иначе из настроек браузера, иначе русский. */
function detect() {
  const saved = LANGS.findIndex((l) => l.code === store.lang);
  if (saved >= 0) return saved;
  for (const tag of navigator.languages ?? [navigator.language]) {
    const found = LANGS.findIndex((l) => l.code === tag.split('-')[0]);
    if (found >= 0) return found;
  }
  return RUSSIAN;
}

/** Первый запуск: язык ещё не выбирали. */
export const isFirstLaunch = !LANGS.some((l) => l.code === store.lang);
export let langIndex = detect();
export function setLangIndex(value: number) {
  langIndex = value;
}

export const translate = (text: string): string => LANGS[langIndex].words?.[text] ?? text;
