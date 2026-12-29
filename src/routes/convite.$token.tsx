import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useSuspenseQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, Heart } from 'lucide-react';
import { WeddingSite } from '@/components/wedding/site';
import { invitationQuery, weddingQuery } from '@/lib/wedding.queries';
import { recordVisit,saveResponse,sendMessage } from '@/lib/wedding.functions';
import { messageSchema,responseSchema } from '@/lib/wedding.schemas';
import { photos } from '@/lib/wedding';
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
 if(!opened)return <main className={`cinematic-envelope ${opening?'opening':''}`}><img className="cinematic-backdrop" src={photos[0]} alt="" aria-hidden="true"/><div className="cinematic-shade"/><div className="cinematic-top"><span>E <i>&</i> D</span><p>18 JULHO 2027</p></div><div className="cinematic-center" onAnimationEnd={()=>{if(opening)setOpened(true);}}><p className="cinematic-eyebrow">UM MOMENTO ESPECIAL FOI PREPARADO PARA</p><div className="cinematic-monogram">E<span>&</span>D</div><div className="cinematic-rule"/><p className="cinematic-recipient">{invite.name}</p><p className="cinematic-copy">{invite.kind==='individual'?'Será uma alegria ter você conosco.':'Será uma alegria ter vocês conosco.'}</p><div className="cinematic-signature">Ellen <i>&</i> Deividi</div></div><button className="cinematic-open" disabled={!ready||opening} onClick={()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setOpened(true);else setOpening(true);}}>DESCOBRIR MEU CONVITE <ArrowUpRight size={16}/></button><p className="cinematic-footer">UMA VIDA INTEIRA DE NÓS. E VOCÊ FAZ PARTE DELA.</p></main>;
 return <WeddingSite content={wedding.content} invitation={invite} messages={wedding.messages} onRespond={async(status,companions,children,notes)=>{await respond.mutateAsync({data:responseSchema.parse({token,status,companions,children,notes})});await client.invalidateQueries({queryKey:['invitation',token]});}} onMessage={async(name,text)=>{await message.mutateAsync({data:messageSchema.parse({name,message:text})});}}/>;
}
