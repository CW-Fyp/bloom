'use strict';
const KEY='bloom.v1',GLASS=200;
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
const today=()=>dkey(new Date());
const DN=EN?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'],DL=EN?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
const MN=EN?['January','February','March','April','May','June','July','August','September','October','November','December']:['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const MEALS=['Sarapan','Tengah hari','Malam','Snek'].map(x=>T(x)),MOODS=['Ceria','Tenang','Penat','Sedih'].map(x=>T(x)),MOVES=['Berjalan','Berlari','Berbasikal','Senaman','Lain-lain'].map(x=>T(x));

/* ---------- Ikon ---------- */
const P={
home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',bowl:'<path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
walk:'<circle cx="14" cy="4.500" r="1.800"/><path d="M7 11l4-3 3 2 1 3 3 1M12 9l-2 6 4 2 1 4M10 15l-4 5"/>',chart:'<path d="M4 4v16h16M8 15l4-4 3 2 5-6"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
apple:'<path d="M12 8c-3-2-7 0-7 5 0 4 3 8 5 8 1 0 1-.6 2-.6s1 .6 2 .6c2 0 5-4 5-8 0-5-4-7-7-5zM12 8c0-2 1-4 3-5"/>',cup:'<path d="M6 8h12l-1.500 13h-9zM5 8h14M12 8l2-6h3"/>',
moon:'<path d="M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',leaf:'<path d="M5 19C5 9 11 5 20 4c0 10-5 15-13 13M5 21c1-5 4-8 9-11"/>',
cam:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>',bulb:'<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.6.5-1 1.200-1 2h-5c0-.8-.4-1.500-1-2z"/>',chat:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 11h.01M12 11h.01M16 11h.01"/>',left:'<path d="M15 5l-7 7 7 7"/>',tick:'<path d="M5 12.500l5 5L19 7"/>'};
const svg=(n,s=22,c='currentColor',w=2)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const COL=Object.fromEntries(['walk','drop','apple','cup','moon','leaf','clock','chat','bulb'].map(k=>[k,[`var(--${k}-b)`,`var(--${k}-f)`]]));
const tile=(n,cls='tile',s=24)=>`<span class="${cls}" style="background:${COL[n][0]}">${svg(n,s,COL[n][1])}</span>`;
const check=`<span class="check">${svg('tick',16,'#fff',3.5)}</span>`;

/* ---------- Data ---------- */
const fresh=()=>({v:1,name:'',kcal:null,water:10,showMood:true,showWeight:true,savedAt:null,habits:[
{id:'buah',icon:'apple',name:'Makan buah',note:'1 biji sehari'},{id:'manis',icon:'cup',name:'Kurang minuman manis',note:'Air kosong pun sedap'},
{id:'tidur',icon:'moon',name:'Tidur awal',note:'Sebelum 11 malam'},{id:'senam',icon:'walk',name:'Senam 15 minit',note:'Jalan pun kira'},
{id:'air',icon:'drop',name:'Minum air cukup',note:'Ikut sasaran sendiri'}],days:{}});
const num=(v,lo,hi)=>{const n=typeof v==='string'&&v.trim()===''?NaN:Number(v);return v!==null&&Number.isFinite(n)&&n>=lo&&n<=hi?n:null};
const txt=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
// Semua data yang masuk (termasuk fail salinan) ditapis di sini.
function clean(r){
  if(!r||typeof r!=='object'||r.v!==1||!r.days||typeof r.days!=='object'||!Array.isArray(r.habits))return null;
  const o=fresh();
  o.name=txt(r.name,30);o.kcal=num(r.kcal,1200,4000);o.water=Math.round(num(r.water,1,20)??10);
  o.showMood=r.showMood!==false;o.showWeight=r.showWeight!==false;o.savedAt=/^\d{4}-\d\d-\d\d$/.test(r.savedAt)?r.savedAt:null;
  o.habits=r.habits.slice(0,30).filter(h=>h&&/^[\w-]{1,30}$/.test(h.id)&&txt(h.name,40)).map(h=>({id:h.id,icon:Object.hasOwn(COL,h.icon)?h.icon:'leaf',name:txt(h.name,40),note:txt(h.note,60)}));
  for(const [k,d] of Object.entries(r.days)){
    if(!/^\d{4}-\d\d-\d\d$/.test(k)||!d||typeof d!=='object')continue;
    const arr=a=>Array.isArray(a)?a.slice(0,100):[],n=blank();
    n.foods=arr(d.foods).filter(f=>f&&txt(f.n,60)&&num(f.k,0,5000)!==null).map(f=>({id:uid(),n:txt(f.n,60),k:Math.round(num(f.k,0,5000)),q:num(f.q,.5,10)??1,m:num(f.m,0,3)!==null?Math.floor(f.m):3}));
    n.moves=arr(d.moves).filter(f=>f&&num(f.min,1,1440)!==null).map(f=>({id:uid(),t:num(f.t,0,4)!==null?Math.floor(f.t):4,min:Math.round(f.min)}));
    n.done=arr(d.done).filter(x=>o.habits.some(h=>h.id===x));
    n.water=Math.round(num(d.water,0,50)??0);n.steps=num(d.steps,0,100000);n.sleep=num(d.sleep,0,24);n.mood=num(d.mood,0,3);n.weight=num(d.weight,20,400);
    o.days[k]=n;
  }
  return o;
}
const blank=()=>({foods:[],moves:[],done:[],water:0,steps:null,sleep:null,mood:null,weight:null});
let bad=false;
function load(){let raw=null;try{raw=localStorage.getItem(KEY);if(raw===null)return fresh();const c=clean(JSON.parse(raw));if(c)return c}catch{}
  // Jangan padam rekod yang tak dapat dibaca: simpan satu salinan di tepi.
  try{if(raw!==null){localStorage.setItem(KEY+'.rosak',raw);bad=true}}catch{}return fresh()}
let S=load(),sel=today(),route='',range=7,moveT=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast(T('Rekod tak dapat disimpan. Ruang telefon mungkin penuh, atau pelayar dalam mod sulit.'));return false}};
const peek=k=>S.days[k]||blank();
const day=k=>S.days[k]||(S.days[k]=blank());
const kcal=d=>d.foods.reduce((a,f)=>a+f.k,0),mins=d=>d.moves.reduce((a,m)=>a+m.min,0),litre=g=>(g*GLASS/1000).toFixed(1)+' L';
let tt;function toast(m){$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',4500)}

/* ---------- Bahagian yang dikongsi ---------- */
const dateLong=k=>{const d=new Date(k+'T12:00');return `${DL[d.getDay()]}, ${d.getDate()} ${MN[d.getMonth()]}`};
const strip=()=>`<div class="days" role="group" aria-label="${T('Pilih hari')}">${[6,5,4,3,2,1,0].map(n=>{const d=ago(n),k=dkey(d);return `<button data-act="day" data-v="${k}" aria-pressed="${k===sel}" aria-label="${dateLong(k)}"><span>${DN[d.getDay()]}</span><strong>${d.getDate()}</strong></button>`}).join('')}</div>`;
const ASAL=Object.fromEntries(fresh().habits.map(h=>[h.id,h]));
const hv=(h,k)=>esc(ASAL[h.id]?.[k]===h[k]?T(h[k]):h[k]);
const habitRow=(h,d)=>`<button class="item" data-act="habit" data-v="${esc(h.id)}" aria-pressed="${d.done.includes(h.id)}">${tile(h.icon)}<span><b>${hv(h,'name')}</b><small>${h.id==='air'?T('{a} daripada {b} gelas',{a:d.water,b:S.water}):hv(h,'note')}</small></span>${check}</button>`;
const waterCard=d=>`<section class="card" style="background:var(--drop-b)"><div class="row"><h2>${T('Air')}</h2><span style="font-size:14px"><strong>${litre(d.water)}</strong> ${T('daripada')} ${litre(S.water)}</span></div>
<div class="glasses" role="img" aria-label="${T('{a} daripada {b} gelas',{a:d.water,b:S.water})}" style="grid-template-columns:repeat(${Math.min(S.water,10)},minmax(0,1fr))">${Array.from({length:S.water},(_,i)=>`<i class="${i<d.water?'on':''}"></i>`).join('')}</div>
<div class="two"><button class="btn white sm" data-act="water" data-v="-1" ${d.water?'':'disabled'}>${T('Kurang 1')}</button><button class="btn sm" style="background:#1B5F8F" data-act="water" data-v="1">${T('+ 1 gelas')}</button></div></section>`;

/* ---------- Pasang sebagai aplikasi ---------- */
let tawaran=null;
const dipasang=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const pasangIsi=()=>`<h2>${T('Pasang BLOOM')}</h2><p style="font-size:14px">${tawaran?T('Letak BLOOM di skrin utama. Ia dibuka macam aplikasi biasa, walaupun tiada internet.'):iOS?T('Dalam Safari, tekan butang Kongsi, kemudian pilih Tambah ke Skrin Utama.'):T('Buka menu pelayar, kemudian pilih Pasang aplikasi atau Tambah ke skrin utama.')}</p>${tawaran?`<button class="btn" data-act="pasang">${T('Pasang')}</button>`:''}`;
const pasangKemas=()=>{const e=$('#pasang');if(e)dipasang()?e.remove():e.innerHTML=pasangIsi()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();tawaran=e;pasangKemas()});
addEventListener('appinstalled',()=>{tawaran=null;$('#pasang')?.remove();toast(T('BLOOM dah dipasang'))});

