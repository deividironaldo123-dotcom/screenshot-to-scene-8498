import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { contentSchema, inviteSchema, messageSchema, responseSchema, tokenSchema, validateResponseLimits, listSchema } from './wedding.schemas';
import { publicWedding, requireAdmin } from './wedding.server';
export const getWedding=createServerFn({method:'GET'}).handler(async()=>publicWedding());
export const getInvitation=createServerFn({method:'GET'}).inputValidator((d)=>z.string().parse(d)).handler(async({data:token})=>{
 setResponseHeader('Cache-Control','no-store');setResponseHeader('Referrer-Policy','no-referrer');
 if(!tokenSchema.safeParse(token).success)return null;
 const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');
 const {data,error}=await db.from('invitations').select('id,name,kind,adults,children,status,companions,child_names,notes').eq('token',token).maybeSingle();if(error)throw new Error('Não foi possível carregar o convite.');return data;
});
export const recordVisit=createServerFn({method:'POST'}).inputValidator(d=>tokenSchema.parse(d)).handler(async({data})=>{const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');const {error}=await db.rpc('visit_invitation',{invite_token:data});if(error)throw new Error('Não foi possível registrar a visita.');return {ok:true};});
export const saveResponse=createServerFn({method:'POST'}).inputValidator(d=>responseSchema.parse(d)).handler(async({data})=>{
 const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');const {data:invite,error}=await db.from('invitations').select('id,adults,children').eq('token',data.token).maybeSingle();if(error||!invite)throw new Error('Convite inválido.');
 const response=validateResponseLimits(data,invite);const {error:saveError}=await db.from('invitations').update({...response,responded_at:new Date().toISOString()}).eq('id',invite.id);if(saveError)throw new Error('Não foi possível salvar sua resposta.');return {ok:true};
});
export const uploadMessagePhoto=createServerFn({method:'POST'}).inputValidator(d=>z.object({mime:z.enum(['image/jpeg','image/png','image/webp']),base64:z.string().min(1).max(7_000_000)}).parse(d)).handler(async({data})=>{
 const bytes=Uint8Array.from(atob(data.base64),c=>c.charCodeAt(0));if(bytes.byteLength>5*1024*1024)throw new Error('A foto deve ter até 5 MB.');
 const ext=data.mime==='image/jpeg'?'jpg':data.mime==='image/png'?'png':'webp';const path=`messages/${crypto.randomUUID()}.${ext}`;
 const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');const {error}=await db.storage.from('wedding-media').upload(path,bytes,{contentType:data.mime,upsert:false});if(error)throw new Error('Não foi possível enviar a foto.');return {path};
});
export const sendMessage=createServerFn({method:'POST'}).inputValidator(d=>messageSchema.parse(d)).handler(async({data})=>{const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');const {error}=await db.from('wedding_messages').insert({...data,approved:true});if(error)throw new Error('Não foi possível enviar seu recado.');return {ok:true};});
export const getAdmin=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');await requireAdmin(context.supabase,context.userId);
 const [wedding,{data:stats,error},{data:messages,error:me}]=await Promise.all([publicWedding(),context.supabase.rpc('wedding_stats'),context.supabase.from('wedding_messages').select('*').order('created_at',{ascending:false}).limit(100)]);if(error||me)throw new Error('Não foi possível carregar o painel.');
 const {data:raw,error:ce}=await context.supabase.from('wedding_contents').select('data').eq('id','main').single();if(ce)throw new Error('Não foi possível carregar os textos.');
 const adminMessages=await Promise.all((messages||[]).map(async m=>({...m,image_url:m.image_url?.startsWith('storage:')?(await context.supabase.storage.from('wedding-media').createSignedUrl(m.image_url.slice(8),3600)).data?.signedUrl||'':m.image_url||''})));return {...wedding,rawContent:raw.data,stats:stats as Record<string,number>,messages:adminMessages};
});
export const createInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>inviteSchema.parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {data:invite,error}=await context.supabase.from('invitations').insert(data).select('*').single();if(error)throw new Error('Não foi possível cadastrar.');return invite;});
export const editInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.string().uuid(),invite:inviteSchema}).parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('invitations').update(data.invite).eq('id',data.id);if(error)throw new Error('Não foi possível editar. Verifique os limites já confirmados.');return {ok:true};});
export const deleteInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.string().uuid().parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('invitations').delete().eq('id',data);if(error)throw new Error('Não foi possível excluir.');return {ok:true};});
export const saveContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>contentSchema.parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('wedding_contents').update({data}).eq('id','main');if(error)throw new Error('Não foi possível salvar.');return {ok:true};});
export const moderateMessage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.string().uuid(),action:z.enum(['approve','hide','delete'])}).parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const query=data.action==='delete'?context.supabase.from('wedding_messages').delete():context.supabase.from('wedding_messages').update({approved:data.action==='approve'});const {data:row,error:readError}=await context.supabase.from('wedding_messages').select('image_url').eq('id',data.id).maybeSingle();if(readError)throw new Error('Não foi possível localizar o recado.');
 const {error}=await query.eq('id',data.id);if(error)throw new Error('Não foi possível atualizar o recado.');
 if(data.action==='delete'&&row?.image_url?.startsWith('storage:'))await context.supabase.storage.from('wedding-media').remove([row.image_url.slice(8)]);
 return {ok:true};});

export const listInvitations=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>listSchema.parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);let query=context.supabase.from('invitations').select('*',{count:'exact'});if(data.q)query=query.ilike('name',`%${data.q.replaceAll('%','').replaceAll('_','')}%`);if(['yes','no','pending'].includes(data.status))query=query.eq('status',data.status);if(['individual','casal','familia','grupo'].includes(data.kind))query=query.eq('kind',data.kind);if(data.min)query=query.gte('adults',data.min+1);if(/^\d{4}-\d{2}-\d{2}$/.test(data.date))query=query.gte('responded_at',`${data.date}T00:00:00-03:00`).lte('responded_at',`${data.date}T23:59:59-03:00`);const {data:rows,count,error}=await query.order('created_at',{ascending:false}).order('id').range(data.offset,data.offset+49);if(error)throw new Error('Não foi possível carregar os convidados.');return {rows:rows||[],count:count||0};});
