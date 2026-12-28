import { createFileRoute, Link } from '@tanstack/react-router';
import { Heart } from 'lucide-react';
export const Route = createFileRoute('/admin')({head:()=>({meta:[{title:'Área dos noivos — Deividi & Ellen'},{name:'robots',content:'noindex'},{name:'description',content:'Organização do casamento de Deividi e Ellen.'},{property:'og:title',content:'Área dos noivos'},{property:'og:description',content:'Organização do casamento.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Admin});
function Admin(){return <div className="admin-login"><Heart/><p className="eyebrow">UM NOVO CAPÍTULO</p><h1>Área dos noivos</h1><p>Estamos preparando o acesso seguro ao painel.</p><Link to="/" className="button">VOLTAR AO CONVITE</Link></div>;}
