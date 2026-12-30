/* Картинки, которые не нарисованы кодом. */
import pharmacyUrl from '@/assets/images/pharmacy.png';
import pharmacyWinterUrl from '@/assets/images/pharmacy-winter.png';
import catholicChurchUrl from '@/assets/images/catholic-church.png';
import orthodoxChurchUrl from '@/assets/images/orthodox-church.png';
import daugavaUrl from '@/assets/images/daugava.png';
import fountainUrl from '@/assets/images/fountain.png';
import palaceUrl from '@/assets/images/palace.png';

export const IMAGES = {
  pharmacy: pharmacyUrl,
  pharmacyWinter: pharmacyWinterUrl,
  catholicChurch: catholicChurchUrl,
  orthodoxChurch: orthodoxChurchUrl,
  daugava: daugavaUrl,
  fountain: fountainUrl,
  palace: palaceUrl,
};

const pending: Promise<void>[] = [];

export function loadImage(url: string) {
  const image = new Image();
  pending.push(
    new Promise((done) => {
      image.addEventListener('load', () => done());
      image.addEventListener('error', () => done()); // без одной картинки играть всё равно можно
    }),
  );
  image.src = url;
  return image;
}
/** Все картинки загружены. */
export const imagesReady = () => Promise.all(pending);
