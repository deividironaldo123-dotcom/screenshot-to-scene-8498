import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useSuspenseQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, Heart } from 'lucide-react';
import { WeddingSite } from '@/components/wedding/site';
import { invitationQuery, weddingQuery } from '@/lib/wedding.queries';
import { recordVisit,saveResponse,sendMessage } from '@/lib/wedding.functions';
import { messageSchema,responseSchema } from '@/lib/wedding.schemas';
export const Route=createFileRoute('/convite/$token')({
 head:()=>({meta:[{title:'Um convite especial — Deividi & Ellen'},{name:'robots',content:'noindex,nofollow'},{name:'referrer',content:'no-referrer'},{name:'description',content:'Preparamos algo especial para você.'},{property:'og:title',content:'Deividi & Ellen — Um convite especial'},{property:'og:description',content:'18 de julho de 2027. Um convite feito com amor.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 loader:async({context,params})=>{const [invite]=await Promise.all([context.queryClient.fetchQuery(invitationQuery(params.token)),context.queryClient.ensureQueryData(weddingQuery)]);if(!invite)throw notFound();},
 notFoundComponent:()=> <div className="admin-login"><Heart/><h1>Um convite especial</h1><p>Não encontramos este convite. Confira o link enviado pelos noivos.</p><Link to="/" className="button">CONHECER NOSSO CASAMENTO</Link></div>,
 errorComponent:()=> <div className="admin-login"><h1>O convite já volta</h1><p>Atualize a página para tentar novamente.</p></div>,component:InvitationPage,
});
function InvitationPage(){
 const {token}=Route.useParams();const {data:invite}=useSuspenseQuery(invitationQuery(token));const {data:wedding}=useSuspenseQuery(weddingQuery);const [opened,setOpened]=useState(false);const [opening,setOpening]=useState(false);const [ready,setReady]=useState(false);
 const client=useQueryClient();const visit=useMutation({mutationFn:useServerFn(recordVisit)});const respond=useMutation({mutationFn:useServerFn(saveResponse)});const message=useMutation({mutationFn:useServerFn(sendMessage)});
 useEffect(()=>{setReady(true);visit.mutate({data:token});},[token]);
 if(!invite)return null;
 if(!opened)return <main className={`envelope-page ${opening?'opening':''}`}><div className="envelope-top"><span>D & E</span><p>18 · 07 · 2027</p></div><p className="eyebrow">COM AMOR, ESPECIALMENTE PARA VOCÊ</p><div className="envelope" onAnimationEnd={()=>{if(opening)setOpened(true);}}><div className="envelope-flap"/><div className="envelope-card"><Heart size={22} strokeWidth={1}/><p>Com muito carinho, preparamos<br/>algo especial para você.</p><h1>{invite.name}</h1><p>{invite.kind==='individual'?'Será uma alegria ter você conosco!':'Será uma alegria ter vocês conosco!'}</p><div className="envelope-signature">Deividi <em>&</em> Ellen</div></div><span className="wax-seal">D&E</span></div><button className="button" disabled={!ready||opening} onClick={()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setOpened(true);else setOpening(true);}}>ABRIR MEU CONVITE <ArrowUpRight size={16}/></button><p className="subtle-note">Uma vida inteira de nós. E você faz parte dela.</p></main>;
 return <WeddingSite content={wedding.content} invitation={invite} messages={wedding.messages} onRespond={async(status,companions,children,notes)=>{await respond.mutateAsync({data:responseSchema.parse({token,status,companions,children,notes})});await client.invalidateQueries({queryKey:['invitation',token]});}} onMessage={async(name,text)=>{await message.mutateAsync({data:messageSchema.parse({name,message:text})});}}/>;
}