const TIPS=['Mula dengan satu tabiat sahaja. Dah biasa, baru tambah.','Letak botol air di tempat yang awak selalu nampak.','Tambah satu jenis sayur dalam makan tengah hari.','Minta kurang manis bila pesan teh atau kopi.','Makan perlahan-lahan, dan berhenti bila dah rasa cukup.','Pilih bakar, kukus atau rebus lebih kerap daripada goreng.','Berjalan 10 minit selepas makan pun dah bagus.','Simpan telefon setengah jam sebelum tidur.','Terlepas sehari tak apa. Sambung semula esok.'];

/* ---------- Halaman ---------- */
const V={
utama(){
  const d=peek(sel),k=kcal(d),h=new Date().getHours(),greet=h<12?T('Selamat pagi'):h<14?T('Selamat tengah hari'):h<19?T('Selamat petang'):T('Selamat malam');
  const on=S.kcal?Math.min(12,Math.round(k/S.kcal*12)):0,r=74,c=2*Math.PI*r,s=c/12;
  const ring=Array.from({length:12},(_,i)=>`<circle cx="92" cy="92" r="${r}" fill="none" stroke="${i<on?'url(#rg)':'var(--ring)'}" stroke-width="16" stroke-dasharray="${s-7} ${c-s+7}" style="--n:${i/12}" transform="rotate(${-90+i*30+2.7} 92 92)"/>`).join('');
  const hs=[...S.habits].sort((a,b)=>d.done.includes(a.id)-d.done.includes(b.id)).slice(0,3);
  return `<header class="tall"><div><p>${dateLong(sel)}</p><h1>${greet}${S.name?', '+esc(S.name):''}</h1></div></header>
<main><section class="card hero"><div class="ring"><svg aria-hidden="true" width="184" height="184" viewBox="0 0 184 184"><defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="184" y2="184"><stop stop-color="var(--r1)"/><stop offset="1" stop-color="var(--r2)"/></linearGradient></defs>${ring}</svg><div><strong>${fmt(k)}</strong><span>${S.kcal?'/ '+fmt(S.kcal)+' kcal':T('kcal hari ini')}</span></div></div>
<p class="sub">${T('Nilai makanan ialah anggaran')}</p>
<div class="three"><a href="#gerak">${tile('walk','dot',20)}<strong>${d.steps===null?'–':fmt(d.steps)}</strong><small>${T('langkah')}</small></a><a href="#makan">${tile('drop','dot',20)}<strong>${litre(d.water)}</strong><small>${T('daripada')} ${litre(S.water)}</small></a><a href="#gerak">${tile('clock','dot',20)}<strong>${mins(d)} min</strong><small>${T('bergerak')}</small></a></div>
<div class="two" style="width:100%"><button class="btn sm" data-act="addfood">${T('+ Makanan')}</button><button class="btn soft sm" data-act="water" data-v="1">${T('+ 1 gelas air')}</button></div></section>
<button class="item" data-act="tanya">${tile('chat')}<span><b>${T('Tanya BLOOM')}</b><small>${T('Idea makan dan bergerak, dijawab AI')}</small></span></button>
<a class="item" href="#tips">${tile('bulb')}<span><b>${T('Tips')}</b><small>${T('Piramid makanan, pinggan sihat dan petua')}</small></span></a>
<div class="row" style="margin-top:8px"><h2>${T('Tabiat hari ini')}</h2><a class="link" href="#tabiat">${T('Lihat semua')}</a></div>
${hs.map(x=>habitRow(x,d)).join('')||`<p class="sub">${T('Belum ada tabiat.')}</p>`}
${S.showMood?`<section class="card" style="margin-top:8px"><div class="row"><h2>${T('Mood')}</h2><span class="sub">${T('Kalau nak isi')}</span></div><div class="pick" role="group" aria-label="${T('Mood')}">${MOODS.map((m,i)=>`<button data-act="mood" data-v="${i}" aria-pressed="${d.mood===i}">${m}</button>`).join('')}</div>
<label>${T('Tidur semalam (jam)')}<input type="number" inputmode="decimal" min="0" max="24" step="0.5" data-num="sleep" value="${d.sleep??''}" placeholder="${T('Contoh: 7')}"></label></section>`:''}</main>`},
makan(){
  const d=peek(sel);
  return `<header><h1>${T('Makan')}</h1>${strip()}</header><main><div class="row"><h2>${fmt(kcal(d))} kcal</h2><span class="sub">${T('Semua nilai ialah anggaran')}</span></div>
<button class="btn" data-act="addfood">${T('+ Rekod makanan')}</button>
${MEALS.map((m,i)=>{const f=d.foods.filter(x=>x.m===i);return f.length?`<section class="card"><div class="row"><h2>${m}</h2><span class="sub">${fmt(f.reduce((a,x)=>a+x.k,0))} kcal</span></div>${f.map(x=>`<div class="row"><div style="min-width:0;flex:1;overflow-wrap:anywhere">${esc(x.n)}<div class="sub">${x.q===1?'':fmt(x.q)+' '+T('hidangan')+', '}${fmt(x.k)} kcal</div></div><button class="x" data-act="delfood" data-v="${x.id}" aria-label="${T('Padam')} ${esc(x.n)}">×</button></div>`).join('')}</section>`:''}).join('')||`<section class="card"><p>${T('Belum ada rekod makanan. Tekan butang hijau untuk mula.')}</p></section>`}
${waterCard(d)}</main>`},
tabiat(){
  const d=peek(sel),n=S.habits.filter(h=>d.done.includes(h.id)).length,t=S.habits.length;
  return `<header><div class="back"><a href="#utama" aria-label="${T('Kembali ke Utama')}">${svg('left',22,'currentColor',2.2)}</a><h1>${T('Tabiat saya')}</h1></div>${strip()}</header>
<main><div class="row"><h2>${T('{a} daripada {b} siap',{a:n,b:t})}</h2><span class="sub">${T('Ikut masa sendiri')}</span></div><div class="bar"><div style="width:${t?n/t*100:0}%"></div></div>
${S.habits.map(h=>habitRow(h,d)).join('')}<button class="btn" data-act="addhabit">${T('+ Tambah tabiat')}</button>${t?`<button class="link" style="justify-content:center" data-act="edithabits">${T('Buang tabiat')}</button>`:''}</main>`},
gerak(){
  const d=peek(sel);
  return `<header><h1>${T('Gerak')}</h1>${strip()}</header><main><section class="card" style="background:var(--walk-b)"><label><span style="font-size:17px">${T('Langkah')}</span><small>${T('Tengok kiraan dalam telefon atau jam, kemudian taip di sini.')}</small><input type="number" inputmode="numeric" min="0" max="100000" step="1" data-num="steps" value="${d.steps??''}" placeholder="${T('Contoh: 4200')}"></label></section>
<section class="card"><h2>${T('Tambah aktiviti')}</h2><form data-form="move"><label>${T('Jenis')}<select name="t">${MOVES.map((m,i)=>`<option value="${i}" ${i===moveT?'selected':''}>${m}</option>`).join('')}</select></label><label>${T('Berapa minit?')}<input name="min" type="number" inputmode="numeric" min="1" max="1440" step="1" required placeholder="${T('Contoh: 15')}"></label><button class="btn">${T('Simpan aktiviti')}</button></form></section>
<section class="card"><div class="row"><h2>${T('Aktiviti')}</h2><span class="sub">${mins(d)} ${T('minit')}</span></div>${d.moves.map(m=>`<div class="row"><span>${MOVES[m.t]}, ${m.min} ${T('minit')}</span><button class="x" data-act="delmove" data-v="${m.id}" aria-label="${T('Padam')} ${MOVES[m.t]} ${m.min} ${T('minit')}">×</button></div>`).join('')||`<p class="sub">${T('Belum ada aktiviti. Berjalan ke kedai pun kira.')}</p>`}</section></main>`},
kemajuan(){
  const ks=Array.from({length:range},(_,i)=>dkey(ago(range-1-i))),ds=ks.map(peek),t=ds[range-1];
  const avg=a=>{const x=a.filter(v=>v!==null&&v>0);return x.length?x.reduce((p,q)=>p+q,0)/x.length:0};
  const K=ds.map(kcal),mx=Math.max(1,...K);
  const mini=(a,c,c2)=>{const m=Math.max(1,...a.map(v=>v||0));return `<div class="mini" aria-hidden="true" ${range>7?'style="gap:1px"':''}>${a.map((v,i)=>`<i style="--n:${i/a.length};height:${Math.round((v||0)/m*54)}px;background:${i===a.length-1?c2:c}"></i>`).join('')}</div>`};
  const st=(ic,h,a,c,p)=>`<section class="stat" style="background:${COL[ic][0]}"><h2>${h}${svg(ic,20,COL[ic][1])}</h2>${mini(a,c,COL[ic][1])}<p>${p}</p></section>`;
  const ws=Object.keys(S.days).filter(k=>S.days[k].weight!==null).sort().slice(-30),wv=ws.map(k=>S.days[k].weight);
  let wg='';if(wv.length>1){const lo=Math.min(...wv)-1,hi=Math.max(...wv)+1,t0=+new Date(ws[0]),t1=+new Date(ws.at(-1));const pt=wv.map((v,i)=>[(8+(+new Date(ws[i])-t0)/(t1-t0)*284).toFixed(1),(92-(v-lo)/(hi-lo)*84).toFixed(1)]);
    wg=`<svg role="img" aria-label="${T('Berat dari {a} kg ke {b} kg',{a:wv[0],b:wv.at(-1)})}" viewBox="0 0 300 100" width="100%"><path d="M${pt.map(p=>p.join(' ')).join('L')}" fill="none" stroke="var(--g)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--g)"/>`).join('')}</svg><div class="row sub"><span>${dateLong(ws[0]).split(', ')[1]}</span><span>${dateLong(ws.at(-1)).split(', ')[1]}</span></div>`}
  const none=v=>v||T('Belum ada rekod');
  return `<header><h1>${T('Kemajuan')}</h1><div class="seg" role="group" aria-label="${T('Tempoh')}"><button data-act="range" data-v="7" aria-pressed="${range===7}">${T('7 hari')}</button><button data-act="range" data-v="30" aria-pressed="${range===30}">${T('30 hari')}</button></div></header>
<main><section class="card"><div class="row"><h2>${T('Kalori')}</h2><span class="sub">${T('kcal, anggaran')}</span></div><div class="chart ${range>7?'many':''}" role="img" aria-label="${T('Kalori')}. ${T('Purata {n} kcal pada hari yang direkod',{n:Math.round(avg(K))})}">${K.map((v,i)=>{const d=ago(range-1-i),last=i===range-1;return `<div class="${last?'now':''}" style="--n:${i/range}">${range===7&&v?`<b>${fmt(v)}</b>`:''}<i style="height:${Math.round(v/mx*100)}px"></i><span>${range===7?DN[d.getDay()]:i%7===1?d.getDate():'&nbsp;'}</span></div>`}).join('')}</div><p class="sub">${avg(K)?T('Purata {n} kcal pada hari yang direkod',{n:fmt(Math.round(avg(K)))}):T('Belum ada rekod makanan')}</p></section>
<div class="two">${S.showMood?st('moon',T('Tidur'),ds.map(d=>d.sleep),'#A897DB',none(avg(ds.map(d=>d.sleep))&&`${T('Purata')} <strong>${fmt(avg(ds.map(d=>d.sleep)))} ${T('jam')}</strong>`)):''}
${st('drop',T('Air'),ds.map(d=>d.water),'#7FB4DA',none(avg(ds.map(d=>d.water))&&`${T('Purata')} <strong>${litre(avg(ds.map(d=>d.water)))}</strong>`))}
${st('walk',T('Langkah'),ds.map(d=>d.steps),'#E3A86B',none(avg(ds.map(d=>d.steps))&&`${T('Purata')} <strong>${fmt(Math.round(avg(ds.map(d=>d.steps))))}</strong>`))}
${st('leaf',T('Tabiat'),ds.map(d=>d.done.length),'#9CCB85',`<strong>${ds.reduce((a,d)=>a+d.done.length,0)}</strong> ${T('kali siap')}`)}</div>
${S.showWeight?`<section class="card"><div class="row"><h2>${T('Berat')}</h2><span class="sub">${T('Tak wajib')}</span></div>${wg}<label>${T('Berat hari ini (kg)')}<input type="number" inputmode="decimal" min="20" max="400" step="0.1" data-num="weight" value="${t.weight??''}" placeholder="${T('Isi kalau nak pantau')}"></label></section>`:''}</main>`},
tips(){
  const band=(y1,y2,c,n)=>{const x=y=>y*.6,cx=160;return `<path d="M${cx-x(y1)} ${y1}L${cx+x(y1)} ${y1}L${cx+x(y2)} ${y2}L${cx-x(y2)} ${y2}z" fill="var(--${c}-b)" stroke="var(--${c}-f)" stroke-width="2" stroke-linejoin="round"/><text x="${cx}" y="${n===4?y2-9:(y1+y2)/2+7}" text-anchor="middle" fill="var(--${c}-f)" font-size="20" font-weight="700">${n}</text>`};
  const lg=(c,n,h,p)=>`<li><b style="background:var(--${c}-b);color:var(--${c}-f)">${n}</b><span><strong>${T(h)}</strong><small>${T(p)}</small></span></li>`;
  const hari=TIPS[Math.floor(ago(0)/864e5)%TIPS.length];
  return `<header><div class="back"><a href="#utama" aria-label="${T('Kembali ke Utama')}">${svg('left',22,'currentColor',2.2)}</a><h1>${T('Tips')}</h1></div></header><main>
<section class="card" style="background:var(--bulb-b)"><h2>${T('Tip hari ini')}</h2><p>${T(hari)}</p></section>
<section class="card"><h2>${T('Piramid makanan')}</h2><p class="sub">${T('Makan lebih di bawah, kurang di atas. Sajian untuk sehari.')}</p>
<svg class="gr" aria-hidden="true" viewBox="0 0 320 246">${band(6,62,'apple',4)}${band(68,122,'moon',3)}${band(128,182,'cup',2)}${band(188,240,'leaf',1)}</svg>
<ol class="lg">${lg('leaf',1,'Sayur dan buah','Sayur 3 sajian atau lebih, buah 2 sajian')}${lg('cup',2,'Nasi, mi, roti dan ubi','3 hingga 5 sajian')}${lg('moon',3,'Protein dan susu','Ikan 1, ayam atau telur atau daging 1 hingga 2, kekacang 1, susu 2 sajian')}${lg('apple',4,'Minyak, gula dan garam','Hadkan')}</ol>
<p class="sub">${T('Air kosong: 6 hingga 8 gelas besar (250 ml) sehari.')}</p></section>
<section class="card"><h2>${T('Pinggan sihat')}</h2><p class="sub">${T('Suku, suku, separuh. Bahagikan pinggan macam ini.')}</p>
<svg class="gr" role="img" aria-label="${T('Separuh pinggan sayur dan buah, satu suku nasi, satu suku protein')}" viewBox="0 0 260 260"><circle cx="130" cy="130" r="126" fill="var(--surf)" stroke="var(--ringline)" stroke-width="2"/>
<path d="M126 22A108 108 0 0 0 126 238z" fill="var(--leaf-b)" stroke="var(--leaf-f)" stroke-width="2"/><path d="M134 22A108 108 0 0 1 238 126L134 126z" fill="var(--cup-b)" stroke="var(--cup-f)" stroke-width="2"/><path d="M134 134L238 134A108 108 0 0 1 134 238z" fill="var(--moon-b)" stroke="var(--moon-f)" stroke-width="2"/>
<g text-anchor="middle" font-size="15" font-weight="600"><g fill="var(--leaf-f)"><text x="76" y="116" font-size="26">½</text><text x="76" y="140">${T('Sayur')}</text><text x="76" y="159">${T('dan buah')}</text></g><g fill="var(--cup-f)"><text x="177" y="82" font-size="22">¼</text><text x="177" y="104">${T('Nasi, mi')}</text></g><g fill="var(--moon-f)"><text x="177" y="172" font-size="22">¼</text><text x="177" y="194">${T('Protein')}</text></g></g></svg></section>
<section class="card"><h2>${T('Petua mudah')}</h2><ul class="pt">${TIPS.map(x=>`<li>${T(x)}</li>`).join('')}</ul></section>
<p class="sub">${T('Rujukan: Piramid Makanan Malaysia 2020 dan Pinggan Sihat Malaysia, KKM. Panduan umum untuk orang dewasa, bukan nasihat doktor.')}</p></main>`},
profil(){
  return `<header><h1>${T('Profil')}</h1></header><main><form class="card" data-form="profil"><label>${T('Nama panggilan')}<input name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}"></label>
