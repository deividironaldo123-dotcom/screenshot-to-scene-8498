export const BATCH_LIMIT = 500 * 1024 * 1024;
export const PHOTO_LIMIT = 15 * 1024 * 1024;
export const MESSAGE_PHOTO_LIMIT = 10 * 1024 * 1024;
export const photoTypes: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
export function validateBatch(files: {size:number}[]) {
 if(files.reduce((total,file)=>total+file.size,0)>BATCH_LIMIT)throw new Error('O lote pode ter até 500 MB.');
}
export function photoMime(bytes: Uint8Array) {
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if([137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))return 'image/png';
 const chars=(start:number,end:number)=>String.fromCharCode(...bytes.slice(start,end));
 if(chars(0,4)==='RIFF'&&chars(8,12)==='WEBP')return 'image/webp';
 throw new Error('Envie uma fotografia JPG, PNG ou WebP válida.');
}
export function validateArchiveEntries(entries:{filename:string;uncompressedSize:number;directory:boolean;encrypted?:boolean}[],available:number){
 const images=entries.filter(e=>!e.directory&&!e.filename.startsWith('__MACOSX/')&&/\.(jpe?g|png|webp)$/i.test(e.filename));
 if(!images.length)throw new Error('O ZIP não contém fotos JPG, PNG ou WebP.');
 if(images.length>available)throw new Error('A galeria aceita até 500 fotos.');
 validateBatch(images.map(e=>({size:e.uncompressedSize})));
 if(images.some(e=>e.encrypted||e.uncompressedSize>PHOTO_LIMIT||e.uncompressedSize<=0))throw new Error('Cada foto deve ter até 15 MB. ZIP com senha não é aceito.');
 return images;
}
