import cover from '@/assets/cover.asset.json';
import portrait from '@/assets/portrait.asset.json';
import moment from '@/assets/moment.asset.json';
export const photos = [cover.url, portrait.url, moment.url];
export const weddingDate = '2027-07-18T00:00:00-03:00';
export function countdown(now: number) {
  const seconds = Math.max(0, Math.floor((new Date(weddingDate).getTime() - now) / 1000));
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}
export const initialContent = {
  welcome: 'Estamos preparando tudo com muito carinho para curtirmos cada momento com nossos amigos e familiares queridos!',
  story: 'Histórias de amor existem, e, às vezes, nem nós mesmos acreditamos todo o tempo que já estamos juntos. Porém, o brilho intenso e apaixonado dos nossos olhares nos faz lembrar o porquê de chegarmos até aqui sem sentir tanto o tempo passar. Vamos nos casar!',
  venue: '', address: '', time: '', parking: '', gift_url: '', music_url: '',
  dress: '', lodging: '', beauty: '', children: '', extra: '',
  timeline: [] as {title: string; date: string; description: string; photo: string}[],
  schedule: [] as {time: string; title: string}[],
  gallery: photos,
};
export type WeddingContent = typeof initialContent;
export type Invitation = { id: string; name: string; kind: string; adults: number; children: number; status: string; companions: string[]; child_names: string[]; notes: string };
