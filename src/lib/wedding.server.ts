import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { initialContent, withContentDefaults, type WeddingContent } from './wedding';
export function publicClient(){
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 return createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
}
export async function publicWedding(){const db=publicClient();const [{data,error},{data:messages,error:me}]=await Promise.all([db.from('wedding_contents').select('data').eq('id','main').single(),db.from('wedding_messages').select('id,name,message,photos,created_at').eq('approved',true).order('created_at',{ascending:false}).limit(30)]);if(error||me)throw new Error('Não foi possível carregar o convite.');const content=withContentDefaults(data?.data as Partial<WeddingContent>||{}); const resolve=async(url:string)=>{if(!url.startsWith('storage:'))return url; const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {data,error}=await supabaseAdmin.storage.from('wedding-media').createSignedUrl(url.slice(8),3600);if(error)throw new Error('Não foi possível carregar a fotografia.');return data.signedUrl;}; content.gallery=[];for(const url of withContentDefaults(data?.data as Partial<WeddingContent>||{}).gallery)content.gallery.push(await resolve(url));content.music_url=await resolve(content.music_url);content.timeline=await Promise.all(content.timeline.map(async item=>({...item,photo:await resolve(item.photo)})));return {content,messages:await resolveMessagePhotos(messages||[])};}
export async function requireAdmin(db:ReturnType<typeof publicClient>,userId:string){const {data,error}=await db.rpc('has_role',{_user_id:userId,_role:'admin'});if(error||!data)throw new Error('Acesso exclusivo dos noivos.');}

export async function resolveMessagePhotos<T extends {photos:string[]}>(rows:T[]){
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const output:(T & {photo_urls:string[]})[]=[];
 for(const row of rows){const photo_urls:string[]=[];for(const path of row.photos){if(!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(path))continue;const {data,error}=await supabaseAdmin.storage.from('message-photos').createSignedUrl(path,3600);if(!error)photo_urls.push(data.signedUrl);}output.push({...row,photo_urls});}return output;
}
export async function publicMessages(offset:number){const {data,error}=await publicClient().from('wedding_messages').select('id,name,message,photos,created_at').eq('approved',true).order('created_at',{ascending:false}).order('id').range(offset,offset+29);if(error)throw new Error('Não foi possível carregar os recados.');return resolveMessagePhotos(data||[]);}
