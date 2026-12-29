import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { weddingQuery } from '@/lib/wedding.queries';
import { sendMessage,uploadMessagePhoto } from '@/lib/wedding.functions';
import { messageSchema } from '@/lib/wedding.schemas';
import { WeddingSite } from '@/components/wedding/site';
export const Route = createFileRoute('/')({
 head:()=>({meta:[{title:'Ellen & Deividi — 18 de julho de 2027'},{name:'description',content:'Uma vida inteira de nós. Celebre o casamento de Ellen e Deividi em 18 de julho de 2027.'},{property:'og:title',content:'Ellen & Deividi — Nosso casamento'},{property:'og:description',content:'Um convite feito com amor. 18 de julho de 2027.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 loader:({context})=>context.queryClient.ensureQueryData(weddingQuery),
 errorComponent:()=> <div className="admin-login"><h1>Nosso convite já volta</h1><p>Não foi possível carregar. Atualize a página para tentar novamente.</p></div>,
 notFoundComponent:()=> <p>Convite não encontrado.</p>,
 component:Home,
});

function Home(){const {data}=useSuspenseQuery(weddingQuery);const send=useMutation({mutationFn:useServerFn(sendMessage)});return <WeddingSite content={data.content} messages={data.messages} onMessage={async(name,message,file)=>{let image_url='';if(file){const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));image_url=(await uploadMessagePhoto({data:{mime:file.type as 'image/jpeg'|'image/png'|'image/webp',base64:btoa(binary)}})).path;}await send.mutateAsync({data:messageSchema.parse({name,message,image_url:image_url?`storage:${image_url}`:''})});}}/>;}