<label>${T('Sasaran air (gelas sehari)')}<small>${T('1 gelas = 200 ml')}</small><input name="water" type="number" inputmode="numeric" min="1" max="20" step="1" required value="${S.water}"></label>
<label>${T('Sasaran kalori (tak wajib)')}<small>${T('Keperluan setiap orang lain. Tanya doktor atau pegawai dietetik dahulu. Antara 1,200 dan 4,000.')}</small><input name="kcal" type="number" inputmode="numeric" min="1200" max="4000" step="1" value="${S.kcal??''}" placeholder="${T('Boleh biar kosong')}"></label>
<label class="sw">${T('Tunjuk mood dan tidur')}<input type="checkbox" name="showMood" ${S.showMood?'checked':''}></label><label class="sw">${T('Tunjuk berat')}<input type="checkbox" name="showWeight" ${S.showWeight?'checked':''}></label><button class="btn">${T('Simpan')}</button></form>
<section class="card"><h2>${T('Paparan')}</h2><p class="lb">${T('Bahasa')}</p><div class="pick" style="grid-template-columns:1fr 1fr" role="group" aria-label="${T('Bahasa')}">${[['ms','Melayu'],['en','English']].map(([v,l])=>`<button data-act="lang" data-v="${v}" lang="${v}" aria-pressed="${PREF.lang===v}">${l}</button>`).join('')}</div>
<p class="lb">${T('Warna')}</p><div class="pick" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="${T('Warna')}">${[['auto','Ikut telefon'],['light','Cerah'],['dark','Gelap']].map(([v,l])=>`<button data-act="theme" data-v="${v}" aria-pressed="${PREF.theme===v}">${T(l)}</button>`).join('')}</div></section>
${dipasang()?'':`<section class="card" id="pasang">${pasangIsi()}</section>`}
<section class="card"><h2>${T('Salinan rekod')}</h2><p style="font-size:14px">${T('Rekod awak hanya ada dalam telefon ini. Simpan salinan seminggu sekali, macam simpan kunci pendua.')}</p><p class="sub">${S.savedAt?T('Salinan terakhir:')+' '+dateLong(S.savedAt):T('Belum pernah simpan salinan')}</p><button class="btn" data-act="export">${T('Simpan salinan')}</button><button class="btn soft" data-act="import">${T('Pulihkan salinan')}</button><input type="file" id="file" accept=".json,application/json" hidden></section>
<p class="sub">${T('BLOOM bukan nasihat perubatan. Nilai kalori ialah anggaran daripada jadual Bank Kalori Makanan 2022 di laman Hospital Sultan Haji Ahmad Shah, KKM.')}</p></main>`}
};

/* ---------- Kotak pilihan ---------- */
let dlgCtx={};
function open(html){const d=$('#dlg');d.innerHTML=html;if(!d.open)d.showModal()}
const close=()=>$('#dlg').close();
const head=t=>`<div class="row"><h2 id="dt">${t}</h2><button class="x" data-act="close" aria-label="${T('Tutup')}">×</button></div>`;
const fn=f=>EN?f[3]:f[0],fs=f=>EN?f[4]:f[1];
function foodList(q=''){const l=FOODS.map((f,i)=>[f,i]).filter(([f])=>(f[0]+'|'+f[3]).toLowerCase().includes(q.trim().toLowerCase()));
  return l.map(([f,i])=>`<button class="item" data-act="food" data-v="${i}"><span><b>${fn(f)}</b><small>${fs(f)}</small></span><span style="flex:none">${f[2]} kcal</span></button>`).join('')||`<p class="sub">${T('Tiada dalam senarai. Tekan "Taip makanan sendiri".')}</p>`}
const mealPick=()=>`<div class="pick" role="group" aria-label="${T('Waktu makan')}">${MEALS.map((m,i)=>`<button type="button" data-act="meal" data-v="${i}" aria-pressed="${dlgCtx.m===i}" style="background:${dlgCtx.m===i?'':'var(--surf)'};font-size:13px">${m}</button>`).join('')}</div>`;
function foodStep(){const f=FOODS[dlgCtx.f],q=dlgCtx.q;open(`${head(fn(f))}<p class="sub">${T('Satu hidangan: {a}, anggaran {b} kcal',{a:fs(f),b:f[2]})}</p>${mealPick()}<h2>${T('Berapa banyak?')}</h2><div class="pick" role="group" aria-label="${T('Berapa banyak')}">${[[.5,T('Separuh')],[1,'1'],[1.5,'1½'],[2,'2']].map(([v,l])=>`<button data-act="qty" data-v="${v}" aria-pressed="${q===v}" style="background:${q===v?'':'var(--surf)'}">${l}</button>`).join('')}</div><button class="btn" data-act="savefood">${T('Simpan')}, ${fmt(Math.round(f[2]*q))} kcal</button><button class="link" style="justify-content:center" data-act="foodback">${T('Pilih makanan lain')}</button>`)}
const foodOwn=()=>open(`${head(T('Taip makanan sendiri'))}${mealPick()}<form data-form="own"><label>${T('Nama makanan')}<input name="n" maxlength="60" required autocomplete="off"></label><button type="button" class="btn soft sm" data-act="anggar">${T('Tak tahu kcal? Anggar dengan AI')}</button><p class="sub" id="ag" role="status">${T('Nama makanan dihantar kepada Google Gemini.')}</p><label>${T('Anggaran kcal')}<small>${T('Tengok pada bungkusan, kalau ada.')}</small><input name="k" type="number" inputmode="numeric" min="0" max="5000" step="1" required></label><button class="btn">${T('Simpan')}</button></form>`);
const foodPick=()=>open(`${head(T('Rekod makanan'))}<button class="btn soft kam" data-act="gambar">${svg('cam',22)}${T('Tangkap gambar makanan')}</button><label>${T('Cari makanan')}<input type="search" id="q" autocomplete="off" placeholder="${T('Contoh: nasi')}"></label><div class="list" id="fl">${foodList()}</div><button class="btn soft" data-act="own">${T('Taip makanan sendiri')}</button>`);
function addFood(n,k,q){day(sel).foods.push({id:uid(),n,k,q,m:dlgCtx.m});const ok=save();close();render();if(ok)toast(T('{n} disimpan',{n}))}

/* ---------- AI (melalui ai.php di server sendiri) ---------- */
const AIRALAT={belum:T('AI belum dihidupkan lagi.'),had:T('AI dah sampai had buat masa ini. Cuba sebentar lagi, atau esok.')};
async function ai(jenis,teks,gambar){
  if(!navigator.onLine)return{ralat:T('AI perlukan internet. Rekod lain masih boleh diguna.')};
  try{const r=await fetch('ai.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jenis,teks,gambar,bahasa:PREF.lang})}),j=await r.json();
    return r.ok?j:{ralat:AIRALAT[j.ralat]||T('AI tak dapat menjawab sekarang. Cuba sekali lagi.')}}
  catch{return{ralat:T('AI tak dapat dihubungi sekarang. Cuba sekali lagi.')}}
}
const gambarBuka=()=>open(`${head(T('Gambar makanan'))}<div id="gb"><p>${T('AI cuba kenal makanan dalam gambar, kemudian anggar kalorinya.')}</p></div><p id="gs" role="status"></p>
<button class="btn kam" data-act="pilihgambar">${svg('cam',22)}${T('Ambil atau pilih gambar')}</button><input type="file" id="gbr" accept="image/*" hidden>
<p class="sub">${T('Untuk 18 tahun ke atas. Gambar dihantar kepada Google Gemini dan mungkin dilihat oleh Google. Pastikan tiada muka orang, alamat atau surat dalam gambar.')}</p><button class="link" style="justify-content:center" data-act="foodback">${T('Pilih dari senarai')}</button>`);
// Kecilkan gambar dalam telefon dahulu: cepat dihantar, dan lokasi gambar turut terbuang.
async function kecilkan(f){const b=await createImageBitmap(f),k=Math.min(1,768/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);b.close();return c.toDataURL('image/jpeg',.8)}
async function analisis(f){const g=$('#gb'),o=$('#gs'),b=$('#dlg [data-act=pilihgambar]');let u;b.disabled=true;
  const tamat=m=>{o.textContent=m;b.disabled=false};
  try{u=await kecilkan(f)}catch{return tamat(T('Gambar ini tak dapat dibuka. Cuba gambar lain.'))}
  if(!g.isConnected)return;g.innerHTML=`<img class="gbr" alt="${T('Gambar makanan')}" src="${u}">`;o.textContent=T('Sedang tengok gambar…');
  const a=await ai('gambar','',u.slice(u.indexOf(',')+1));if(!g.isConnected)return;if(a.ralat)return tamat(a.ralat);
  const l=(Array.isArray(a.makanan)?a.makanan:[]).slice(0,8).map(x=>({n:txt(x?.nama,60),h:txt(x?.hidangan,60),k:num(x?.kcal,0,5000)})).filter(x=>x.n&&x.k!==null);
  if(!l.length)return tamat(T('AI tak nampak makanan dalam gambar ini. Cuba ambil lebih dekat dan terang.'));
  g.insertAdjacentHTML('beforeend',`<form data-form="gambar">${mealPick()}${l.map((x,i)=>`<div class="gr1"><label class="sw"><input type="checkbox" name="p${i}" checked><span>${esc(x.n)}${x.h?`<small>${esc(x.h)}</small>`:''}</span></label><input type="hidden" name="n${i}" value="${esc(x.n)}"><label class="kc"><input type="number" name="k${i}" inputmode="numeric" min="0" max="5000" step="1" required value="${Math.round(x.k)}" aria-label="${T('Anggaran kcal')}: ${esc(x.n)}">kcal</label></div>`).join('')}<button class="btn">${T('Simpan yang ditanda')}</button></form>`);
  tamat(T('Ini anggaran AI. Betulkan nombor kalau tak kena.'));b.classList.add('soft')}
const IDEA=['Sarapan murah dan sihat','Cara kurangkan gula','Senaman 10 minit di rumah'].map(x=>T(x));
const tanyaBuka=()=>open(`${head(T('Tanya BLOOM'))}<div class="idea" role="group" aria-label="${T('Contoh soalan')}">${IDEA.map(x=>`<button data-act="idea" data-v="${x}">${x}</button>`).join('')}</div>
<div id="jw" class="jw" role="status" hidden></div>
<form data-form="tanya"><label>${T('Soalan awak')}<input name="n" maxlength="300" required autocomplete="off" placeholder="${T('Contoh: Apa snek yang elok petang ni?')}"></label><button class="btn">${T('Tanya')}</button></form>
<p class="sub">${T('Untuk 18 tahun ke atas. Soalan dihantar kepada Google Gemini dan mungkin dibaca oleh Google. Jangan tulis nama, nombor telefon atau maklumat penyakit. AI boleh tersilap, dan ini bukan nasihat doktor.')}</p>`);
async function tanya(q){const f=$('#dlg [data-form=tanya]'),b=f.querySelector('.btn'),j=$('#jw');if(b.disabled)return;
  b.disabled=true;b.textContent=T('Sedang fikir…');j.hidden=false;j.textContent=T('Sekejap ya…');
  const a=await ai('tanya',q);if(!j.isConnected)return;j.textContent=a.ralat||a.jawapan;b.disabled=false;b.textContent=T('Tanya')}

/* ---------- Butang ---------- */
const A={
lang(v){if(v!==PREF.lang){PREF.lang=v;if(simpanPref())location.reload();else toast(T('Pilihan tak dapat disimpan.'))}return 1},
theme(v){PREF.theme=v;simpanPref();warna();document.querySelectorAll('[data-act=theme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));return 1},
async pasang(){const t=tawaran;if(!t)return;tawaran=null;await t.prompt();await t.userChoice;pasangKemas()},
day(v){sel=v},water(v){const d=day(sel);d.water=Math.max(0,Math.min(50,d.water+Number(v)));save()},
habit(v){const d=day(sel),i=d.done.indexOf(v);i<0?d.done.push(v):d.done.splice(i,1);save()},
mood(v){const d=day(sel);d.mood=d.mood===+v?null:+v;save()},range(v){range=+v},
delfood(v){const d=day(sel);d.foods=d.foods.filter(f=>f.id!==v);if(save())toast(T('Makanan dipadam'))},
delmove(v){const d=day(sel);d.moves=d.moves.filter(f=>f.id!==v);if(save())toast(T('Aktiviti dipadam'))},
addfood(){const h=new Date().getHours();dlgCtx={m:h<11?0:h<16?1:h<19?3:2,q:1};foodPick();return 1},
food(v){dlgCtx.f=+v;foodStep();return 1},foodback(){foodPick();return 1},own(){dlgCtx.f=null;foodOwn();return 1},
meal(v){dlgCtx.m=+v;document.querySelectorAll('#dlg [data-act=meal]').forEach((b,i)=>{b.setAttribute('aria-pressed',i===+v);b.style.background=i===+v?'':'var(--surf)'});return 1},
qty(v){dlgCtx.q=+v;foodStep();$(`#dlg [data-act=qty][data-v="${v}"]`).focus();return 1},
savefood(){const f=FOODS[dlgCtx.f];addFood(fn(f),Math.round(f[2]*dlgCtx.q),dlgCtx.q);return 1},close(){close();return 1},
gambar(){gambarBuka();return 1},pilihgambar(){$('#gbr').click();return 1},
tanya(){tanyaBuka();return 1},idea(v){$('#dlg [name=n]').value=v;tanya(v);return 1},
anggar(){const b=$('#dlg [data-act=anggar]'),n=$('#dlg [name=n]'),q=txt(n.value,60),o=$('#ag');if(!q){o.textContent=T('Isi nama makanan dahulu.');n.focus();return 1}
  b.disabled=true;o.textContent=T('Sedang anggar…');
  ai('anggar',q).then(a=>{if(!o.isConnected)return;b.disabled=false;if(a.ralat){o.textContent=a.ralat;return}
    const k=num(a.kcal,0,5000);if(k===null){o.textContent=T('AI tak kenal makanan ini. Cuba tulis nama lain.');return}
    $('#dlg [name=k]').value=k;o.textContent=`${T('Anggaran AI:')} ${fmt(k)} kcal${txt(a.hidangan,60)?' '+T('untuk')+' '+txt(a.hidangan,60):''}. ${T('Boleh ubah sebelum simpan.')}`});return 1},
