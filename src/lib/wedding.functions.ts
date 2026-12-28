import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { contentSchema, inviteSchema, messageSchema, responseSchema, tokenSchema, validateResponseLimits } from './wedding.schemas';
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
export const sendMessage=createServerFn({method:'POST'}).inputValidator(d=>messageSchema.parse(d)).handler(async({data})=>{const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');const {error}=await db.from('wedding_messages').insert({...data,approved:false});if(error)throw new Error('Não foi possível enviar seu recado.');return {ok:true};});
export const getAdmin=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 setResponseHeader('Cache-Control','no-store');await requireAdmin(context.supabase,context.userId);
 const [wedding,{data:stats,error},{data:messages,error:me}]=await Promise.all([publicWedding(),context.supabase.rpc('wedding_stats'),context.supabase.from('wedding_messages').select('*').order('created_at',{ascending:false}).limit(100)]);if(error||me)throw new Error('Não foi possível carregar o painel.');
 const invites=[];let offset=0;for(;;){const {data,error:ie}=await context.supabase.from('invitations').select('*').order('created_at',{ascending:false}).order('id').range(offset,offset+499);if(ie)throw new Error('Não foi possível carregar convidados.');if(!data.length)break;invites.push(...data);offset+=data.length;}
 return {...wedding,stats:stats as Record<string,number>,invites,messages:messages||[]};
});
export const createInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>inviteSchema.parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {data:invite,error}=await context.supabase.from('invitations').insert(data).select('*').single();if(error)throw new Error('Não foi possível cadastrar.');return invite;});
export const editInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.string().uuid(),invite:inviteSchema}).parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('invitations').update(data.invite).eq('id',data.id);if(error)throw new Error('Não foi possível editar. Verifique os limites já confirmados.');return {ok:true};});
export const deleteInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.string().uuid().parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('invitations').delete().eq('id',data);if(error)throw new Error('Não foi possível excluir.');return {ok:true};});
export const saveContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>contentSchema.parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const {error}=await context.supabase.from('wedding_contents').update({data}).eq('id','main');if(error)throw new Error('Não foi possível salvar.');return {ok:true};});
export const moderateMessage=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.string().uuid(),action:z.enum(['approve','hide','delete'])}).parse(d)).handler(async({data,context})=>{await requireAdmin(context.supabase,context.userId);const query=data.action==='delete'?context.supabase.from('wedding_messages').delete():context.supabase.from('wedding_messages').update({approved:data.action==='approve'});const {error}=await query.eq('id',data.id);if(error)throw new Error('Não foi possível atualizar o recado.');return {ok:true};});
