import { BATCH_LIMIT, PHOTO_LIMIT, photoMime,photoTypes,validateBatch,validateArchiveEntries } from './wedding-media';
export async function importGallery(files:File[],available:number,send:(file:File)=>Promise<void>,progress:(text:string)=>void){
 validateBatch(files);let count=0;let expanded=0;
 const upload=async(file:File)=>{if(++count>available)throw new Error('A galeria aceita até 500 fotos.');if(file.size>PHOTO_LIMIT||!file.size)throw new Error('Cada foto pode ter até 15 MB.');expanded+=file.size;if(expanded>BATCH_LIMIT)throw new Error('As fotos descompactadas podem somar até 500 MB.');const mime=photoMime(new Uint8Array(await file.slice(0,16).arrayBuffer()));const valid=new File([file],file.name,{type:mime});await send(valid);progress(`${count} foto(s) enviada(s). Não feche a página.`);};
 for(const file of files){
 if(/\.zip$/i.test(file.name)){
  progress('Lendo o ZIP e verificando os limites…');const {ZipReader,BlobReader,BlobWriter}=await import('@zip.js/zip.js');const reader=new ZipReader(new BlobReader(file));
  try{const entries=await reader.getEntries();if(entries.length>2000)throw new Error('O ZIP contém arquivos demais. Use até 500 fotos.');const selected=validateArchiveEntries(entries,available-count);const names=new Set(selected.map(e=>e.filename));for(const entry of entries){if(entry.directory||!names.has(entry.filename))continue;const blob=await entry.getData(new BlobWriter());if(blob.size!==entry.uncompressedSize)throw new Error('Arquivo ZIP inválido.');await upload(new File([blob],entry.filename));}}finally{await reader.close();}
 }else {if(!photoTypes[file.type])throw new Error('Selecione fotos JPG, PNG ou WebP, ou um ZIP.');await upload(file);}
 }
 return count;
}
