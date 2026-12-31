import { z } from 'zod';
const name=z.string().trim().min(1).max(100);
export const tokenSchema=z.string().regex(/^[a-f0-9]{64}$/);
export const responseSchema=z.object({token:tokenSchema,status:z.enum(['yes','no']),companions:z.array(name).max(29),children:z.array(name).max(30),notes:z.string().trim().max(1000)});
export const messageSchema=z.object({name,message:z.string().trim().min(2).max(2000),photos:z.array(z.string().regex(/^[a-f0-9-]{36}\.(jpg|png|webp)$/)).max(4).default([])});
export const inviteSchema=z.object({name,kind:z.enum(['individual','casal','familia','grupo']),adults:z.number().int().min(1).max(30),children:z.number().int().min(0).max(30)});
const mediaUrl=z.string().max(2000).refine(v=>!v || v.startsWith('/__l5e/assets-v1/') || /^storage:[a-f0-9-]{36}\.(jpg|jpeg|png|webp|mp3|m4a|ogg)$/.test(v) || (()=>{try{return new URL(v).protocol==='https:';}catch{return false;}})(),'Use um endereço HTTPS válido.');
const text=z.string().max(5000);
export const contentSchema=z.object({welcome:text,story:text,story_photo:mediaUrl.default(''),story_detail_photo:mediaUrl.default(''),venue:text,address:text,time:text,parking:text,gift_url:z.string().max(2000).refine(v=>!v || (()=>{try{return new URL(v).protocol==='https:';}catch{return false;}})(),'Use um endereço HTTPS válido.'),music_url:mediaUrl,dress:text,lodging:text,beauty:text,children:text,extra:text,timeline:z.array(z.object({title:text,date:text,description:text,photo:mediaUrl})).max(30),schedule:z.array(z.object({time:text,title:text})).max(30),gallery:z.array(mediaUrl).max(500)});
export function validateResponseLimits(input:z.infer<typeof responseSchema>,invite:{adults:number;children:number}){
 if(input.status==='yes'&&(input.companions.length>invite.adults-1||input.children.length>invite.children)) throw new Error('Limite de pessoas do convite excedido.');
 return {status:input.status,companions:input.status==='yes'?input.companions:[],child_names:input.status==='yes'?input.children:[],notes:input.notes};
}
export function safeCsvCell(value:unknown){const s=String(value??'');return '"'+(/^[=+\-@\t\r]/.test(s)?"'"+s:s).replaceAll('"','""')+'"';}

export const listSchema=z.object({q:z.string().max(100).default(''),status:z.string().max(20).default(''),kind:z.string().max(20).default(''),min:z.number().int().min(0).max(60).default(0),date:z.string().max(10).default(''),offset:z.number().int().min(0).default(0)});
