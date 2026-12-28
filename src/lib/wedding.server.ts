import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { initialContent, type WeddingContent } from './wedding';
export function publicClient(){
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 return createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
}
export async function publicWedding(){const db=publicClient();const [{data,error},{data:messages,error:me}]=await Promise.all([db.from('wedding_contents').select('data').eq('id','main').single(),db.from('wedding_messages').select('id,name,message').eq('approved',true).order('created_at',{ascending:false}).limit(30)]);if(error||me)throw new Error('Não foi possível carregar o convite.');return {content:{...initialContent,...(data?.data as Partial<WeddingContent>||{})},messages:messages||[]};}
export async function requireAdmin(db:ReturnType<typeof publicClient>,userId:string){const {data,error}=await db.rpc('has_role',{_user_id:userId,_role:'admin'});if(error||!data)throw new Error('Acesso exclusivo dos noivos.');}
