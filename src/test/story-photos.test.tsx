import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRootRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router';
import { describe, expect, it, vi } from 'vitest';
import { initialContent, withContentDefaults } from '@/lib/wedding';
import { WeddingSite } from '@/components/wedding/site';
import { contentSchema } from '@/lib/wedding.schemas';

const mocks=vi.hoisted(()=>({save:vi.fn(async()=>({ok:true})),upload:vi.fn(async()=>({error:null}))}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock('@/lib/wedding.functions',()=>({saveContent:mocks.save,getAdmin:async()=>({rawContent:{},stats:{},messages:[]}),listInvitations:vi.fn(),createInvitation:vi.fn(),editInvitation:vi.fn(),deleteInvitation:vi.fn(),moderateMessage:vi.fn(),uploadMessagePhoto:vi.fn(),getMessagePage:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{auth:{getUser:async()=>({data:{user:{id:'test'}}})},storage:{from:()=>({upload:mocks.upload,createSignedUrl:async()=>({data:{signedUrl:'https://example.com/preview.jpg'}})})}}}));
vi.mock('@/lib/gallery-import',()=>({importGallery:vi.fn()}));

async function admin(){
 const {Route}=await import('@/routes/admin');
 const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
 const root=createRootRoute({component:()=> <QueryClientProvider client={client}><Outlet/></QueryClientProvider>});
 const router=createRouter({routeTree:root.addChildren([Route.update({id:'/admin',path:'/admin',getParentRoute:()=>root} as never)]),history:createMemoryHistory({initialEntries:['/admin?tab=conteudo']}),context:{queryClient:client}});
 await act(async()=>{render(<RouterProvider router={router}/>);});
 await screen.findByRole('heading',{name:'Fotos dos quadros da página 2'});
}

describe('Fotos de Nossa história',()=>{
 it('mostra as duas fotos escolhidas na página Nossa história',async()=>{
  const client=new QueryClient();
  const root=createRootRoute({component:()=> <QueryClientProvider client={client}><WeddingSite content={{...initialContent,story_photo:'https://example.com/main.jpg',story_detail_photo:'https://example.com/small.jpg'}}/></QueryClientProvider>});
  const router=createRouter({routeTree:root,history:createMemoryHistory({initialEntries:['/']}),context:{queryClient:client}});
  await act(async()=>{render(<RouterProvider router={router}/>);});
  expect(screen.getByAltText('O olhar carinhoso de Ellen e Deividi')).toHaveAttribute('src','https://example.com/main.jpg');
  expect(screen.getByAltText('Deividi e Ellen se divertindo juntos')).toHaveAttribute('src','https://example.com/small.jpg');
 });
 it('mantém as fotos antigas como padrão e preserva fotos escolhidas ao salvar',()=>{
  expect(withContentDefaults({}).story_photo).toBe(initialContent.story_photo);
  const data=contentSchema.parse({...initialContent,story_photo:'storage:11111111-1111-4111-8111-111111111111.jpg',story_detail_photo:'https://example.com/detail.png'});
  expect(data.story_photo).toBe('storage:11111111-1111-4111-8111-111111111111.jpg');
  expect(data.story_detail_photo).toBe('https://example.com/detail.png');
 });
 it('envia a foto para o quadro escolhido sem alterar a galeria',async()=>{
  await admin();
  fireEvent.change(screen.getByLabelText('Foto do quadro principal',{exact:true}),{target:{files:[new File(['photo'],'quadro.jpg',{type:'image/jpeg'})]}});
  await screen.findByText('Arquivo enviado. Salve as alterações para exibi-lo no convite.');
  fireEvent.click(screen.getByRole('button',{name:'SALVAR ALTERAÇÕES'}));
  await waitFor(()=>expect(mocks.save).toHaveBeenCalled());
  const saved=mocks.save.mock.calls.at(-1) as unknown as [{data:typeof initialContent}];
  expect(saved[0].data.story_photo).toMatch(/^storage:.*\.jpg$/);
  expect(saved[0].data.story_detail_photo).toBe(initialContent.story_detail_photo);
  expect(saved[0].data.gallery).toEqual(initialContent.gallery);
 });
});
