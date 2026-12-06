import { readFile } from 'node:fs/promises';

// Embed the exact reviewed bytes, so the directly openable app needs no network
// request or adjacent asset folder. Credits and source URLs remain intact.
export async function inlinePhotoAssets(code){
  const paths=[...new Set([...code.matchAll(/['"](assets\/nature\/[a-z0-9-]+\.jpg)['"]/g)].map(match=>match[1]))];
  for(const path of paths){
    const bytes=await readFile(new URL(`../dist/${path}`,import.meta.url));
    if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw new Error(`Invalid JPEG photo: ${path}`);
    const embedded=JSON.stringify(`data:image/jpeg;base64,${bytes.toString('base64')}`);
    code=code.replaceAll(JSON.stringify(path),embedded).replaceAll(`'${path}'`,embedded);
  }
  return code;
}
