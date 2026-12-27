// Tukar nombor versi setiap kali fail berubah, supaya telefon ambil versi baru.
const V='bloom-5';
const FILES=['./','index.html','style.css','pref.js','foods.js','app.js','lexend.woff2','manifest.webmanifest','icon-192.png','icon-512.png','badge.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bloom-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});

/* ---------- Peringatan ----------
   Server hanya "mengetuk pintu" (push tanpa isi). Ayat disusun di sini daripada keadaan.json yang ditulis oleh app.js,
   jadi bilangan air yang diminum tidak pernah keluar dari telefon. */
const AYAT={
ms:{air:'Masa minum air masak',airb:(a,b)=>`Dah ${a} daripada ${b} gelas (${Math.round(a/b*100)}%). Jom minum segelas.`,cukup:'Syabas, air dah cukup!',cukupb:'Sasaran air masak hari ini dah tercapai.',gelas:'+ 1 gelas',rekod:'Segelas dah direkod',rekodb:(a,b)=>`Sekarang ${a} daripada ${b} gelas.`,
  gula:'Kurangkan gula hari ini',gulab:['Pilih air kosong, bukan air manis.','Paling banyak 1 sudu teh gula untuk satu cawan.','Minta kurang manis bila pesan minuman.','Tengok label sebelum beli.','Ganti pencuci mulut dengan buah.'],
  tips:'Tip hari ini',tipsb:'Buka BLOOM untuk baca tip hari ini.',uji:'Peringatan BLOOM berfungsi',ujib:'Beginilah rupa peringatan nanti.'},
en:{air:'Time for a glass of water',airb:(a,b)=>`${a} of ${b} glasses so far (${Math.round(a/b*100)}%). Have one now.`,cukup:'Well done, goal reached!',cukupb:'You have reached your water goal today.',gelas:'+ 1 glass',rekod:'One glass logged',rekodb:(a,b)=>`Now ${a} of ${b} glasses.`,
  gula:'Cut down on sugar today',gulab:['Choose plain water over sweet drinks.','At most 1 teaspoon of sugar per cup.','Ask for less sugar when ordering drinks.','Check the label before you buy.','Swap dessert for fruit.'],
  tips:"Today's tip",tipsb:"Open BLOOM to read today's tip.",uji:'BLOOM reminders are working',ujib:'This is how your reminders will look.'}};
const hariIni=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const baca=async f=>{try{const r=await (await caches.open('keadaan')).match(f);return r?await r.json():null}catch{return null}};
const tulis=async(f,o)=>(await caches.open('keadaan')).put(f,new Response(JSON.stringify(o)));
const papar=(jenis,t,b,o={})=>self.registration.showNotification(t,{body:b,tag:'bloom-'+jenis,icon:'icon-192.png',badge:'badge.png',data:{jenis},...o});
async function airKini(k){const t=await baca('tunda.json')||{},h=hariIni();return{a:(k.hari===h?k.air:0)+(t[h]||0),b:k.sasaran||10}}
async function tipKini(l){const c=new AbortController(),x=setTimeout(()=>c.abort(),8000);try{const j=await (await fetch('tip.php',{signal:c.signal})).json();return typeof j[l]==='string'?j[l]:null}catch{return null}finally{clearTimeout(x)}}
async function ingat(){
  const k=await baca('keadaan.json')||{},l=k.lang==='en'?'en':'ms',Y=AYAT[l];
  if(k.uji&&Date.now()-k.uji<60000)return papar('uji',Y.uji,Y.ujib);
  // Papar semua peringatan yang sampai masa sejak kali terakhir. Pelayar mewajibkan sekurang-kurangnya satu notifikasi.
  const d=new Date(),m=d.getHours()*60+d.getMinutes(),h=hariIni(),z=await baca('akhir.json'),lepas=z&&z.hari===h?z.m:-1;
  let j=[...new Set((k.jadual||[]).filter(x=>x.m<=m&&x.m>lepas&&m-x.m<95).map(x=>x.j))];if(!j.length)j=['air'];
  await tulis('akhir.json',{hari:h,m});
  for(const x of j){
    if(x==='gula')await papar('gula',Y.gula,Y.gulab[Math.floor(Date.now()/864e5)%Y.gulab.length]);
    else if(x==='tips')await papar('tips',Y.tips,await tipKini(l)||Y.tipsb);
    else{const {a,b}=await airKini(k);await(a>=b?papar('air',Y.cukup,Y.cukupb):papar('air',Y.air,Y.airb(a,b),{renotify:true,actions:[{action:'gelas',title:Y.gelas}]}))}
  }
}
self.addEventListener('push',e=>e.waitUntil(ingat()));
self.addEventListener('notificationclick',e=>{
  const jenis=e.notification.data?.jenis;e.notification.close();
  e.waitUntil((async()=>{
    const semua=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    if(e.action==='gelas'){
      await navigator.locks.request('bloom-air',async()=>{const t=await baca('tunda.json')||{},h=hariIni();t[h]=(t[h]||0)+1;await tulis('tunda.json',t)});
      const k=await baca('keadaan.json')||{},{a,b}=await airKini(k),Y=AYAT[k.lang==='en'?'en':'ms'];
      await papar('air',Y.rekod,Y.rekodb(a,b),{silent:true});
      semua.forEach(c=>c.postMessage({tunda:1}));return;
    }
    const buka=jenis==='gula'||jenis==='tips'?'tips':jenis==='uji'?'profil':'utama';
    if(semua[0]){semua[0].postMessage({buka});return semua[0].focus()}
    return self.clients.openWindow('./#'+buka);
  })());
});
// Pelayar menukar alamat notifikasi: beritahu server supaya peringatan tidak terputus.
self.addEventListener('pushsubscriptionchange',e=>e.waitUntil((async()=>{
  const k=await baca('keadaan.json');if(!k)return;
  const kunci=e.oldSubscription?.options?.applicationServerKey,s=e.newSubscription||(kunci&&await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:kunci}));
  if(s)await fetch('push.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({aksi:'langgan',alamat:s.endpoint,masa:[...new Set(k.jadual.map(x=>x.m))],zon:Intl.DateTimeFormat().resolvedOptions().timeZone})});
})()));
