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
 const {token}=Route.useParams();const {data:invite}=useSuspenseQuery(invitationQuery(token));const {data:wedding}=useSuspenseQuery(weddingQuery);const [opened,setOpened]=useState(false);const [opening,setOpening]=useState(false);const [letterReady,setLetterReady]=useState(false);const [ready,setReady]=useState(false);
 const client=useQueryClient();const visit=useMutation({mutationFn:useServerFn(recordVisit)});const respond=useMutation({mutationFn:useServerFn(saveResponse)});const message=useMutation({mutationFn:useServerFn(sendMessage)});
 useEffect(()=>{setReady(true);visit.mutate({data:token});},[token]);
 if(!invite)return null;
 if(!opened)return <main className={`luxury-invitation ${opening?'is-opening':''}`}><img className="luxury-backdrop" src={photos[0]} alt="" aria-hidden="true"/><div className="luxury-veil"/><div className="luxury-scene"><div className="luxury-envelope"><div className="luxury-envelope-back"/><div className={`luxury-letter ${letterReady?'is-extracted':''}`} onAnimationEnd={(event)=>{if(opening&&event.animationName==='luxury-card-rise'){setOpening(false);setLetterReady(true);}}}><div className="luxury-letter-inner"><span className="luxury-letter-kicker">COM ALEGRIA, CONVIDAMOS</span><div className="luxury-letter-monogram">E <i>&</i> D</div><span className="luxury-letter-line"/><span className="luxury-letter-recipient-label">PARA</span><strong>{invite.name}</strong><p className="luxury-letter-message">Existem pessoas que tornam a nossa caminhada mais especial. Você é uma delas! Queremos compartilhar com você um dos dias mais importantes das nossas vidas.</p><span className="luxury-letter-date">18 DE JULHO DE 2027</span><p className="luxury-letter-welcome">{invite.kind==='individual'?'Será uma alegria ter você conosco.':'Será uma alegria ter vocês conosco.'}</p><span className="luxury-letter-signature">Ellen & Deividi</span></div></div><div className="luxury-envelope-front"/><div className="luxury-envelope-flap"/><img className="luxury-wax-seal" src="/seal-ed.svg" alt="Selo dos noivos com monograma E e D e a data 18 de julho de 2027" /></div></div>{!letterReady?<button className="luxury-open" disabled={!ready||opening} onClick={()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setLetterReady(true);else setOpening(true);}}><span>ABRIR MEU CONVITE</span><ArrowUpRight size={16}/></button>:<button className="luxury-open luxury-next" onClick={()=>setOpened(true)}><span>CONTINUAR PARA O CONVITE</span><ArrowUpRight size={16}/></button>}</main>;
 return <WeddingSite content={wedding.content} invitation={invite} messages={wedding.messages} onRespond={async(status,companions,children,notes)=>{await respond.mutateAsync({data:responseSchema.parse({token,status,companions,children,notes})});await client.invalidateQueries({queryKey:['invitation',token]});}} onMessage={async(name,text,photos)=>{await message.mutateAsync({data:messageSchema.parse({name,message:text,photos})});}}/>;
}
