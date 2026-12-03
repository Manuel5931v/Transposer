// Cambia V cada vez que actualices la app para que los celulares descarguen la nueva versión
const V='transpositor-v2';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
function fixScript(response){
 if(!response||!response.headers.get('content-type')?.includes('text/html'))return response;
 return response.text().then(text=>new Response(
  text.replace("$('demo').onclick=", "if($('demo'))$('demo').onclick="),
  {status:response.status,statusText:response.statusText,headers:response.headers}
 ));
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 if(new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
  const net=fetch(r).then(res=>{
   if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
   return res;
  }).catch(()=>null);
  const response=hit?Promise.resolve(hit):net.then(res=>res||(r.mode==='navigate'?caches.match('./index.html'):Response.error()));
  return response.then(fixScript);
 }));
});
