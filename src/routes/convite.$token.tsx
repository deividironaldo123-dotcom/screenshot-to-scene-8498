import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useSuspenseQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Heart } from 'lucide-react';
import { WeddingSite } from '@/components/wedding/site';
import { InvitationExperience } from '@/components/wedding/invitation-experience';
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
 const {token}=Route.useParams();const {data:invite}=useSuspenseQuery(invitationQuery(token));const {data:wedding}=useSuspenseQuery(weddingQuery);const [continued,setContinued]=useState(false);const [musicStarted,setMusicStarted]=useState(false);const audioRef=useRef<HTMLAudioElement>(null);
 const client=useQueryClient();const visit=useMutation({mutationFn:useServerFn(recordVisit)});const respond=useMutation({mutationFn:useServerFn(saveResponse)});const message=useMutation({mutationFn:useServerFn(sendMessage)});
 useEffect(()=>{visit.mutate({data:token});},[token]);
 if(!invite)return null;
 const continueToSite=async()=>{const player=audioRef.current;if(player&&wedding.content.music_url){player.volume=0.5;try{await player.play();setMusicStarted(true);}catch{setMusicStarted(false);}}setContinued(true);};
 return <><audio ref={audioRef} src={wedding.content.music_url||undefined} loop preload="auto" />{!continued?<InvitationExperience invitation={invite} onContinue={continueToSite}/>:<WeddingSite content={wedding.content} invitation={invite} messages={wedding.messages} audioElement={audioRef.current} initialMusicPlaying={musicStarted} onRespond={async(status,companions,children,notes)=>{await respond.mutateAsync({data:responseSchema.parse({token,status,companions,children,notes})});await client.invalidateQueries({queryKey:['invitation',token]});}} onMessage={async(name,text,photos)=>{await message.mutateAsync({data:messageSchema.parse({name,message:text,photos})});}}/>}</>;
}
