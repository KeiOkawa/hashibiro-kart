// ハシビロカートを スマホの中に保存して、電波がなくても開けるようにする。
// ページ本体は、いつも新しいものを先に取りにいき、とどかない時だけ保存した分を出す。
const BOX='hashibiro-kart-1',HOME=new URL('./',self.location).href,WAIT=3500;
const THREE='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',CSS='https://fonts.googleapis.com/css2?family=Hachi+Maru+Pop&family=Yomogi&display=swap',FONT='https://fonts.gstatic.com/';
const open=()=>caches.open(BOX),find=u=>open().then(c=>c.match(u,{ignoreVary:true}));
async function keep(u,opt){const r=await fetch(u,opt);if(!r.ok)throw Error(u);await(await open()).put(u,r.clone());return r}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([keep(HOME,{cache:'reload'}),keep(HOME+'icon.png'),keep(THREE,{mode:'cors'}),keep(CSS,{mode:'cors'})]))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('hashibiro-kart-')&&k!==BOX)await caches.delete(k);await self.clients.claim()})()));
async function page(e){const net=fetch(e.request).then(async r=>{if(r.ok&&!r.redirected&&/text\/html/.test(r.headers.get('content-type')||''))await(await open()).put(HOME,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));const old=await find(HOME);if(!old)return net;
 return Promise.race([net.then(r=>r.status>=500?old:r).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),WAIT))])}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url),me=u.origin+u.pathname;
 if(me===HOME||me===HOME+'index.html')e.respondWith(page(e));
 else if(q.url===THREE||q.url===CSS||q.url.startsWith(FONT)||me===HOME+'icon.png')e.respondWith(find(me===HOME+'icon.png'?me:q.url).then(r=>r||keep(q.url,q.url.startsWith(HOME)?{}:{mode:'cors'})))});
// ページが使った文字の形を保存して、そろったかを返す
self.addEventListener('message',e=>{const l=e.data?.fonts;if(!Array.isArray(l)||!e.ports[0])return;e.waitUntil((async()=>{let ok=true;for(const u of l)if(typeof u==='string'&&u.startsWith(FONT))try{if(!await find(u))await keep(u,{mode:'cors'})}catch{ok=false}
 for(const u of[HOME,HOME+'icon.png',THREE,CSS])if(!await find(u))ok=false;e.ports[0].postMessage(ok)})())});