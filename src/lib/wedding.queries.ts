import { queryOptions } from '@tanstack/react-query';
import { getWedding, getInvitation } from './wedding.functions';
export const weddingQuery=queryOptions({queryKey:['wedding'],queryFn:()=>getWedding()});
export const invitationQuery=(token:string)=>queryOptions({queryKey:['invitation',token],queryFn:()=>getInvitation({data:token}),staleTime:0});