addhabit(){open(`${head(T('Tambah tabiat'))}<form data-form="habit"><label>${T('Nama tabiat')}<input name="n" maxlength="40" required autocomplete="off" placeholder="${T('Contoh: Baca buku')}"></label><label>${T('Nota pendek (tak wajib)')}<input name="o" maxlength="60" autocomplete="off" placeholder="${T('Contoh: 5 muka surat')}"></label><button class="btn">${T('Simpan')}</button></form>`);return 1},
edithabits(){open(`${head(T('Buang tabiat'))}<p class="sub">${T('Tanda siap untuk tabiat itu pada hari lepas pun akan dibuang.')}</p>${S.habits.map(h=>`<div class="row"><span style="min-width:0;overflow-wrap:anywhere">${hv(h,'name')}</span><button class="btn white sm" data-act="delhabit" data-v="${esc(h.id)}" aria-label="${T('Buang')} ${hv(h,'name')}">${T('Buang')}</button></div>`).join('')}`);return 1},
delhabit(v){S.habits=S.habits.filter(h=>h.id!==v);for(const d of Object.values(S.days))d.done=d.done.filter(x=>x!==v);const ok=save();close();if(ok)toast(T('Tabiat dibuang'))},
export(){S.savedAt=today();save();const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.href=u;a.download=`bloom-salinan-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);toast(T('Salinan disediakan. Simpan fail itu di tempat selamat.'))},
import(){$('#file').click();return 1},
restore(){S=dlgCtx.data;const ok=save();close();if(ok)toast(T('Rekod dah dipulihkan'))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b){if(e.target===$('#dlg'))close();return}
  if(!A[b.dataset.act](b.dataset.v))render(b)});
document.addEventListener('input',e=>{if(e.target.id==='q')$('#fl').innerHTML=foodList(e.target.value)});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.num){const n=t.value===''&&!t.validity.badInput?null:num(t.value,+t.min,+t.max);if(n===null&&(t.value!==''||t.validity.badInput)){toast(T('Isi nombor antara {a} dan {b}',{a:fmt(t.min),b:fmt(t.max)}));t.value=peek(t.dataset.num==='weight'?today():sel)[t.dataset.num]??'';return}
    day(t.dataset.num==='weight'?today():sel)[t.dataset.num]=n!==null&&t.dataset.num==='steps'?Math.round(n):n;if(save())toast(T('Disimpan'));if(t.dataset.num==='weight')setTimeout(render);return}
  if(t.id==='gbr'){const f=t.files[0];t.value='';if(f)analisis(f);return}
  if(t.id==='file'&&t.files[0]){let d=null;try{if(t.files[0].size<2e7)d=clean(JSON.parse(await t.files[0].text()))}catch{}t.value='';
    if(!d){toast(T('Fail ini bukan salinan BLOOM, atau fail rosak. Rekod sekarang tak berubah.'));return}
    dlgCtx={data:d};open(`${head(T('Pulihkan salinan?'))}<p>${T('Salinan ini ada rekod untuk {n} hari. Rekod dalam telefon sekarang akan diganti.',{n:Object.keys(d.days).length})}</p><button class="btn" data-act="restore">${T('Ya, pulihkan')}</button><button class="btn white" data-act="close">${T('Batal')}</button>`)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
  switch(f.dataset.form){
    case'move':{moveT=+v.t;const m=num(v.min,1,1440);if(m===null)return;day(sel).moves.push({id:uid(),t:moveT,min:Math.round(m)});const ok=save();render();if(ok)toast(T('Aktiviti disimpan'));break}
    case'tanya':{const n=txt(v.n,300);if(n)tanya(n);break}
    case'gambar':{let c=0;for(let i=0;i<8;i++){const n=txt(v['n'+i],60),k=num(v['k'+i],0,5000);if(!v['p'+i]||!n||k===null)continue;day(sel).foods.push({id:uid(),n,k:Math.round(k),q:1,m:dlgCtx.m});c++}
      if(!c){toast(T('Tanda sekurang-kurangnya satu makanan'));return}const ok=save();close();render();if(ok)toast(T('{n} makanan disimpan',{n:c}));break}
    case'own':{const n=txt(v.n,60),k=num(v.k,0,5000);if(!n||k===null){toast(T('Isi nama makanan dahulu'));return}addFood(n,Math.round(k),1);break}
    case'habit':{const n=txt(v.n,40);if(!n){toast(T('Isi nama tabiat dahulu'));return}if(S.habits.length>=30){toast(T('Paling banyak 30 tabiat'));return}S.habits.push({id:uid(),icon:'leaf',name:n,note:txt(v.o,60)});const ok=save();close();render();if(ok)toast(T('Tabiat ditambah'));break}
    case'profil':{S.name=txt(v.name,30);S.water=Math.round(num(v.water,1,20)??S.water);S.kcal=num(v.kcal,1200,4000);S.showMood='showMood'in v;S.showWeight='showWeight'in v;const ok=save();render();if(ok)toast(T('Profil disimpan'))}
  }});

/* ---------- Paparan ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let lastK=0;
// Nombor kalori naik dari nilai lama ke nilai baru.
function countUp(){const el=$('.ring strong');if(!el)return;const a=lastK,b=kcal(peek(sel));lastK=b;if(a===b||calm.matches)return;
  const t0=performance.now();(function step(t){if(!el.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/600));el.textContent=fmt(Math.round(a+(b-a)*(1-(1-p)**4)));if(p<1)requestAnimationFrame(step)})(t0)}
function render(from){
  const r=location.hash.slice(1),next=Object.hasOwn(V,r)?r:'utama',moved=next!==route;
  if(moved&&route)sel=today();if(next==='utama')sel=today();
  if(sel<dkey(ago(6))||sel>today())sel=today();
  route=next;const app=$('#app');
  // Kesan masuk hanya bila tukar halaman atau tempoh graf, bukan setiap kali rekod.
  app.classList.toggle('enter',moved||from?.dataset?.act==='range');app.innerHTML=V[route]();countUp();
  const act=route==='tabiat'||route==='tips'?'utama':route;
  const nav=$('#nav'),L=[['utama','home','Utama'],['makan','bowl','Makan'],['gerak','walk','Gerak'],['kemajuan','chart','Kemajuan'],['profil','user','Profil']];
  if(!nav.firstChild)nav.innerHTML=L.map(([h,i,l])=>`<a href="#${h}">${svg(i,23,'currentColor',1.8)}${T(l)}</a>`).join('');
  L.forEach(([h],i)=>{const a=nav.children[i];if(h===act){a.setAttribute('aria-current','page');nav.style.setProperty('--i',i)}else a.removeAttribute('aria-current')});
  if(from?.dataset?.act){const b=[...app.querySelectorAll('[data-act]')].find(x=>x.dataset.act===from.dataset.act&&x.dataset.v===from.dataset.v);if(b){b.focus({preventScroll:true});if(from.dataset.act==='habit'&&b.getAttribute('aria-pressed')==='true')b.classList.add('baru')}}
}
addEventListener('hashchange',()=>{if($('#dlg').open)close();render();scrollTo(0,0);$('#app').focus({preventScroll:true})});
let shown=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown!==today()){shown=today();sel=today();render()}});
addEventListener('storage',e=>{if(e.key===KEY){S=load();render()}});
render();if(bad)toast(T('Rekod lama tak dapat dibaca. Pulihkan daripada salinan dalam Profil.'));
navigator.storage?.persist?.().catch(()=>{});
// Bila versi baru siap diambil, muat semula sekali supaya rupa baru terus nampak.
if('serviceWorker'in navigator&&navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!$('#dlg').open&&!/INPUT|SELECT/.test(document.activeElement?.tagName||''))location.reload()},{once:true});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
