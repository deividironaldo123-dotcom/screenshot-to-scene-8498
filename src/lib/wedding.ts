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
  venue: 'Espaço Recanto dos Lagos', address: 'Rua Leonardo Pedro Schimidt, 5159 - Macucos, Gaspar - SC, 89114-442', time: '16h', parking: '', gift_url: '', music_url: '',
  dress: 'Não use branco. Pedimos também que chegue no horário para aproveitar a celebração desde o início.',
  lodging: '', beauty: '', children: '',
  extra: 'Confirme sua presença. O convite é pessoal e não permite convidar outras pessoas. Aguarde o momento indicado para a liberação da mesa de doces. Tire muitas fotos e nos marque! A decoração faz parte do sonho dos noivos; pedimos que não retire os itens. Antes de ir, reserve um tempinho para se despedir dos noivos. Evite confusões e comentários negativos, não atrapalhe o fotógrafo e aproveite a festa!',
  story_photo: photos[1] ?? '',
  story_detail_photo: photos[2] ?? '',
  timeline: [] as {title: string; date: string; description: string; photo: string}[],
  schedule: [] as {time: string; title: string}[],
  gallery: photos,
};
export type WeddingContent = typeof initialContent;
export function withContentDefaults(value?: Partial<WeddingContent>): WeddingContent {
  const merged = {...initialContent, ...value};
  return {
    ...merged,
    venue: merged.venue?.trim() ? merged.venue : initialContent.venue,
    address: merged.address?.trim() ? merged.address : initialContent.address,
    time: merged.time?.trim() ? merged.time : initialContent.time,
    dress: merged.dress?.trim() ? merged.dress : initialContent.dress,
    extra: merged.extra?.trim() ? merged.extra : initialContent.extra,
  };
}
export type Invitation = { id: string; name: string; kind: string; adults: number; children: number; status: string; companions: string[]; child_names: string[]; notes: string };
