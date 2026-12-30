/** Звёзды буквами: три из трёх — «★★★». */
export const stars = (got: number, of = 3) => '★'.repeat(got) + '☆'.repeat(Math.max(0, of - got));
/** 75 секунд — «1:15». */
export const clock = (ticks: number) => {
  const seconds = Math.floor(ticks / 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
