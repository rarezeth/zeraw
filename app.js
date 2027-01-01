(()=>{
'use strict';
/* ========== yardımcılar ========== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pkey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const [y,m,d]=k.split('-').map(Number);return dkey(new Date(y,m-1,d+n,12))};
const today=()=>dkey();
const DRX=/^\d{4}-\d\d-\d\d$/,TRX=/^([01]\d|2[0-3]):[0-5]\d$/;
const isDate=k=>typeof k==='string'&&DRX.test(k)&&!isNaN(pkey(k).getTime())&&dkey(pkey(k))===k;
/* iki yerel tarih arasındaki gün farkı (b - a). Saat kayması (DST) sonucu etkilemez. */
const dayDiff=(a,b)=>{const p=a.split('-').map(Number),q=b.split('-').map(Number);return Math.round((Date.UTC(q[0],q[1]-1,q[2])-Date.UTC(p[0],p[1]-1,p[2]))/86400000)};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:null};
const f1=n=>(Math.round(n*10)/10).toString().replace('.',',');
const MON=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const DAYN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const DAYS=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const fdate=k=>{const d=pkey(k);return d.getDate()+' '+MON[d.getMonth()]};
const fdow=k=>DAYN[pkey(k).getDay()];
const weekStart=(k=today())=>{const d=pkey(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return dkey(d)};
const weekDays=(k=today())=>{const s=weekStart(k);return [0,1,2,3,4,5,6].map(i=>addD(s,i))};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const tmin=t=>{const [h,m]=String(t||'0:0').split(':').map(Number);return (h||0)*60+(m||0)};
const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const phoneTime=()=>hhmm(tmin(S.profile.sleep)-60);   // telefonu bırakma: yatıştan 1 saat önce
const isStandalone=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}};
const mmss=s=>{s=Math.max(0,Math.round(s));return pad(Math.floor(s/60))+':'+pad(s%60)};
const val=v=>typeof v==='function'?v():v;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ========== ikonlar ========== */
const IC={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
drop:'<path d="M12 2.7C9 7 6 10 6 14a6 6 0 0 0 12 0c0-4-3-7-6-11.3z"/>',
dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
fork:'<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M17 3c-2 2-3 5-3 8h3v10"/>',
book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v15H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
face:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
star:'<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/>',
chart:'<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>',
camera:'<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
gift:'<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-3-5 0 .5 1 3 1 5 0zM12 8c2-4 6-3 5 0-.5 1-3 1-5 0z"/>',
note:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
home:'<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
flame:'<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
minus:'<path d="M5 12h14"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
play:'<path d="M7 4l13 8-13 8z"/>',
pause:'<path d="M8 4v16M16 4v16"/>',
reset:'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
down:'<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
up:'<path d="M12 17V5M7 9l5-5 5 5M4 20h16"/>',
trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
left:'<path d="M15 5l-7 7 7 7"/>',
cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
shirt:'<path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
moon2:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/><path d="M17 3v3M15.5 4.5h3"/>',
scale:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 9a4 4 0 0 1 8 0M12 9l2-2"/>'
};
const ic=(n,s=20)=>'<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const MOUTH=['M8 16.5c1.2-1.8 6.8-1.8 8 0','M8.5 15.8c2-1 5-1 7 0','M9 15.5h6','M8.5 14.5c2 1.6 5 1.6 7 0','M8 14c1.5 3 6.5 3 8 0'];
const faceSvg=(v,s=30)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9 10h.01M15 10h.01" stroke-width="2.6"/><path d="'+MOUTH[v-1]+'"/></svg>';

/* ========== durum (telefonda saklanır) ========== */
const KEY='zdp.v1';          // anahtar adı geriye uyumluluk için aynı kalır; şema sürümü S.v içinde
const SCHEMA=2;
let storeOK=true,loadNote=null;
const DEF=()=>({v:SCHEMA,created:today(),
  profile:{name:'',height:165,startWeight:90,goalWeight:75,wake:'07:00',sleep:'23:00',onboarded:false},
  settings:{theme:'light',sound:true,waterGoal:8,limTik:60,limGame:120,readGoal:15,lastBackup:null,backupSnooze:0,starter:true,starterSnooze:0,tourDone:false,lite:false},
  days:{},measures:[],spent:0,badges:{},claimed:{},weekly:{},courage:{},notes:[],photos:[],shop:null,alarms:{},
  deload:{},easyOff:{},pantry:[],
  rewards:[{id:'r1',n:'1 saat ekstra oyun',c:250},{id:'r2',n:'Sevdiğin yemeği söyle',c:400},{id:'r3',n:'Kendine küçük bir hediye al',c:1200}],
  redeemed:[]});

/* ---------- veri doğrulama ve sürüm yükseltme (migration) ----------
   Eski, eksik veya bozuk alanlar çökmeye yol açmasın diye her yüklemede ve yedek içe aktarımında çalışır.
   Bilinmeyen alanlar silinmez (ileri uyumluluk), sadece bilinen alanların tipi düzeltilir. */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const nOr=(v,def,lo,hi)=>{const n=typeof v==='number'?v:num(v);return n==null||!isFinite(n)?def:clamp(n,lo,hi)};
const sOr=(v,def,max=600)=>typeof v==='string'?v.slice(0,max):def;
const tOr=(v,def)=>typeof v==='string'&&TRX.test(v)?v:def;
const objOr=v=>isObj(v)?v:{};
const arrOr=v=>Array.isArray(v)?v:[];
const WK_TYPES=['A','B','C','R'];
function cleanDay(x){
  if(!isObj(x))return null;
  const d=Object.assign({},x);
  d.done=objOr(d.done);
  if(d.water!=null)d.water=nOr(d.water,0,0,20);
  if(d.wkType!=null&&!WK_TYPES.includes(d.wkType))delete d.wkType;
  if(d.movedFrom!=null&&!isDate(d.movedFrom))delete d.movedFrom;
  if(d.movedTo!=null&&!isDate(d.movedTo))delete d.movedTo;
  if(d.sets!=null){const o={};if(isObj(d.sets))for(const id in d.sets){o[id]=arrOr(d.sets[id]).map(s=>isObj(s)?{kg:sOr(s.kg,'',12),reps:sOr(s.reps,'',12),done:!!s.done}:{})}d.sets=o}
  if(d.form!=null)d.form=objOr(d.form);
  if(d.cardio!=null){d.cardio=isObj(d.cardio)?{min:nOr(d.cardio.min,0,0,600),kind:sOr(d.cardio.kind,'Bisiklet',20)}:{min:0}}
  for(const f of ['steps','focusMin','focusN','skill','read'])if(d[f]!=null)d[f]=nOr(d[f],0,0,200000);
  if(d.screen!=null){d.screen=isObj(d.screen)?{tik:nOr(d.screen.tik,0,0,1440),game:nOr(d.screen.game,0,0,1440)}:{tik:0,game:0}}
  if(d.sleep!=null){const s=objOr(d.sleep);if(TRX.test(s.bed||'')&&TRX.test(s.wake||''))d.sleep={bed:s.bed,wake:s.wake};else delete d.sleep}
  if(d.mood!=null){const m=objOr(d.mood);d.mood={v:m.v!=null?nOr(m.v,3,1,5)|0:undefined,note:sOr(m.note,'',240)}}
  if(d.quests!=null)d.quests=objOr(d.quests);
  if(d.meals!=null)d.meals=objOr(d.meals);
  if(d.hyg!=null)d.hyg=objOr(d.hyg);
  if(d.ate!=null)d.ate=sOr(d.ate,'',400);
  return d;
}
function normalize(o){
  const D=DEF();
  if(!isObj(o))return D;
  const S2=Object.assign(D,o);
  S2.v=nOr(o.v,1,0,999);
  S2.created=isDate(o.created)?o.created:today();
  if(o.planStart!=null&&!isDate(o.planStart))delete S2.planStart;
  const P=objOr(o.profile),P0=DEF().profile;
  S2.profile={name:sOr(P.name,'',24),height:nOr(P.height,P0.height,100,230),startWeight:nOr(P.startWeight,P0.startWeight,30,300),
    goalWeight:P.goalWeight===null?null:nOr(P.goalWeight,P0.goalWeight,30,300),wake:tOr(P.wake,P0.wake),sleep:tOr(P.sleep,P0.sleep),onboarded:!!P.onboarded};
  const T=objOr(o.settings),T0=DEF().settings;
  S2.settings=Object.assign({},T,{theme:['light','dark','system'].includes(T.theme)?T.theme:T0.theme,sound:T.sound!==false,
    waterGoal:Math.round(nOr(T.waterGoal,T0.waterGoal,1,20)),limTik:nOr(T.limTik,T0.limTik,0,900),limGame:nOr(T.limGame,T0.limGame,0,900),readGoal:nOr(T.readGoal,T0.readGoal,0,600),
    lastBackup:T.lastBackup==null?null:nOr(T.lastBackup,null,0,1e14),backupSnooze:nOr(T.backupSnooze,0,0,1e14),starter:T.starter!==false,starterSnooze:nOr(T.starterSnooze,0,0,1e14),
    tourDone:T.tourDone==null?!!P.onboarded:!!T.tourDone,lite:!!T.lite});
  const days={};for(const k in objOr(o.days)){if(!isDate(k))continue;const d=cleanDay(o.days[k]);if(d)days[k]=d}S2.days=days;
  S2.measures=arrOr(o.measures).filter(m=>isObj(m)&&isDate(m.d)).map(m=>{const r={d:m.d};for(const f of ['weight','waist','chest','arm','neck']){const v=num(m[f]);if(v!=null&&v>0&&v<400)r[f]=v}return r});
  S2.spent=nOr(o.spent,0,0,1e9);
  for(const f of ['badges','claimed','weekly','courage','alarms','deload','easyOff'])S2[f]=objOr(o[f]);
  for(const wk in S2.weekly){const w=S2.weekly[wk];if(!isObj(w)){delete S2.weekly[wk];continue}if(w.goals!=null){const g=arrOr(w.goals);w.goals=[0,1,2].map(i=>isObj(g[i])?{t:sOr(g[i].t,'',60),d:!!g[i].d}:{t:'',d:false})}if(w.pledge!=null)w.pledge=sOr(w.pledge,'',90)}
  for(const id in S2.alarms){const a=S2.alarms[id];if(!isObj(a)){delete S2.alarms[id];continue}if(a.t!=null&&!TRX.test(a.t))delete a.t}
  S2.notes=arrOr(o.notes).filter(n=>isObj(n)&&typeof n.t==='string').map(n=>({id:sOr(n.id,'n'+hash(n.t),40),d:isDate(n.d)?n.d:today(),t:n.t.slice(0,600)}));
  S2.photos=arrOr(o.photos).filter(p=>isObj(p)&&typeof p.id==='string'&&['progress','meal','posture'].includes(p.kind)).map(p=>({id:p.id.slice(0,40),d:isDate(p.d)?p.d:today(),kind:p.kind}));
  S2.rewards=Array.isArray(o.rewards)?o.rewards.filter(r=>isObj(r)&&typeof r.n==='string').map(r=>({id:sOr(r.id,'r'+hash(r.n),40),n:r.n.slice(0,50),c:Math.round(nOr(r.c,100,1,1e7))})):D.rewards;
  S2.redeemed=arrOr(o.redeemed).filter(r=>isObj(r)&&typeof r.n==='string').map(r=>({n:r.n.slice(0,50),d:isDate(r.d)?r.d:today()}));
  S2.shop=Array.isArray(o.shop)?o.shop.filter(x=>isObj(x)&&typeof x.n==='string').map((x,i)=>({id:sOr(x.id,'s'+i,40),n:x.n.slice(0,40),d:!!x.d,p:sOr(x.p,'',10)})):null;
  S2.pantry=arrOr(o.pantry).filter(x=>typeof x==='string').slice(0,60);
  return migrate(S2);
}
/* sürüm adımları: her yeni şema sürümünde buraya bir adım eklenir */
function migrate(s){
  if(s.v<2){
    // v1 -> v2: yeni alanlar (deload, easyOff, pantry, hijyen, tur) varsayılanla eklendi.
    // Eski kullanıcı onboarding'i görmüşse tanıtım turunu tekrar gösterme.
    if(s.profile.onboarded)s.settings.tourDone=true;
    s.v=2;
  }
  return s;
}
let S;
(function load(){
  let r=null;
  try{r=localStorage.getItem(KEY)}catch(e){storeOK=false}
  if(r){
    try{S=normalize(JSON.parse(r));return}
    catch(e){
      // bozuk veri: üzerine yazmadan önce bir kopyasını sakla
      try{localStorage.setItem(KEY+'.bozuk-'+Date.now(),r)}catch(e2){}
      loadNote='Kayıtlı veri okunamadı. Eski verinin bir kopyası saklandı, uygulama temiz başladı. Yedeğin varsa Araçlar > Yedekleme bölümünden geri yükle.';
    }
  }
  S=DEF();
})();
let saveT=null,saveWarned=false;
function flush(){clearTimeout(saveT);saveT=null;try{localStorage.setItem(KEY,JSON.stringify(S));storeOK=true}catch(e){storeOK=false;if(!saveWarned){saveWarned=true;setTimeout(()=>toast('Veri kaydedilemedi. Depolama dolu olabilir, yedek al.'),0)}}}
function save(){clearTimeout(saveT);saveT=setTimeout(flush,150)}
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
const dd=k=>S.days[k]||(S.days[k]={});
const rd=k=>S.days[k]||{};

/* ========== fotoğraf deposu (IndexedDB) ========== */
const PH={};
let idbOK=false,idbDb=null;
const idb={
  open(){return new Promise((res,rej)=>{try{const r=indexedDB.open('zdp',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>{idbDb=r.result;idbOK=true;res()};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
  put(id,v){return new Promise((res,rej)=>{if(!idbOK)return res();const q=idbDb.transaction('p','readwrite').objectStore('p').put(v,id);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})},
  del(id){return new Promise((res,rej)=>{if(!idbOK)return res();const q=idbDb.transaction('p','readwrite').objectStore('p').delete(id);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})},
  all(){return new Promise((res,rej)=>{if(!idbOK)return res({});const out={};const q=idbDb.transaction('p','readonly').objectStore('p').openCursor();q.onsuccess=()=>{const c=q.result;if(c){out[c.key]=c.value;c.continue()}else res(out)};q.onerror=()=>rej(q.error)})}
};
function shrink(file,max=720,q=.72){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',q))};im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'))};im.src=url})}

/* ========== ses, konfeti, bildirim ========== */
let AC=null;
function sfx(k){
  if(!S.settings.sound)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended')AC.resume();
    const seq={tap:[[520,.04]],on:[[660,.06],[990,.09]],lvl:[[523,.1],[659,.1],[784,.1],[1047,.22]],done:[[784,.12],[988,.12],[1319,.28]],tick:[[880,.06]],fast:[[880,.09],[1175,.09],[1568,.16]],next:[[659,.14],[523,.2]]}[k]||[];
    let t=AC.currentTime;
    for(const [f,d] of seq){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.03);t+=d*.9}
  }catch(e){}
}
const fx=$('#fx'),fctx=fx.getContext('2d');
let parts=[],fxRun=false,fdpr=1;
function sizeFx(){fdpr=Math.min(devicePixelRatio||1,2);fx.width=innerWidth*fdpr;fx.height=innerHeight*fdpr;fctx.setTransform(fdpr,0,0,fdpr,0,0)}
function burst(x,y,n=40){
  if(reduce)return;
  if(S.settings.lite)n=Math.min(n,12);
  if(x==null){x=innerWidth/2;y=innerHeight*.4}
  const cols=['#1269d9','#46bfff','#ffffff','#9ad8ff','#ffd166','#7be0b5'];
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=2+Math.random()*6;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,g:.16,r:2+Math.random()*3.5,c:cols[i%cols.length],life:1,rot:Math.random()*6,vr:(Math.random()-.5)*.4,star:Math.random()<.3})}
  if(!fxRun){fxRun=true;requestAnimationFrame(fxLoop)}
}
function fxLoop(){
  fctx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>p.life>0&&p.y<innerHeight+20);
  for(const p of parts){p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.vx*=.992;p.life-=.012;p.rot+=p.vr;fctx.globalAlpha=Math.max(0,Math.min(1,p.life*1.4));fctx.fillStyle=p.c;fctx.save();fctx.translate(p.x,p.y);fctx.rotate(p.rot);
    if(p.star){fctx.beginPath();for(let i=0;i<5;i++){const a=i*1.2566-1.5708;fctx.lineTo(Math.cos(a)*p.r*1.7,Math.sin(a)*p.r*1.7);const b=a+.6283;fctx.lineTo(Math.cos(b)*p.r*.7,Math.sin(b)*p.r*.7)}fctx.closePath();fctx.fill()}
    else fctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);
    fctx.restore()}
  fctx.globalAlpha=1;
  if(parts.length)requestAnimationFrame(fxLoop);else fxRun=false;
}
let toastQ=[],toastBusy=false;
function toast(m){toastQ.push(m);if(!toastBusy)nextToast()}
function nextToast(){const m=toastQ.shift();const el=$('#toast');if(!m){toastBusy=false;el.classList.remove('show');return}toastBusy=true;el.textContent=m;el.classList.add('show');setTimeout(()=>{el.classList.remove('show');setTimeout(nextToast,260)},2300)}

/* ========== gökyüzü: yıldızlar ve kayan yıldızlar ========== */
/* Performans: sekme gizliyken veya tam ekran katman açıkken çizim durur; hafif modda / azaltılmış hareket
   tercihinde / düşük pilde yıldızlar bir kez çizilir (yanıp sönme ve kayan yıldız yok). */
const sky={wake(){},reset(){}};
function startSky(){
  const c=$('#stars'),x=c.getContext('2d');
  let W=0,H=0,dpr=1,stars=[],shots=[],next=700,last=performance.now(),raf=0;
  const lite=()=>!!(S.settings.lite||reduce||ui.lowPower);
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);stars=[];const n=Math.round(W*H/(lite()?14000:8500));for(let i=0;i<n;i++)stars.push({x:Math.random()*W,y:Math.random()*H*.92,r:Math.random()*1.4+.3,p:Math.random()*6.28,s:.6+Math.random()*1.6})}
  const dark=()=>document.documentElement.getAttribute('data-theme')==='dark';
  function spawn(){const th=(22+Math.random()*20)*Math.PI/180;shots.push({x:W*(.25+Math.random()*.85),y:-30+Math.random()*H*.35,dx:-Math.cos(th),dy:Math.sin(th),v:520+Math.random()*420,len:140+Math.random()*130,life:0})}
  function draw(now,dt,still){
    x.clearRect(0,0,W,H);
    const dk=dark();
    for(const s of stars){const a=still?.8:.35+.65*(.5+.5*Math.sin(now/1000*s.s+s.p));x.globalAlpha=(dk?.9:.75)*a;x.fillStyle='#ffffff';x.beginPath();x.arc(s.x,s.y,s.r,0,6.283);x.fill();
      if(!dk&&s.r>1.2){x.globalAlpha=.35*a;x.fillStyle='#5aaeff';x.beginPath();x.arc(s.x,s.y,s.r*2.2,0,6.283);x.fill()}}
    x.globalAlpha=1;
    if(still)return;
    next-=dt*1000;if(next<=0){spawn();if(Math.random()<.25)setTimeout(spawn,260);next=1300+Math.random()*2400}
    shots=shots.filter(s=>s.x>-300&&s.y<H+300&&s.life<4);
    for(const s of shots){s.life+=dt;s.x+=s.dx*s.v*dt;s.y+=s.dy*s.v*dt;
      const tx=s.x-s.dx*s.len,ty=s.y-s.dy*s.len;
      let g=x.createLinearGradient(s.x,s.y,tx,ty);
      g.addColorStop(0,dk?'rgba(190,230,255,.55)':'rgba(40,130,255,.45)');g.addColorStop(1,'rgba(60,150,255,0)');
      x.strokeStyle=g;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(s.x,s.y);x.lineTo(tx,ty);x.stroke();
      g=x.createLinearGradient(s.x,s.y,tx,ty);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');
      x.strokeStyle=g;x.lineWidth=2.2;x.beginPath();x.moveTo(s.x,s.y);x.lineTo(tx,ty);x.stroke();
      x.fillStyle='#fff';x.shadowColor=dk?'#8fe0ff':'#2b8cff';x.shadowBlur=14;x.beginPath();x.arc(s.x,s.y,2.4,0,6.283);x.fill();x.shadowBlur=0}
  }
  function frame(now){
    raf=0;
    if(document.hidden||overEl){return}           // durdu; görünür olunca sky.wake() yeniden başlatır
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(lite()){shots=[];draw(now,0,true);return}  // tek kare, döngü yok
    draw(now,dt,false);
    raf=requestAnimationFrame(frame);
  }
  sky.wake=()=>{if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}};
  sky.reset=()=>{size();sky.wake()};
  size();
  addEventListener('resize',()=>{size();sizeFx();sky.wake()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sky.wake()});
  sky.wake();
}

/* ========== tema ========== */
const sysDark=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){
  const t=S.settings.theme;
  const dk=t==='dark'||(t==='system'&&sysDark.matches);
  document.documentElement.setAttribute('data-theme',dk?'dark':'light');
  document.documentElement.classList.toggle('lite',!!S.settings.lite);
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',dk?'#071330':'#eaf5ff');
  sky.wake();
}

/* ========== içerik: program, yemek, antrenman ========== */
const PLAN=['R','A','B','C','A','B','C'];            // getDay(): Paz=0
const WKI={
  A:{n:'Gün A: Bacak ve itiş',ex:[
    {id:'squat',n:'Squat (halter veya dumbbell)',sets:3,reps:'10',inc:5,tip:'Sırt dik, dizler ayak ucuyla aynı yöne baksın. İlk haftalar çok hafif başla.',steps:['Ayaklar omuz genişliğinde, ayak uçları hafif dışa baksın.','Göğsün dik, karnın sıkı. Kalçanı geriye iterek otur.','Uyluklar yere paralel olunca topuklardan iterek kalk.'],alt:'Zorlanırsan bir bench’e oturup kalk veya dumbbell’ı göğsünde tutarak yap.'},
    {id:'bench',n:'Bench press',sets:3,reps:'8-10',inc:2.5,tip:'Ağırlığı yavaş artır. Mümkünse yanında biri olsun, halteri tek başına yüklenme.',steps:['Sırtüstü yat, ayaklar yere basık, kürek kemikleri geride.','Halteri omuzdan biraz geniş tut, göğsüne kontrollü indir.','Dirsekler gövdeyle yaklaşık 45 derece, nefes vererek yukarı it.'],alt:'Halter ağır gelirse iki dumbbell ile yap veya şınav çek. Kaldıramayacağın kadar ağırlık yükleme.'},
    {id:'row',n:'Tek kol dumbbell row',sets:3,reps:'10',inc:2,tip:'Bench’e dayan, dirseği gövdeye yakın çek.',steps:['Bir elin ve dizin bench’te, sırtın yere paralel.','Dumbbell’ı yerden kalçana doğru, dirseği gövdeye yakın çek.','Üstte kürek kemiğini sık, yavaşça indir.'],alt:'Ağır gelirse daha hafif dumbbell al ve inişi yavaşlat.'},
    {id:'plank',n:'Plank (saniye)',sets:3,reps:'30',unit:'sn',tip:'Kalça düşmesin, nefesini tutma.',steps:['Dirsekler omzun altında, ayak uçlarında dur.','Baştan topuğa düz çizgi: kalça ne düşsün ne havaya kalksın.','Karnını sık, doğal nefes al.'],alt:'Zorlanırsan dizlerin yerde yap veya süreyi 15-20 saniyeye indir.'}]},
  B:{n:'Gün B: Sırt, omuz ve kol',ex:[
    {id:'rdl',n:'Romanya deadlift (dumbbell)',sets:3,reps:'10',inc:2.5,steps:['Dumbbell’lar önde, dizler hafif bükük.','Kalçanı geriye iterek gövdeni öne eğ. Sırt düz, dumbbell’lar bacağa yakın iner.','Kalçanı öne iterek doğrul. Sırtı yuvarlamak yok.'],alt:'Ağırlığı azalt, hareketi yarım yap. Belinde ağrı olursa dur.',tip:'Dizler hafif bükük, kalçayı geri it, sırtı düz tut. Halterle ağır deadlift için acele etme.'},
    {id:'ohp',n:'Dumbbell omuz press',sets:3,reps:'10',inc:1,tip:'Karnı sık, belden geriye yaslanma.',steps:['Dumbbell’lar omuz hizasında, ayaklar omuz genişliğinde.','Karnını sık, kolları başının üstüne doğru it.','Yavaşça omuz hizasına indir. Belden geriye yaslanma.'],alt:'Oturarak yapabilirsin, daha hafif dumbbell al.'},
    {id:'push',n:'Şınav (zor gelirse dizde)',sets:3,reps:'8-12',tip:'Vücut düz çizgi. Tam yapamıyorsan dizde veya bench’e el koyarak yap.',steps:['Eller omuzdan biraz geniş, vücut baştan topuğa düz.','Göğsünü yere yaklaştır, dirsekler yaklaşık 45 derece.','Yere basıp it. Kalçan düşmesin.'],alt:'Dizlerinde yap veya ellerini bench’e koyarak eğimli şınav çek.'},
    {id:'curl',n:'Dumbbell biceps curl',sets:3,reps:'12',inc:1,tip:'Sallanma yok, yavaş indir.',steps:['Ayakta, dirsekler gövdeye yapışık.','Dumbbell’ı omuza doğru kıvır, üstte bir an tut.','Yavaşça indir. Gövdeyi sallayarak kaldırma.'],alt:'Daha hafif dumbbell kullan veya oturarak yap.'}]},
  C:{n:'Kardiyo günü',cardio:true},
  R:{n:'Dinlenme günü',rest:true}
};
/* Plan: başlangıç gününden itibaren 28 günlük aylar.
   1. ay: alışma > düzen > güç > zirve. 2. ay ve sonrası: biraz daha yüksek hacim, yine 3 ağırlık + 3 kardiyo + 1 dinlenme.
   Uyarlama: geçen plan haftasında 6 antrenman gününden 2'den azı yapıldıysa o hafta kolay haftaya döner.
   Deload: her 4. haftanın sonunda, yeni ayın ilk haftası isteğe bağlı hafif hafta yapılabilir. */
const INTERVAL_HOW=['5 dk ısınma: hafif tempoda pedalla.','Hızlı bölüm: 1 dk zor tempo (10 üzerinden 7 efor). Nefesin hızlanır ama kelime kelime konuşabilirsin.','Rahat bölüm: çok hafif pedalla ve nefesini topla (süresi aşağıda yazıyor).','Hızlı ve rahat bölümü yazılan sayı kadar tekrarla.','5 dk soğuma: yavaşla, nefesini normale getir.'];
const IV6={n:6,easy:120},IV8={n:8,easy:90};
const PLAN_CARDIO=[
 [{min:20,kind:'Bisiklet',how:'Hafif tempo, konuşabileceğin hızda pedalla. Direnci düşük tut.'},{min:25,kind:'Yürüyüş',how:'Tempolu yürüyüş: adımlar kısa ve hızlı, kollar doğal sallansın.'},{min:30,kind:'Yürüyüş',how:'Rahat tempoda, mümkünse dışarıda yürü ve gün ışığı al.'}],
 [{min:25,kind:'Bisiklet',how:'Direnci biraz artır. Konuşabilir ama şarkı söyleyemez tempo.'},{min:30,kind:'Yürüyüş',how:'Tempolu yürüyüş, mümkünse hafif yokuş ekle.'},{min:35,kind:'Yürüyüş',how:'Rahat tempoda uzun yürüyüş.'}],
 [{min:30,kind:'Bisiklet',how:'Orta tempo, direnci geçen haftadan biraz yüksek tut.'},{min:30,kind:'Bisiklet',interval:true,iv:IV6,how:'Aralıklı antrenman. Yeni başlayanlar için kısa ve kontrollü.'},{min:40,kind:'Yürüyüş',how:'Uzun tempolu yürüyüş.'}],
 [{min:30,kind:'Bisiklet',interval:true,iv:IV8,how:'Aralıklı antrenman. Hızlı bölümde formunu bozma.'},{min:30,kind:'Bisiklet',interval:true,iv:IV8,how:'Aynı aralıklı antrenman, hızlı bölümlerde biraz daha zorla.'},{min:45,kind:'Yürüyüş',how:'Ayın son kardiyosu: rahat tempoda 45 dk yürüyüş.'}]
];
const PLAN_CARDIO2=[
 [{min:30,kind:'Bisiklet',how:'Orta tempo. Direnci geçen ayın son haftası kadar tut.'},{min:30,kind:'Bisiklet',interval:true,iv:IV6,how:'Aralıklı antrenman, 6 tekrar.'},{min:40,kind:'Yürüyüş',how:'Tempolu yürüyüş, mümkünse dışarıda.'}],
 [{min:35,kind:'Bisiklet',how:'Orta tempo, konuşabildiğin ama zorlandığın hız.'},{min:30,kind:'Bisiklet',interval:true,iv:IV8,how:'Aralıklı antrenman, 8 tekrar.'},{min:45,kind:'Yürüyüş',how:'Uzun tempolu yürüyüş.'}],
 [{min:30,kind:'Bisiklet',interval:true,iv:IV8,how:'Aralıklı antrenman, 8 tekrar.'},{min:40,kind:'Bisiklet',how:'Orta tempo, sabit hız.'},{min:45,kind:'Yürüyüş',how:'Tempolu yürüyüş, hafif yokuş ekle.'}],
 [{min:30,kind:'Bisiklet',interval:true,iv:IV8,how:'Aralıklı antrenman, hızlı bölümlerde biraz daha zorla.'},{min:40,kind:'Bisiklet',how:'Orta tempo.'},{min:50,kind:'Yürüyüş',how:'Ayın son kardiyosu: rahat tempoda uzun yürüyüş.'}]
];
const PL=[
 {sets:2,reps:'12',push:'6-10',plank:'20',rest:60,steps:6000,t:'Alışma haftası',load:'Çok hafif ağırlık, formu öğren. Son tekrar kolay hissettirsin.',cardio:PLAN_CARDIO[0]},
 {sets:3,reps:'10-12',push:'8-12',plank:'30',rest:75,steps:7000,t:'Düzen haftası',load:'Formu bozmadan ağırlığı biraz artır. Son tekrarlar hafif zorlasın.',cardio:PLAN_CARDIO[1]},
 {sets:3,reps:'10',push:'10-12',plank:'40',rest:75,steps:8000,t:'Güç haftası',load:'Ağırlığı artır. Son 2 tekrar zor gelsin ama form temiz kalsın.',cardio:PLAN_CARDIO[2]},
 {sets:4,reps:'8-10',push:'12-15',plank:'45',rest:90,steps:9000,t:'Zirve haftası',load:'Ayın en zor haftası. Son tekrarlar zor, form temiz.',cardio:PLAN_CARDIO[3]},
 {sets:3,reps:'10-12',push:'10-12',plank:'45',rest:75,steps:8000,t:'Yeni ay: sağlam başlangıç',load:'Geçen ayın ağırlıklarıyla başla. Form temizse öneriye göre küçük artış dene.',cardio:PLAN_CARDIO2[0]},
 {sets:4,reps:'10',push:'10-15',plank:'45',rest:90,steps:9000,t:'Hacim haftası',load:'4 set. Son 2 tekrar zor gelsin, form temiz kalsın.',cardio:PLAN_CARDIO2[1]},
 {sets:4,reps:'8-10',push:'12-15',plank:'50',rest:90,steps:9000,t:'Güç haftası',load:'Öneri çıkarsa ağırlığı küçük adımla artır. Ağrı varsa artırma.',cardio:PLAN_CARDIO2[2]},
 {sets:4,reps:'8-10',push:'12-15',plank:'60',rest:90,steps:9000,t:'Zirve haftası',load:'Ayın en zor haftası. Ardından istersen 1 hafif hafta (deload) yap.',cardio:PLAN_CARDIO2[3]}
];
const SHORT={squat:'Squat',bench:'Bench press',row:'Row',plank:'Plank',rdl:'Romanya deadlift',ohp:'Omuz press',push:'Şınav',curl:'Biceps curl'};
function planSession(P,wn,i){
  if(i===6)return{type:'R'};
  if(i%2===0)return{type:(wn%2===0?['A','B','A']:['B','A','B'])[i/2]};
  return{type:'C',cardio:P.cardio[(i-1)/2]};
}
const planStartKey=()=>S.planStart||S.created;
/* bir plan haftasında yapılan antrenman günü sayısı (dinlenme günü hariç, en fazla 6) */
function planWeekDone(ps,wn){let c=0;for(let i=0;i<6;i++)if(done(addD(ps,wn*7+i),'workout'))c++;return c}
function planInfo(k){
  const ps=planStartKey(),n=dayDiff(ps,k);
  if(n<0)return null;
  const month=Math.floor(n/28)+1,m=n%28,wk=Math.floor(m/7)+1,i=m%7,wn=Math.floor(n/7),wkStart=addD(ps,wn*7);
  const L=month===1?wk-1:3+wk;
  let mode='normal',why='';
  if(month>=2&&wk===1&&S.deload[month])mode='deload';
  else if(wn>=1&&L>=2&&addD(ps,wn*7-1)<today()&&!S.easyOff[wkStart]){const c=planWeekDone(ps,wn-1);if(c<2){mode='easy';why='Geçen hafta 6 antrenman gününden '+c+' tanesini yaptın. Bu hafta kolay tempoya döndük, sorun değil.'}}
  const base=PL[L];
  const P=mode==='deload'?Object.assign({},base,{sets:2,rest:60,steps:Math.max(6000,base.steps-1000),t:'Hafif hafta (deload)',load:'Ağırlıkları geçen haftanın yaklaşık %70’ine indir. Amaç dinlenmek ve formu tazelemek.',cardio:base.cardio.map(c=>({min:Math.max(20,c.min-10),kind:c.kind,how:'Hafif tempo. Bu hafta zorlamak yok.'}))})
    :mode==='easy'?Object.assign({},PL[1],{t:'Kolay hafta'}):base;
  return Object.assign({n,month,wk,i,wn,wkStart,L,mode,why,P,over:n>=28},planSession(P,wn,i));
}
const wkType=k=>{const o=rd(k).wkType;if(o)return o;const pi=planInfo(k);return pi?pi.type:PLAN[pkey(k).getDay()]};
/* günün kardiyo hedefi: taşınan günse asıl günün hedefi */
const cardioFor=k=>{const d=rd(k);if(d.movedFrom){const p=planInfo(d.movedFrom);if(p&&p.cardio)return p.cardio}const pi=planInfo(k);if(!pi)return null;return pi.cardio||pi.P.cardio[0]};
const exFor=(e,k)=>{const pi=planInfo(k);if(!pi)return e;const P=pi.P;return Object.assign({},e,{sets:P.sets,reps:e.unit==='sn'?P.plank:e.id==='push'?P.push:P.reps})};
const restSec=(k,ex)=>{const pi=planInfo(k);return ex==='plank'?45:(pi?pi.P.rest:75)};
const ivTotal=iv=>600+iv.n*(60+iv.easy);
const VIDEO={squat:'squat nasıl yapılır doğru form başlangıç',bench:'bench press nasıl yapılır doğru form',row:'tek kol dumbbell row nasıl yapılır',plank:'plank nasıl yapılır doğru form',rdl:'dumbbell romanian deadlift nasıl yapılır',ohp:'dumbbell shoulder press nasıl yapılır',push:'şınav nasıl çekilir başlangıç',curl:'dumbbell biceps curl nasıl yapılır',warm:'antrenman öncesi ısınma hareketleri',cool:'antrenman sonrası esneme hareketleri',bike:'sabit bisiklet kardiyo nasıl yapılır başlangıç',walk:'tempolu yürüyüş nasıl yapılır kilo verme',hiit:'sabit bisiklet interval antrenmanı başlangıç',goblet:'goblet squat nasıl yapılır',kneepush:'diz üstü şınav nasıl yapılır'};
const vidLink=(key,label)=>'<a class="vid" href="https://www.youtube.com/results?search_query='+encodeURIComponent(VIDEO[key])+'" target="_blank" rel="noopener noreferrer">'+ic('play',12)+(label||'Videoyu izle')+'</a>';
const MENU=[
 {b:'Yulaf + süt, muz, 1 avuç ceviz',l:'Mercimek çorbası, bulgur pilavı, cacık',d:'Fırın tavuk but, salata, yoğurt',s:'Elma + 1 su bardağı ayran'},
 {b:'3 haşlanmış yumurta, domates, salatalık, 2 dilim tam buğday ekmek',l:'Nohut yemeği, salata, ayran',d:'Ton balıklı veya yumurtalı salata, 1 dilim ekmek',s:'Muz'},
 {b:'Menemen (2-3 yumurta), 2 dilim ekmek, salatalık',l:'Tavuklu bulgur pilavı, yoğurt',d:'Sebzeli kırmızı mercimek çorbası, 2 haşlanmış yumurta',s:'Yoğurt + 1 tatlı kaşığı bal'},
 {b:'Yulaf, yoğurt, elma, tarçın',l:'Kuru fasulye (az yağlı), salata',d:'Tavuk sote, bulgur, cacık',s:'Havuç + 1 avuç leblebi'},
 {b:'2 yumurtalı tost (tam buğday, az peynir), domates',l:'Tavuklu sebze çorbası, 2 dilim ekmek',d:'Mercimek köftesi, yoğurt, salata',s:'Muz + ayran'},
 {b:'Peynirli omlet (2 yumurta), salatalık, zeytin, ekmek',l:'Barbunya veya nohut, pirinç yerine bulgur, salata',d:'Fırın tavuk but, fırın sebze, yoğurt',s:'Elma'},
 {b:'Kahvaltı tabağı: yumurta, domates, salatalık, peynir, zeytin, ekmek',l:'Evde ızgara tavuk, salata, yoğurt',d:'Hafif akşam: çorba + yumurta',s:'Meyve + ayran'}
];
const menu=(k=today())=>MENU[pkey(k).getDay()];
const SHOP0=['Yumurta (30’luk)','Kırmızı mercimek','Nohut','Kuru fasulye','Bulgur','Yulaf','Tavuk but','Domates','Salatalık','Yoğurt','Ayran / süt','Muz','Elma','Tam buğday ekmeği','Havuç','Marul / maydanoz','Ceviz veya leblebi'];

/* günlük program */
const TASKS=[
 {id:'wake',t:()=>S.profile.wake,ic:'sun',title:'Uyan, perdeyi aç',sub:'Alarmı kapat, kalk, 1 bardak su iç.',go:{a:'morning',l:'Sabah sihirbazı'}},
 {id:'amcare',t:'07:10',ic:'spark',title:'Diş fırçala',sub:'2 dakika. Diş ipi bonus.',go:{a:'morning',l:'Sihirbaz'}},
 {id:'face',t:'07:15',ic:'drop',title:'Yüz yıka, nemlendirici, güneş kremi',sub:'Cildin için günlük temel üçlü.'},
 {id:'stretch',t:'07:25',ic:'wind',title:'5 dk esneme ve duruş',sub:'Boyun, omuz, sırt. Omuzlar geride, çene hafif içeride.'},
 {id:'bfast',t:'07:45',ic:'fork',title:'Kahvaltı',sub:()=>menu().b},
 {id:'focus1',t:'09:00',ic:'timer',title:'Odak bloğu 1',sub:'45 dk: kodlama, proje veya öğrenme. Telefon uzakta.',xp:20,go:{a:'goFocus',l:'Odaklan'}},
 {id:'posture',t:'11:00',ic:'user',title:'Duruş molası ve su',sub:'Kalk, omuzlarını aç, bir bardak su iç.'},
 {id:'lunch',t:'13:00',ic:'fork',title:'Öğle yemeği',sub:()=>menu().l},
 {id:'focus2',t:'15:00',ic:'timer',title:'Odak bloğu 2',sub:'Projen veya yeni bir şey öğren.',xp:20,go:{a:'goFocus',l:'Odaklan'}},
 {id:'workout',t:'17:00',ic:'dumb',title:()=>{const k=today(),w=WKI[wkType(k)];if(w.rest)return 'Dinlenme günü: 20 dk yürüyüş (isteğe bağlı)';if(w.cardio){const c=cardioFor(k);return c?'Kardiyo: '+c.min+' dk '+c.kind.toLowerCase()+(c.interval?' (aralıklı)':''):'Kardiyo: 30 dk bisiklet veya yürüyüş'}return 'Antrenman: '+w.n},sub:'Önce 5 dk ısın. Ağrı varsa dur.',xp:40,go:{a:'goWork',l:'Antrenman ekranı'}},
 {id:'shower',t:'18:30',ic:'drop',title:'Duş ve yüz bakımı',sub:'Temiz kıyafet giy.'},
 {id:'dinner',t:'19:30',ic:'fork',title:'Akşam yemeği',sub:()=>menu().d},
 {id:'nosugar',t:'20:00',ic:'drop',title:'Şekerli içecek içmedim',sub:'Gazlı içecek, meyve suyu ve enerji içeceği yok. Su veya ayran.'},
 {id:'read',t:'20:30',ic:'book',title:'15 dk okuma veya eğitici video',sub:'Süreyi Araçlar > Beceri ve okuma bölümüne yaz.',go:{a:'goSkills',l:'Kaydet'}},
 {id:'screen',t:'21:15',ic:'phone',title:'Ekran limitimi tuttum',sub:'TikTok ve oyun süreni kaydet, limitin altında mısın bak.',go:{a:'goScreen',l:'Süreleri gir'}},
 {id:'prep',t:'21:30',ic:'note',title:'Yarına hazırlık',sub:'Kıyafet, su şişesi, yarının 3 hedefi.'},
 {id:'phonedown',t:()=>phoneTime(),ic:'phone',title:'Telefonu bırak',sub:'Yatıştan 1 saat önce. Şarja tak, yataktan uzağa koy.',go:{a:'phoneDown',l:'Bırakma modu'}},
 {id:'pmcare',t:'22:10',ic:'spark',title:'Akşam bakımı: diş, diş ipi, yüz',sub:'Uyumadan önce temiz diş ve yüz.'},
 {id:'breathe',t:'22:30',ic:'wind',title:'2 dk nefes egzersizi',sub:'Yavaş nefes uykuyu kolaylaştırır.',go:{a:'goBreathe',l:'Başla'}},
 {id:'sleep',t:()=>S.profile.sleep,ic:'moon',title:'Yat, ışıkları kapat',sub:'Hedef 8 saat uyku.'}
];
const ttime=t=>val(t.t);
const GOOD=.6;
const STARTER=['wake','amcare','workout','nosugar','phonedown','pmcare','sleep'];
const SOFT=['wake','amcare','sleep'];
const activeTasks=()=>S.settings.starter?TASKS.filter(t=>STARTER.includes(t.id)):TASKS;
const tasksFor=k=>rd(k).soft?TASKS.filter(t=>SOFT.includes(t.id)):activeTasks();

/* görevler (quest) */
const QUESTS=[
 {id:'q1',t:'Telefonsuz 1 saat geçir'},{id:'q2',t:'20 şınav yap (parça parça olur)'},{id:'q3',t:'10 dk yürüyüşe çık'},
 {id:'q4',t:'Şekerli içecek içme'},{id:'q5',t:'Odanı 10 dakikada topla'},{id:'q6',t:'Bir kişiye içten bir iltifat et'},
 {id:'q7',t:'Aynaya bak, kendine 3 güzel şey söyle'},{id:'q8',t:'Yeni bir şey öğren ve bir cümleyle not et'},
 {id:'q9',t:'Öğünlerde porsiyonu bir kaşık azalt'},{id:'q10',t:'Gece atıştırması yapma'},{id:'q11',t:'15 dk ders veya proje çalış'},
 {id:'q12',t:'Merdiven çık, asansörü kullanma'},{id:'q13',t:'Yatmadan önce yarının 3 hedefini yaz'},{id:'q14',t:'Su şişeni gün içinde 2 kez doldur'},
 {id:'q15',t:'Dik otur: her saat başı duruşunu düzelt'},{id:'q16',t:'Bir arkadaşına mesaj at ve nasıl olduğunu sor'}
];
const questsFor=k=>{const h=hash(k);const a=[];let i=h;while(a.length<3){const q=QUESTS[i%QUESTS.length];if(!a.includes(q))a.push(q);i=Math.imul(i,1103515245)+12345>>>0}return a};

const QUOTES=['Bugünün küçük adımı, üç ay sonraki farkın ta kendisi.','Motivasyon gelip geçer, rutin kalır.','Mükemmel olmak zorunda değilsin. Sadece bugün de gel.','Bir tik, bir set, bir bardak su: seri böyle büyür.','Kendine verdiğin sözü tut, gerisi gelir.','Yorgunluk geçer, vazgeçmenin pişmanlığı kalır.','Dünkü sen için değil, üç ay sonraki sen için çalış.','Zor olan başlamak. Başladıysan yarısı bitti.','Uyku, en ucuz ve en güçlü antrenman ortağındır.','Disiplin, canın istemediğinde de yapabilmektir.','Her tekrar, kendine verdiğin bir kanıt.','Küçük ilerleme de ilerlemedir.','Ekran seni beklesin, hedeflerin beklemesin.','Bugün yapacağın en iyi yatırım kendin.','Vazgeçmek aklına geldiyse, devam etmenin tam zamanı.','Güçlü beden, sakin zihin. İkisi de pratikle gelir.','Başkasıyla değil, dünkü seninle yarış.','İstikrar, yeteneği yener.','Her sabah yeni bir sayfa. Kalem sende.','Su iç, dik dur, devam et.','Bir gün değil, her gün.'];
const quote=()=>QUOTES[hash(today())%QUOTES.length];

const COURAGE=['Tanıdığın birine kendin mesaj at ve nasıl olduğunu sor.','Markette veya mağazada görevliye bir şey sor.','Bir kişiye içten, kısa bir iltifat et.','Göz teması kurarak biriyle selamlaş.','5 dakika dışarı çık ve sadece yürü, telefon cebinde kalsın.','Bir hedefini güvendiğin birine anlat.','Bir proje fikrini yaz ve birine göster.','Bilmediğin bir yemeği, yeri veya videoyu dene.','Aynaya bak ve kendine 3 güzel şey söyle.','Bir korkunu not al, ona karşı küçük bir adım yaz.','Bir yetenek videosu izle ve bir şeyini uygula.','Bir arkadaşına yardım teklif et.'];
const CHALLENGES=[
 {id:'ch1',t:'5 gün su hedefini tamamla',goal:5,f:ds=>ds.filter(k=>(rd(k).water||0)>=S.settings.waterGoal).length},
 {id:'ch2',t:'Bu hafta 4 antrenman yap',goal:4,f:ds=>ds.filter(k=>rd(k).done&&rd(k).done.workout).length},
 {id:'ch3',t:'5 gün telefonu zamanında bırak (yatıştan 1 saat önce)',goal:5,f:ds=>ds.filter(k=>rd(k).done&&rd(k).done.phonedown).length},
 {id:'ch4',t:'6 gün sabah dişini fırçala',goal:6,f:ds=>ds.filter(k=>rd(k).done&&rd(k).done.amcare).length},
 {id:'ch5',t:'4 gün günün %70’ini tamamla',goal:4,f:ds=>ds.filter(k=>pct(k)>=.7).length},
 {id:'ch6',t:'5 gün ekran limitinin altında kal',goal:5,f:ds=>ds.filter(k=>{const s=rd(k).screen;return s&&((s.tik||0)+(s.game||0))>0&&(s.tik||0)<=S.settings.limTik&&(s.game||0)<=S.settings.limGame}).length},
 {id:'ch7',t:'5 gün uyku saatini tuttur (±45 dk)',goal:5,f:ds=>ds.filter(k=>sleepOK(k)).length}
];
const weekNo=k=>{const ws=weekStart(k);return Math.floor(dayDiff(ws.slice(0,4)+'-01-01',ws)/7)};
const challengeOf=k=>CHALLENGES[weekNo(k)%CHALLENGES.length];
const courageOf=k=>COURAGE[(weekNo(k)*5)%COURAGE.length];

const STYLE=[
 ['Cilt','Günde 2 kez yüz yıka (sabah ve akşam), nemlendirici sür, gündüz güneş kremi kullan. Yüzü sık sık elleme.'],
 ['Saç','Berbere yüz şekline uygun bir kesim sor. 3-4 haftada bir düzelt, saçı temiz ve şekilli tut.'],
 ['Kıyafet','Ne bol ne dar, bedenine oturan şeyler giy. Sade ve koyu renkler her zaman iyi durur. Temiz ve ütülü olması modelden önemlidir.'],
 ['Dişler ve nefes','Sabah ve akşam fırçala, diş ipi kullan. Gülümsemenin en büyük parçası bu.'],
 ['Duruş','Omuzlar geride, göğüs açık, çene hafif içeride. Telefona bakarken başını öne düşürme.'],
 ['Koku ve temizlik','Her gün duş, temiz çamaşır, hafif bir koku. Az olsun, fark edilsin.'],
 ['Ayakkabı','Temiz, sade bir ayakkabı kombinin yarısını kurtarır.'],
 ['Yüz hatları','Yüzün keskinleşmesinin büyük kısmı vücut yağı azalınca ve yeterli uykuyla gelir. Tuzlu ve işlenmiş gıdayı azalt, su iç, 8 saat uyu.']
];

const ROAD=[
 {w:[1,2],n:'Alışkanlık',goal:'Rutini zorlamadan oturt.',tips:['Başlangıç modunda 7 temel göreve odaklan.','Haftada 3 ağırlık günü ve 3 hafif kardiyo günüyle formu öğren.','Şekerli içeceği bırak, yatış saatini sabitle.','Her gün 20-30 dk yürü.']},
 {w:[3,6],n:'Yağ yakma',goal:'Hareketi ve düzeni artır.',tips:['Haftada 3 ağırlık günü ve 3 kardiyo günü. Aralıklı kardiyo ekle.','Kardiyoyu 30-40 dakikaya çıkar.','Her öğünde protein, tabağın yarısı sebze.','Gece atıştırmasını tamamen kes.']},
 {w:[7,12],n:'Kas ve güç',goal:'Ağırlıkları kademeli artır.',tips:['Spor ekranındaki yeni ağırlık önerilerini dene.','Her harekette 3 set, 8-10 tekrar hedefle.','Haftalık ölçü ve fotoğrafı atlama.','Uykuyu 8 saatin altına düşürme, kas uykuda gelişir.']},
 {w:[13,999],n:'Sürdür',goal:'Yeni hedef koy ve devam et.',tips:['Hedef kilonu ve bel ölçünü gözden geçir.','Programı kendine göre yenile.','Küçük ödüllerle motivasyonu koru.']}
];
const roadWeek=()=>Math.max(1,Math.floor(dayDiff(S.created,today())/7)+1);
const roadPhase=wk=>ROAD.find(p=>wk>=p.w[0]&&wk<=p.w[1])||ROAD[ROAD.length-1];
const topRep=e=>{const m=String(e.reps).match(/\d+/g);return m?+m[m.length-1]:0};
const mealScore=k=>{const m=rd(k).meals;if(!m)return 0;let n=0;for(const x in m){if(m[x].p)n++;if(m[x].v)n++}return n};
const daysSince=k=>dayDiff(k,today());

/* ========== hesaplamalar ========== */
const done=(k,id)=>!!(rd(k).done&&rd(k).done[id]);
const doneN=k=>{const d=S.days[k];if(!d||!d.done)return 0;return tasksFor(k).filter(t=>d.done[t.id]).length};
const pct=k=>{const n=tasksFor(k).length;return n?doneN(k)/n:0};
const hrs=(bed,wake)=>{if(!bed||!wake)return null;let m=tmin(wake)-tmin(bed);if(m<=0)m+=1440;return m/60};
const sleepOK=k=>{const s=rd(k).sleep;if(!s||!s.bed)return false;let a=tmin(s.bed),b=tmin(S.profile.sleep);let diff=Math.abs(a-b);diff=Math.min(diff,1440-diff);return diff<=45};
function dayXp(k){const d=S.days[k];if(!d)return 0;let x=0;if(d.done)for(const t of TASKS)if(d.done[t.id])x+=t.xp||10;if((d.water||0)>=S.settings.waterGoal)x+=15;if(d.quests)for(const q in d.quests)if(d.quests[q])x+=25;x+=(d.focusN||0)*20;if(d.hyg){if(d.hyg.floss)x+=5;if(d.hyg.skin)x+=5}return x}
const totalXp=()=>{let x=0;for(const k in S.days)x+=dayXp(k);x+=S.measures.length*20;x+=Object.keys(S.badges).length*50;x+=Object.keys(S.claimed).length*100;x+=Object.values(S.courage).filter(c=>c&&c.done).length*60;return x};
const availXp=()=>Math.max(0,totalXp()-S.spent);
const xpFor=n=>Math.round(200*Math.pow(n-1,1.5));
const LV=['Rookie','Rookie','Fighter','Fighter','Pro','Pro','Elite','Elite','Elite','Master','Master','Master','Master','Master'];
function lvl(xp){let n=1;while(xpFor(n+1)<=xp)n++;return{n,name:n>=15?'Legend':LV[n-1],cur:xp-xpFor(n),need:xpFor(n+1)-xpFor(n)}}
function streak(){let k=today();if(pct(k)<GOOD)k=addD(k,-1);let s=0;while(pct(k)>=GOOD&&s<2000){s++;k=addD(k,-1)}return s}
const weightNow=()=>{const m=S.measures.filter(x=>x.weight!=null).sort((a,b)=>a.d<b.d?-1:1);return m.length?m[m.length-1].weight:S.profile.startWeight};
let ST={};
function calcStats(){
  const st={streak:streak(),workouts:0,waterDays:0,focusMin:0,quests:0,perfect:0,morning:0,tasks:0};
  for(const k in S.days){const d=S.days[k];
    if(d.done&&d.done.workout)st.workouts++;
    if((d.water||0)>=S.settings.waterGoal)st.waterDays++;
    st.focusMin+=(d.focusMin||0);
    if(d.quests)for(const q in d.quests)if(d.quests[q])st.quests++;
    if(pct(k)>=.999)st.perfect++;
    if(d.done&&d.done.amcare)st.morning++;
    st.tasks+=doneN(k)}
  st.lost=S.profile.startWeight-weightNow();
  st.measures=S.measures.length;
  st.photos=S.photos.filter(p=>p.kind==='progress').length;
  st.level=lvl(totalXp()).n;
  return st;
}
const BADGES=[
 {id:'first',n:'İlk Adım',d:'İlk görevini tamamla',ic:'check',ok:s=>s.tasks>=1},
 {id:'s3',n:'3 Gün Seri',d:'3 gün üst üste iyi gün',ic:'flame',ok:s=>s.streak>=3},
 {id:'s7',n:'Haftalık Seri',d:'7 gün seri',ic:'flame',ok:s=>s.streak>=7},
 {id:'s14',n:'İki Hafta',d:'14 gün seri',ic:'flame',ok:s=>s.streak>=14},
 {id:'s30',n:'Efsane Seri',d:'30 gün seri',ic:'trophy',ok:s=>s.streak>=30},
 {id:'p1',n:'Mükemmel Gün',d:'Bir günün tüm görevleri',ic:'star',ok:s=>s.perfect>=1},
 {id:'w5',n:'Demir Başlangıç',d:'5 antrenman',ic:'dumb',ok:s=>s.workouts>=5},
 {id:'w15',n:'Salon Kurdu',d:'15 antrenman',ic:'dumb',ok:s=>s.workouts>=15},
 {id:'w30',n:'Güçlü Alışkanlık',d:'30 antrenman',ic:'dumb',ok:s=>s.workouts>=30},
 {id:'h7',n:'Su Ustası',d:'7 gün su hedefi',ic:'drop',ok:s=>s.waterDays>=7},
 {id:'m1',n:'Ölçüldü',d:'İlk ölçünü gir',ic:'scale',ok:s=>s.measures>=1},
 {id:'l2',n:'-2 kg',d:'2 kg ver',ic:'chart',ok:s=>s.lost>=2},
 {id:'l5',n:'-5 kg',d:'5 kg ver',ic:'chart',ok:s=>s.lost>=5},
 {id:'l10',n:'-10 kg',d:'10 kg ver',ic:'trophy',ok:s=>s.lost>=10},
 {id:'f10',n:'Odak Ustası',d:'Toplam 10 saat odak',ic:'timer',ok:s=>s.focusMin>=600},
 {id:'q20',n:'Görev Avcısı',d:'20 günlük görev',ic:'target',ok:s=>s.quests>=20},
 {id:'ph',n:'Kamera Hazır',d:'İlk ilerleme fotoğrafı',ic:'camera',ok:s=>s.photos>=1},
 {id:'mo',n:'Sabah Rutini',d:'14 sabah diş fırçalama',ic:'sun',ok:s=>s.morning>=14},
 {id:'lv5',n:'Pro Seviye',d:'Seviye 5’e ulaş',ic:'bolt',ok:s=>s.level>=5}
];
let lastLevel=null;
function touch(el){
  save();
  ST=calcStats();
  // haftalık meydan okuma
  const k=today(),ch=challengeOf(k),wk=weekStart(k);
  if(!S.claimed[wk]&&ch.f(weekDays(k))>=ch.goal){S.claimed[wk]=true;toast('Haftalık meydan okuma tamam! +100 XP');sfx('done');burst()}
  for(const b of BADGES){if(!S.badges[b.id]&&b.ok(ST)){S.badges[b.id]=today();toast('Yeni rozet: '+b.n+' (+50 XP)');sfx('done');burst()}}
  const L=lvl(totalXp()).n;
  if(lastLevel!=null&&L>lastLevel){toast('Seviye atladın: '+L+' · '+lvl(totalXp()).name);sfx('lvl');burst()}
  lastLevel=L;
  save();
}

/* ========== çizim yardımcıları ========== */
const ui={tab:'today',tool:null,gt:'measure',metric:'weight',menuAll:false,focus:null,rest:null,cmpA:null,cmpB:null,ring:{},just:null,sleepIn:null,fMode:25,wsub:'today'};
const CIRC=2*Math.PI*48;
function lineChart(pts,opt={}){
  const w=320,h=170,L=34,R=12,T=12,B=26;
  if(pts.length<1)return '<div class="empty"><b>Henüz veri yok</b>İlk ölçünü girince grafik burada çizilir.</div>';
  const ys=pts.map(p=>p.y);let mn=Math.min(...ys),mx=Math.max(...ys);
  if(opt.goal!=null){mn=Math.min(mn,opt.goal);mx=Math.max(mx,opt.goal)}
  if(mx-mn<1){mx+=.5;mn-=.5}
  const pad=(mx-mn)*.12;mn-=pad;mx+=pad;
  const t0=pkey(pts[0].x).getTime(),t1=pkey(pts[pts.length-1].x).getTime();
  const X=p=>pts.length===1||t1===t0?(L+(w-L-R)/2):L+((pkey(p.x).getTime()-t0)/(t1-t0))*(w-L-R);
  const Y=v=>T+(1-(v-mn)/(mx-mn))*(h-T-B);
  let g='';
  for(let i=0;i<4;i++){const v=mn+(mx-mn)*i/3,y=Y(v);g+='<line class="gd" x1="'+L+'" x2="'+(w-R)+'" y1="'+y+'" y2="'+y+'"/><text x="'+(L-5)+'" y="'+(y+3)+'" text-anchor="end">'+f1(v)+'</text>'}
  let goal='';
  if(opt.goal!=null)goal='<line class="gl2" x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(opt.goal)+'" y2="'+Y(opt.goal)+'"/><text x="'+(w-R)+'" y="'+(Y(opt.goal)-4)+'" text-anchor="end" style="fill:var(--good)">hedef '+f1(opt.goal)+'</text>';
  const path=pts.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(p.y).toFixed(1)).join(' ');
  const area=path+' L'+X(pts[pts.length-1]).toFixed(1)+' '+(h-B)+' L'+X(pts[0]).toFixed(1)+' '+(h-B)+' Z';
  const last=pts[pts.length-1];
  const lab='<text x="'+L+'" y="'+(h-8)+'">'+fdate(pts[0].x)+'</text><text x="'+(w-R)+'" y="'+(h-8)+'" text-anchor="end">'+fdate(last.x)+'</text>';
  return '<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Grafik"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>'+g+goal+'<path d="'+area+'" fill="url(#lg)"/><path class="ln" d="'+path+'"/>'+pts.map(p=>'<circle class="dt" cx="'+X(p).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="2.6"/>').join('')+'<circle cx="'+X(last).toFixed(1)+'" cy="'+Y(last.y).toFixed(1)+'" r="6" fill="var(--accent)" opacity=".25"/><circle cx="'+X(last).toFixed(1)+'" cy="'+Y(last.y).toFixed(1)+'" r="3.6" fill="var(--accent)"/>'+lab+'</svg>';
}
function barChart(items,opt={}){
  const w=320,h=140,L=26,B=22,T=10,n=items.length,mx=Math.max(opt.max||0,...items.map(i=>i.v||0),1);
  const bw=(w-L-6)/n;
  let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Grafik">';
  for(let i=0;i<3;i++){const v=mx*i/2,y=T+(1-v/mx)*(h-T-B);s+='<line class="gd" x1="'+L+'" x2="'+w+'" y1="'+y+'" y2="'+y+'"/><text x="'+(L-4)+'" y="'+(y+3)+'" text-anchor="end">'+Math.round(v*10)/10+'</text>'}
  if(opt.target!=null){const y=T+(1-opt.target/mx)*(h-T-B);s+='<line class="gl2" x1="'+L+'" x2="'+w+'" y1="'+y+'" y2="'+y+'"/>'}
  items.forEach((it,i)=>{const bh=((it.v||0)/mx)*(h-T-B),x=L+i*bw+bw*.18,y=h-B-bh;
    s+='<rect class="bar '+(it.c||'')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" height="'+Math.max(0,bh).toFixed(1)+'" rx="5"/><text x="'+(x+bw*.32).toFixed(1)+'" y="'+(h-7)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return s+'</svg>';
}
function ringSvg(p,key,size=112,r=48,sw=10,cls=''){
  const c=2*Math.PI*r,to=c*(1-clamp(p,0,1)),from=ui.ring[key]!=null?ui.ring[key]:c;
  ui.ring[key]=to;
  return '<svg class="ringsvg" width="'+size+'" height="'+size+'" viewBox="0 0 '+(r*2+sw*2)+' '+(r*2+sw*2)+'" style="transform:rotate(-90deg)"><circle class="ring-bg '+cls+'" cx="'+(r+sw)+'" cy="'+(r+sw)+'" r="'+r+'" fill="none" stroke-width="'+sw+'"/><circle class="ring-fg '+cls+'" data-to="'+to+'" cx="'+(r+sw)+'" cy="'+(r+sw)+'" r="'+r+'" fill="none" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+from+'"/></svg>';
}
function animRings(){requestAnimationFrame(()=>requestAnimationFrame(()=>{$$('.ring-fg[data-to]').forEach(e=>{e.style.strokeDashoffset=e.dataset.to})}))}
const taskRow=(t,k,now,extra)=>{
  const d=done(k,t.id),tm=ttime(t),sub=val(t.sub),title=val(t.title);
  return '<div class="task'+(d?' done':'')+(now?' now':'')+'"><div class="tm">'+esc(tm)+'</div><div class="grow"><div class="tt">'+esc(title)+(now?'<span class="tag">ŞİMDİ</span>':'')+'</div>'+(sub?'<div class="ts">'+esc(sub)+'</div>':'')+(t.go&&!d?'<button class="go" data-a="'+t.go.a+'">'+ic('play',12)+esc(t.go.l)+'</button>':'')+'</div><button class="ck'+(ui.just===t.id?' pop':'')+'" data-a="task" data-id="'+t.id+'" aria-pressed="'+d+'" aria-label="'+esc(title)+'">'+ic('check',18)+'</button></div>';
};
const nextTask=k=>{const nm=nowMin();const open=tasksFor(k).filter(t=>!done(k,t.id));if(!open.length)return null;return open.find(t=>tmin(ttime(t))>=nm-25)||open[0]};

const needsSoft=()=>{const k=today();return !rd(k).soft&&daysSince(S.created)>=3&&pct(addD(k,-1))<.3&&pct(addD(k,-2))<.3&&pct(k)<.5};
const lastProgressPhoto=()=>{const a=S.photos.filter(p=>p.kind==='progress').map(p=>p.d).sort();return a.length?a[a.length-1]:null};
const photoDue=()=>{const l=lastProgressPhoto();return l?daysSince(l)>=7:daysSince(S.created)>=7};
const INCR={squat:5,bench:2.5,row:2,rdl:2.5,ohp:1,curl:1};
/* her hareket için ekipmana göre alternatif ve yaygın hatalar */
const EXX={
 squat:{alts:['Halter yoksa veya ağır gelirse: goblet squat (dumbbell’ı göğüs hizasında tut).','Dizin hassassa: bench’e oturup kalk (box squat), derinliği azalt.'],errs:['Dizlerin içe çökmesi.','Topukların yerden kalkması.','Sırtın yuvarlanması, göğsün öne düşmesi.']},
 bench:{alts:['Bench yoksa: yerde sırtüstü dumbbell press (floor press).','Yalnızsan: halter yerine iki dumbbell kullan, zorlanınca yana bırakabilirsin.','Hiç ağırlık yoksa: şınav.'],errs:['Kalçayı bench’ten kaldırmak.','Halteri göğüste sektirmek.','Dirsekleri gövdeye 90 derece açmak (omzu zorlar).']},
 row:{alts:['Bench yoksa: bir elini sandalyeye veya masaya dayayarak yap.','Dumbbell yoksa: dolu bir sırt çantası ile.'],errs:['Gövdeyi döndürerek çekmek.','Omzu kulağa doğru kaldırmak.','Ağırlığı hızlı ve kontrolsüz indirmek.']},
 plank:{alts:['Zor gelirse: dizler yerde plank.','Dirseğin rahatsızsa: kollar düz, şınav pozisyonunda plank.'],errs:['Kalçanın düşmesi (bel çukurlaşır).','Kalçanın çok havaya kalkması.','Nefesi tutmak.']},
 rdl:{alts:['Dumbbell yoksa: hafif halterle aynı hareket.','Belin hassassa: yerde kalça köprüsü (glute bridge).'],errs:['Sırtı yuvarlamak.','Dizleri fazla bükerek squat’a çevirmek.','Ağırlığı bacaklardan uzakta tutmak.']},
 ohp:{alts:['Ayakta zor gelirse: bench’te sırt destekli oturarak.','Omzun ağrırsa: çok hafif dumbbell ile yana açış yap veya bu hareketi o gün atla.'],errs:['Belden geriye yaslanmak.','Dirsekleri tamamen yana açmak.','Yarım indirip yarım kaldırmak.']},
 push:{alts:['Zor gelirse: eller bench’te eğimli şınav.','Daha kolayı: dizde şınav veya duvar şınavı.'],errs:['Kalçanın düşmesi.','Başı öne uzatmak (göğüs yerine çene iner).','Yarım tekrar yapmak.']},
 curl:{alts:['Dumbbell yoksa: halterle curl veya dolu su şişeleri.','Dirseğin rahatsızsa: daha hafif ağırlık, avuçlar birbirine bakacak şekilde (hammer curl).'],errs:['Gövdeyi sallayarak kaldırmak.','Dirsekleri öne kaçırmak.','İnişi bırakıvermek.']}
};
/* son antrenmandaki kayıt: setler + o günkü his (form) */
function lastSession(id,k){for(let i=1;i<=60;i++){const x=addD(k,-i),d=rd(x),a=d.sets&&d.sets[id];if(a){const v=a.filter(s=>s&&s.reps);if(v.length)return{k:x,sets:v,form:(d.form&&d.form[id])||null}}}return null}
const bestSet=sets=>{let b=null;for(const s of sets){const kg=num(s.kg)||0,r=num(s.reps)||0;if(!b||kg>b.kg||(kg===b.kg&&r>b.r))b={kg,r}}return b};
const roundKg=v=>Math.round(v*2)/2;
/* İlerleme kuralı (basit ve açıklanabilir):
   - Geçen sefer hedef set sayısı kadar set yazıldıysa, hepsi hedef aralığın üst sınırına ulaştıysa ve "zorlandım/ağrı" işaretlenmediyse: ağırlığı bir adım artır.
   - Ağrı işaretlendiyse: %10 azalt veya kolay versiyonu yap.
   - Diğer durumlarda: aynı ağırlıkla tüm setlerde üst sınıra ulaşmayı hedefle.
   - Hafif haftada (deload): geçen ağırlığın yaklaşık %70'i. */
function suggest(e,k){
  const ls=lastSession(e.id,k);if(!ls)return null;
  const sets=ls.sets,top=topRep(e),b=bestSet(sets),pi=planInfo(k);
  const allTop=sets.length>=e.sets&&sets.every(s=>(num(s.reps)||0)>=top);
  const formTxt=ls.form==='pain'?'pain':ls.form==='hard'?'hard':'ok';
  if(formTxt==='pain')return 'Geçen sefer ağrı işaretledin. Bugün ağırlığı yaklaşık %10 azalt veya kolay versiyonu yap. Ağrı sürerse dur ve doktora danış.';
  if(e.unit==='sn'){const t=Math.max(...sets.map(s=>num(s.reps)||0));return allTop&&formTxt==='ok'?'Geçen sefer en iyi '+t+' sn. Bugün '+(t+5)+' sn dene.':'Geçen sefer en iyi '+t+' sn. Aynı süreyi tut, tüm setlerde '+top+' sn olunca artır.'}
  if(e.id==='push'||!b.kg){
    if(e.id!=='push'&&!b.kg)return 'Bir ağırlık seç ve kilosunu yaz, sonraki sefer net öneri çıkarırım.';
    return allTop&&formTxt==='ok'?'Geçen sefer en iyi setin '+b.r+' tekrar. Zorlaştır: daha yavaş in veya ayaklarını bench’e koy.':'Geçen sefer en iyi setin '+b.r+' tekrar. Tüm setlerde '+top+' tekrara ulaşmayı hedefle.';
  }
  const last='Geçen sefer '+f1(b.kg)+' kg × '+b.r+' yaptın.';
  if(pi&&pi.mode==='deload')return last+' Hafif haftadasın: bugün '+f1(roundKg(b.kg*.7))+' kg ile temiz form.';
  if(allTop&&formTxt==='ok')return last+' Tüm setler hedefte, bugün '+f1(b.kg+(e.inc||INCR[e.id]||1))+' kg dene.';
  if(formTxt==='hard')return last+' Zorlandığını işaretledin. Bugün yine '+f1(b.kg)+' kg, formu temizle.';
  return last+' Bugün yine '+f1(b.kg)+' kg. Tüm setlerde '+top+' tekrara ulaşınca artır.';
}
/* kişisel rekorlar: tamamlanan setlerden */
function prsOf(before){
  const out={};
  for(const k in S.days){if(before&&k>=before)continue;const st=S.days[k].sets;if(!st)continue;
    for(const id in st)for(const s of st[id]){if(!s||!s.done)continue;const kg=num(s.kg)||0,r=num(s.reps)||0;if(!r)continue;const o=out[id]||(out[id]={kg:0,r:0,d:k,maxR:0});
      if(kg>o.kg||(kg===o.kg&&r>o.r)){o.kg=kg;o.r=r;o.d=k}if(r>o.maxR)o.maxR=r}}
  return out;
}
const how=e=>{
  if(!e.steps)return '';
  const x=EXX[e.id]||{};
  return '<div class="row wrap mt">'+vidLink(e.id)+(e.id==='squat'?vidLink('goblet','Goblet squat'):e.id==='push'?vidLink('kneepush','Diz üstü şınav'):'')+'</div>'+
  '<details class="how"><summary>'+ic('play',12)+'Nasıl yapılır?</summary><ol class="clean" style="list-style:decimal;margin-top:8px">'+e.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+
  (x.errs?'<p style="margin-top:10px;font-weight:700;font-size:13px">Yaygın hatalar</p><ul class="clean" style="margin-top:4px">'+x.errs.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+'</details>'+
  '<details class="how"><summary>'+ic('reset',12)+'Alternatif ve kolaylaştırma</summary>'+(x.alts?'<ul class="clean" style="margin-top:8px">'+x.alts.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+'<p class="muted" style="margin-top:8px;font-size:13px"><b>Zorlanırsan:</b> '+esc(e.alt)+'</p><p class="muted" style="margin-top:6px;font-size:13px">Keskin ağrı, baş dönmesi veya göğüs ağrısı olursa dur. Ağrı sürerse doktora git.</p></details>';
};
const postureCard=()=>{
  const pp=S.photos.filter(p=>p.kind==='posture').sort((a,b)=>a.d<b.d?1:-1).slice(0,12);
  return '<section class="card"><h2><span>'+ic('user',18)+'Duruş kontrolü</span><label class="btn sm ghost" style="cursor:pointer">'+ic('plus',14)+'Yan profil<input type="file" accept="image/*" hidden data-i="photo" data-kind="posture"></label></h2><p class="muted" style="font-size:13px">Telefonu göz hizasına koy, yan dön ve doğal dur. İki haftada bir çekip karşılaştır.</p><ul class="clean mt"><li>Kulağın omzunun üstünde mi? Boyun öne düşmesin.</li><li>Omuzlar geride, göğüs açık mı?</li><li>Karnın hafif sıkılı, bel aşırı çukur değil mi?</li><li>Dizler kilitli değil mi?</li></ul>'+(pp.length?'<div class="photos mt">'+pp.map(photoTile).join('')+'</div>':'')+'</section>';
};
function weekMessage(){
  const k=today(),w=weekStats(k),wk=weekStart(k),pl=(S.weekly[wk]&&S.weekly[wk].pledge)||'';
  return 'Zera Day Planner haftalık özetim ('+fdate(wk)+' - '+fdate(addD(wk,6))+'):\n- Görev tamamlama: %'+Math.round(w.pct*100)+'\n- Antrenman: '+w.work+' gün\n- Su hedefi: '+w.water+' gün\n'+(w.sleep!=null?'- Ortalama uyku: '+f1(w.sleep)+' saat\n':'')+'- Seri: '+ST.streak+' gün'+(pl?'\n\nSözüm: '+pl:'')+'\n\nBeni kontrol et!';
}

/* ========== BUGÜN ========== */
const VIEWS={};
VIEWS.today=()=>{
  const k=today(),d=rd(k),p=pct(k),n=doneN(k),xp=totalXp(),L=lvl(xp),nt=nextTask(k);
  const h=new Date().getHours();
  const g=h<5?'İyi geceler':h<12?'Günaydın':h<18?'İyi günler':'İyi akşamlar';
  const wk=weekStart(k),wg=(S.weekly[wk]&&S.weekly[wk].goals)||[];
  const water=d.water||0,wgoal=S.settings.waterGoal;
  const qs=questsFor(k);
  let out='';
  out+='<div><h1 class="h1">'+g+(S.profile.name?', '+esc(S.profile.name):'')+'</h1><p class="sub">'+(p>=1?'Bugünün tüm görevleri tamam. Harikasın.':nt?'Sıradaki: '+esc(val(nt.title))+' ('+esc(ttime(nt))+')':'Bugünkü görevlerin hazır.')+'</p></div>';
  out+='<section class="card hero"><div class="ringbox">'+ringSvg(p,'day')+'<div class="rt"><b>'+Math.round(p*100)+'%</b><small>'+n+'/'+tasksFor(k).length+'</small></div></div><div><div class="lvl-n">Seviye '+L.n+' · '+L.name+'</div><div class="xpbar"><i style="width:'+Math.round(L.cur/L.need*100)+'%"></i></div><small>'+L.cur+' / '+L.need+' XP</small><div class="chips"><span class="chip on-hero">'+ic('flame',14)+ST.streak+' gün seri</span><span class="chip on-hero">'+ic('star',14)+availXp()+' puan</span></div></div></section>';
  if(!storeOK)out+='<div class="card warnbox">Bu tarayıcı verileri kaydetmeye izin vermiyor. İlerlemen sayfa kapanınca silinir. Araçlar bölümünden sık sık yedek al.</div>';
  else if(backupDue()){const l=S.settings.lastBackup,ago=l?Math.max(0,Math.floor((Date.now()-l)/86400000)):null;
    out+='<section class="card warnbox"><b>'+ic('up',16)+' Yedek zamanı</b><p style="margin-top:4px">'+(ago!=null?'Son yedeğin '+ago+' gün önce.':'Henüz hiç yedek almadın.')+' Verilerin sadece bu telefonda duruyor; iPhone tarayıcı verisini silebilir. 1 dakikada yedek al.</p><div class="row wrap mt"><button class="btn sm" data-a="goBackup">Yedek al</button><button class="btn ghost sm" data-a="backupLater">3 gün sonra hatırlat</button></div></section>'}
  if(ui.swWaiting)out+='<section class="card"><div class="row between wrap"><div><b>Yeni sürüm hazır</b><p class="muted" style="font-size:13px">Verilerin silinmez.</p></div><button class="btn sm" data-a="swUpdate">Güncelle</button></div></section>';
  if(loadNote)out+='<section class="card warnbox"><p>'+esc(loadNote)+'</p><button class="btn ghost sm mt" data-a="loadNoteOk">Tamam</button></section>';
  if(d.soft)out+='<section class="card"><div class="row between wrap"><div><b>Kötü gün modu açık</b><p class="muted">Bugün sadece 3 şey yeter: su, diş, uyku.</p></div><button class="btn ghost sm" data-a="softOff">Normal güne dön</button></div></section>';
  else if(needsSoft())out+='<section class="card"><b>Zor bir dönem geçiriyor olabilirsin, sorun değil.</b><p class="muted">Seriyi korumak için bugün sadece 3 şey yap: su içmek, diş fırçalamak, zamanında yatmak.</p><button class="btn block mt" data-a="softOn">Kötü gün modunu aç</button></section>';
  if(S.settings.starter&&daysSince(S.created)>=14&&Date.now()>(S.settings.starterSnooze||0))out+='<section class="card"><b>2 haftadır buradasın!</b><p class="muted">Temel görevlere alıştıysan tam programa (20 görev) geçebilirsin.</p><div class="row wrap mt"><button class="btn" data-a="fullMode">Tam programa geç</button><button class="btn ghost" data-a="starterLater">Biraz daha kal</button></div></section>';
  if(photoDue())out+='<section class="card"><div class="row between wrap"><div><b>Haftalık fotoğraf günü</b><p class="muted">Aç karnına tart, ölç, fotoğraf çek.</p></div><button class="btn ghost sm" data-a="goPhoto">Fotoğraf ekle</button></div></section>';
  if(nt)out+='<section class="card"><h2><span>'+ic('bolt',18)+'Sıradaki</span><span class="chip">'+esc(ttime(nt))+'</span></h2><div class="tt" style="font-weight:700;font-size:16px">'+esc(val(nt.title))+'</div>'+(val(nt.sub)?'<p class="muted" style="margin-top:2px">'+esc(val(nt.sub))+'</p>':'')+'<div class="row wrap mt"><button class="btn" data-a="task" data-id="'+nt.id+'">'+ic('check',18)+'Tamamladım</button>'+(nt.go?'<button class="btn ghost" data-a="'+nt.go.a+'">'+esc(nt.go.l)+'</button>':'')+'</div></section>';
  out+='<section class="card"><p class="quote">“'+esc(quote())+'”</p></section>';
  {const rw=roadWeek(),ph=roadPhase(rw);out+='<section class="card"><div class="row between wrap"><div><small>Yol haritası</small><div style="font-weight:700">Hafta '+rw+(rw<=12?' / 12':'')+' · '+ph.n+'</div><p class="muted" style="font-size:13px">'+esc(ph.goal)+'</p></div><button class="btn ghost sm" data-a="goRoad">Detay</button></div></section>'}
  if(wg.some(x=>x&&x.t))out+='<section class="card"><h2><span>'+ic('target',18)+'Bu haftanın hedefleri</span></h2>'+wg.map((x,i)=>x&&x.t?'<div class="li"><button class="ck" data-a="wgoal" data-i="'+i+'" aria-pressed="'+!!x.d+'" aria-label="Hedef">'+ic('check',18)+'</button><span class="grow'+(x.d?' muted':'')+'">'+esc(x.t)+'</span></div>':'').join('')+'</section>';
  else out+='<section class="card"><div class="row between wrap"><div><b>Haftalık hedeflerini yaz</b><p class="muted">Pazar akşamı gelecek haftayı planla.</p></div><button class="btn ghost sm" data-a="goWeek">Planla</button></div></section>';
  let gl='';for(let i=0;i<wgoal;i++)gl+='<button class="gl'+(i<water?' f':'')+'" data-a="waterTo" data-n="'+(i+1)+'" aria-label="'+(i+1)+'. bardak"></button>';
  out+='<section class="card"><h2><span>'+ic('drop',18)+'Su</span><span class="num">'+water+' / '+wgoal+' bardak</span></h2><div class="glasses">'+gl+'</div><div class="row mt"><button class="btn ghost sm" data-a="water" data-d="-1" aria-label="Bir bardak geri al">'+ic('minus',16)+'</button><button class="btn sm grow" data-a="water" data-d="1">'+ic('plus',16)+'Bir bardak içtim</button></div><p class="muted mt" style="font-size:12.5px">Bardak yaklaşık 250 ml. Hedef günde yaklaşık '+(wgoal*.25).toString().replace('.',',')+' litre.</p></section>';
  out+=hygCard(k);
  out+='<section class="card"><h2><span>'+ic('target',18)+'Günlük görevler</span><span class="xp">+25 XP</span></h2>'+qs.map(q=>'<div class="li"><button class="ck'+(ui.just===q.id?' pop':'')+'" data-a="quest" data-id="'+q.id+'" aria-pressed="'+!!(d.quests&&d.quests[q.id])+'" aria-label="'+esc(q.t)+'">'+ic('check',18)+'</button><span class="grow'+(d.quests&&d.quests[q.id]?' muted':'')+'">'+esc(q.t)+'</span></div>').join('')+'</section>';
  const nm=nowMin();
  const cur=nt;
  out+='<section class="card"><h2><span>'+ic('clock',18)+'Günün programı</span><span class="chip">'+n+'/'+tasksFor(k).length+'</span></h2>'+tasksFor(k).map(t=>taskRow(t,k,cur&&cur.id===t.id&&tmin(ttime(t))<=nm+30&&!done(k,t.id))).join('')+(S.settings.starter&&!d.soft?'<p class="muted mt" style="font-size:12.5px">Başlangıç modundasın: sadece 7 temel görev. Hazır olunca Ayarlar bölümünden tam programa geçebilirsin.</p>':'')+(d.soft?'':'<button class="btn ghost sm mt" data-a="softOn">Bugün zor bir gün</button>')+'</section>';
  return out;
};
/* yedek hatırlatması: en az 7 gündür yedek yoksa (hiç yoksa uygulama 7 günlükse) nazik bir kart */
const backupDue=()=>{
  if(!Object.keys(S.days).length&&!S.measures.length)return false;
  if(Date.now()<(S.settings.backupSnooze||0))return false;
  const l=S.settings.lastBackup;
  return l?(Date.now()-l)/86400000>=7:daysSince(S.created)>=7;
};
/* hijyen: diş sabah/akşam ayrı, diş ipi, yüz, cilt. Kaçırınca ceza yok, seri yeniden başlar. */
const HYG=[['am','Sabah diş','spark'],['pm','Akşam diş','moon'],['floss','Diş ipi','spark'],['face','Yüz yıkama','drop'],['skin','Nemlendirici / güneş kremi','sun']];
const HYG_TASK={am:'amcare',pm:'pmcare',face:'face'};
const hygOK=k=>{const h=rd(k).hyg;return !!(h&&h.am&&h.pm)};
function hygStreak(){let k=today();if(!hygOK(k))k=addD(k,-1);let s=0;while(hygOK(k)&&s<2000){s++;k=addD(k,-1)}return s}
function hygBest(){const ks=Object.keys(S.days).filter(hygOK).sort();let b=0,c=0,prev=null;for(const k of ks){c=prev&&dayDiff(prev,k)===1?c+1:1;b=Math.max(b,c);prev=k}return b}
function hygCard(k){
  const h=rd(k).hyg||{},n=HYG.filter(x=>h[x[0]]).length,st=hygStreak();
  return '<section class="card"><h2><span>'+ic('spark',18)+'Hijyen</span><span class="chip">'+n+' / '+HYG.length+'</span></h2><div class="row wrap" style="gap:8px">'+HYG.map(x=>'<button class="tg'+(h[x[0]]?' on':'')+'" data-a="hyg" data-k="'+x[0]+'" aria-pressed="'+!!h[x[0]]+'">'+ic(x[2],14)+x[1]+'</button>').join('')+'</div><p class="muted mt" style="font-size:12.5px">'+(st?'Diş serisi (sabah + akşam): '+st+' gün. ':'Sabah ve akşam diş fırçalayınca diş serin başlar. ')+(hygBest()>st?'En iyi serin: '+hygBest()+' gün. ':'')+'Bir gün kaçarsa sorun değil, ertesi gün yeniden başlar.</p></section>';
}

/* ========== SPOR ========== */
const lastSets=(id,k)=>{for(let i=1;i<=60;i++){const a=rd(addD(k,-i)).sets;if(a&&a[id]){const v=a[id].filter(s=>s&&s.reps);if(v.length)return v}}return null};
const volumeOf=d=>{let v=0;if(d.sets)for(const id in d.sets)for(const s of d.sets[id])if(s&&s.reps&&s.done)v+=(num(s.kg)||0)*(num(s.reps)||0);return Math.round(v)};
VIEWS.work=()=>{
  const k=today(),d=rd(k),ty=wkType(k),w=WKI[ty],pi=planInfo(k);
  let out='<h1 class="h1">Spor</h1><p class="sub">'+fdow(k)+' · '+esc(w.n)+'</p>';
  out+=workSeg();
  if(ui.wsub==='plan')return out+planView();
  if(ui.wsub==='stats')return out+workStats();
  out+='<div class="seg">'+['A','B','C','R'].map(x=>'<button class="'+(x===ty?'on':'')+'" data-a="wkType" data-t="'+x+'" aria-pressed="'+(x===ty)+'">'+({A:'Gün A',B:'Gün B',C:'Kardiyo',R:'Dinlenme'})[x]+'</button>').join('')+'</div>';
  if(d.movedFrom)out+='<section class="card"><div class="row between wrap"><div><b>Taşınan antrenman</b><p class="muted" style="font-size:13px">'+fdate(d.movedFrom)+' gününün antrenmanı bugüne taşındı.</p></div><button class="btn ghost sm" data-a="unmove">Geri al</button></div></section>';
  if(pi){
    const P=pi.P,pc=cardioFor(k),det=w.rest?'Dinlenme: esneme ve hafif yürüyüş':w.cardio?(pc?pc.min+' dk '+pc.kind.toLowerCase()+(pc.interval?' (aralıklı)':''):'Kardiyo'):P.sets+' set x '+P.reps+' tekrar · yaklaşık 50 dk';
    out+='<section class="card"><div class="row between wrap"><div class="grow"><small>Plan · Ay '+pi.month+' · Gün '+(pi.n%28+1)+' / 28 · Hafta '+pi.wk+'</small><div style="font-weight:700;font-size:16px">'+esc(w.n)+'</div><p class="muted" style="font-size:13px">Saat 17:00 · '+esc(det)+'</p></div><button class="btn ghost sm" data-a="wsub" data-v="plan">Planı aç</button></div>'+
      (pi.mode!=='normal'?'<p class="mt"><span class="chip">'+esc(P.t)+'</span></p>':'')+
      (pi.mode==='easy'?'<p class="muted mt" style="font-size:13px">'+esc(pi.why)+'</p><button class="btn ghost sm mt" data-a="easyOff" data-k="'+pi.wkStart+'">Normal haftaya devam et</button>':'')+
      '<p class="muted mt" style="font-size:12.5px">'+(w.rest?'Kas dinlenirken gelişir. Bol su iç, erken uyu.':w.cardio?'Konuşabileceğin tempoda git. Antrenmandan önce hafif bir ara öğün ye (muz veya yoğurt).':esc(P.load)+' Antrenmandan 1-2 saat önce hafif bir ara öğün ye (muz veya yoğurt).')+'</p></section>';
    if(pi.month>=2&&pi.wk===1)out+=deloadCard(pi);
  }
  {const goal=pi?pi.P.steps:8000,st=d.steps||0;
   out+='<section class="card"><h2><span>'+ic('bolt',18)+'Günlük adım</span><span class="chip">hedef '+goal+'</span></h2><label class="f">Bugünkü adımın (iPhone Sağlık uygulamasından bak)<input class="in" inputmode="numeric" value="'+esc(st||'')+'" data-i="steps" data-goal="'+goal+'" placeholder="0"></label><div class="prog mt"><i id="stepBar" style="width:'+Math.round(clamp(st/goal,0,1)*100)+'%"></i></div><div class="row wrap mt"><button class="btn ghost sm" data-a="stepsPaste">Panodan al</button></div>'+
   '<details class="how"><summary>'+ic('note',12)+'Adımlar neden elle giriliyor?</summary><p class="muted" style="margin-top:8px;font-size:13px">Web sayfaları iPhone Sağlık verisini okuyamaz. Adımını Sağlık uygulamasında (Özet > Adımlar) görüp buraya yaz. İstersen Kısayollar ile kolaylaştırabilirsin:</p><ol class="clean" style="list-style:decimal;margin-top:6px;font-size:13px"><li>Kısayollar uygulamasında yeni kısayol oluştur.</li><li>“Sağlık Örneklerini Bul” eylemini ekle: Tür Adımlar, başlangıç tarihi bugün, Gün’e göre grupla.</li><li>Sonuna “Panoya Kopyala” ekle.</li><li>Kısayolu çalıştır, sonra burada “Panodan al”a dokun.</li></ol><p class="muted" style="margin-top:6px;font-size:12.5px">Safari’de kullanıyorsan alternatif: kısayolun sonuna “URL’leri Aç” ekleyip adresin sonuna <b>#adim=SAYI</b> yaz. Ana ekrandaki uygulama bu yolla açılmaz, Safari açılır. Bu adımları iPhone’da test edemedim; menü adları iOS sürümüne göre farklı olabilir.</p></details></section>'}
  {const rw=roadWeek(),ph=roadPhase(rw);out+='<section class="card"><div class="row between wrap"><div><small>Hafta '+rw+' · '+ph.n+'</small><div style="font-weight:600">'+esc(ph.goal)+'</div></div><button class="btn ghost sm" data-a="goRoad">Yol haritası</button></div></section>'}
  const wd=weekDays(k);
  out+='<section class="card"><h2><span>'+ic('cal',18)+'Bu hafta</span><span class="chip">'+wd.filter(x=>done(x,'workout')).length+' antrenman</span></h2><div class="row" style="justify-content:space-between">'+wd.map(x=>{const dn=done(x,'workout'),tt=wkType(x);return '<div style="text-align:center;min-width:0"><small>'+DAYS[pkey(x).getDay()]+'</small><div class="ck" style="margin:4px auto 0;width:34px;height:34px;'+(dn?'background:linear-gradient(135deg,var(--btn1),var(--btn2));border-color:transparent;color:var(--on-btn)':(x===k?'border-color:var(--accent)':''))+'" aria-hidden="true"><span style="font:700 12px var(--font-d);color:'+(dn?'var(--on-btn)':'var(--ink2)')+'">'+(dn?'✓':({A:'A',B:'B',C:'K',R:'D'})[tt])+'</span></div></div>'}).join('')+'</div></section>';
  if(w.rest){
    out+='<section class="card"><h2><span>'+ic('moon',18)+'Dinlenme günü</span></h2><p class="muted">Kaslar dinlenirken büyür. İstersen 20 dakika yürüyüş yap, ama zorunlu değil. Bol su iç, erken uyu.</p><div class="row wrap mt"><button class="btn ghost sm" data-a="routine" data-v="cool">'+ic('timer',14)+'5 dk esneme sayacı</button>'+vidLink('cool','Esneme videosu')+'</div><div class="row mt"><button class="btn block" data-a="wkFinish">'+ic('check',18)+'Bugünü dinlenme olarak işaretle</button></div></section>';
  }else if(w.cardio){
    const c=d.cardio||{min:0},pc=cardioFor(k),kind=c.kind||(pc?pc.kind:'Bisiklet');
    out+='<section class="card"><h2><span>'+ic('bolt',18)+'Kardiyo</span><span class="num">'+(c.min||0)+' dk</span></h2><div class="seg">'+['Bisiklet','Yürüyüş','Karışık'].map(x=>'<button class="'+(kind===x?'on':'')+'" data-a="cardioKind" data-k="'+x+'">'+x+'</button>').join('')+'</div><div class="row"><button class="btn ghost" data-a="cardio" data-d="-5" aria-label="5 dakika azalt">'+ic('minus',16)+'5 dk</button><div class="grow" style="text-align:center"><span class="num" style="font-size:34px;font-weight:700">'+(c.min||0)+'</span><small> dk</small></div><button class="btn" data-a="cardio" data-d="5" aria-label="5 dakika ekle">'+ic('plus',16)+'5 dk</button></div>'+cardioGuide(pc)+'<div class="row mt"><button class="btn block" data-a="wkFinish">'+ic('check',18)+'Kardiyoyu bitir</button></div></section>';
  }else{
    out+='<section class="card"><h2><span>'+ic('spark',18)+'Isınma (5 dk)</span>'+(d.warm?'<span class="chip">Tamam</span>':'')+'</h2><p class="muted">Bisikletle 3 dk hafif pedal, sonra omuz ve kalça çevirme, 10 hava squat’ı. Ağrı olursa o hareketi bırak. Halter ve bench’te ağırlığı kademeli artır, mümkünse yanında biri olsun.</p><div class="row wrap mt"><button class="btn sm" data-a="routine" data-v="warm">'+ic('timer',14)+'Isınmayı başlat</button>'+vidLink('warm','Isınma videosu')+'</div></section>';
    const prs=prsOf(k);
    out+=w.ex.map(e0=>{const e=exFor(e0,k);
      const arr=(d.sets&&d.sets[e.id])||[];const nrows=Math.max(e.sets,arr.length);
      const ls=lastSets(e.id,k),sg=suggest(e,k),pr=prs[e.id],fm=(d.form&&d.form[e.id])||'';
      let rows='';
      for(let i=0;i<nrows;i++){const s=arr[i]||{};rows+='<div class="row" style="margin-top:8px"><span class="num" style="width:22px;color:var(--ink2)">'+(i+1)+'</span><input class="in" style="flex:1" inputmode="decimal" placeholder="'+(e.unit==='sn'?'—':'kg')+'" value="'+esc(s.kg||'')+'" data-i="set" data-ex="'+e.id+'" data-n="'+i+'" data-f="kg" aria-label="'+(i+1)+'. set kilo"'+(e.unit==='sn'?' disabled':'')+'><input class="in" style="flex:1" inputmode="numeric" placeholder="'+(e.unit==='sn'?'sn':'tekrar')+'" value="'+esc(s.reps||'')+'" data-i="set" data-ex="'+e.id+'" data-n="'+i+'" data-f="reps" aria-label="'+(i+1)+'. set '+(e.unit==='sn'?'saniye':'tekrar')+'"><button class="ck" data-a="setDone" data-ex="'+e.id+'" data-n="'+i+'" aria-pressed="'+!!s.done+'" aria-label="'+(i+1)+'. seti bitir">'+ic('check',18)+'</button></div>'}
      const prTxt=pr?(e.unit==='sn'?pr.maxR+' sn':e.id==='push'?pr.maxR+' tekrar':f1(pr.kg)+' kg × '+pr.r):'';
      return '<section class="card"><h2><span>'+ic('dumb',18)+esc(e.n)+'</span><span class="chip">'+esc(e.sets+' x '+e.reps)+'</span></h2><p class="muted" style="font-size:12.5px">'+esc(e.tip)+'</p>'+
        (ls?'<p class="muted" style="font-size:12.5px;margin-top:4px">Geçen sefer: '+esc(ls.map(s=>(e.unit==='sn'?'':(s.kg||0)+' kg x ')+s.reps).join(', '))+'</p>':'')+
        (prTxt?'<p class="muted" style="font-size:12.5px;margin-top:2px">'+ic('trophy',12)+' Rekor: '+esc(prTxt)+'</p>':'')+
        (sg?'<p style="font-size:13px;margin-top:4px;font-weight:600;color:var(--accent)">Öneri: '+esc(sg)+'</p>':'')+rows+
        '<button class="btn ghost sm mt" data-a="addSet" data-ex="'+e.id+'" data-n="'+nrows+'">'+ic('plus',14)+'Set ekle</button>'+
        '<div class="mt"><small>Bugün nasıldı?</small><div class="row wrap" style="gap:6px;margin-top:4px">'+[['ok','Form temiz'],['hard','Zorlandım'],['pain','Ağrı oldu']].map(f=>'<button class="tg'+(fm===f[0]?' on':'')+'" data-a="form" data-ex="'+e.id+'" data-v="'+f[0]+'" aria-pressed="'+(fm===f[0])+'">'+f[1]+'</button>').join('')+'</div></div>'+how(e)+'</section>';
    }).join('');
    out+='<section class="card"><h2><span>'+ic('wind',18)+'Antrenman sonrası</span>'+(d.cool?'<span class="chip">Tamam</span>':'')+'</h2><p class="muted">5 dk esneme yap, su iç ve 1-2 saat içinde protein al: yumurta, yoğurt, ayran veya tavuk.</p><div class="row wrap mt"><button class="btn sm" data-a="routine" data-v="cool">'+ic('timer',14)+'Esnemeyi başlat</button>'+vidLink('cool','Esneme videosu')+'</div></section>';
    out+='<section class="card"><div class="row between wrap"><div><b>Toplam hacim</b><p class="muted"><span class="num">'+volumeOf(d)+'</span> kg (biten setler)</p></div><button class="btn" data-a="wkFinish">'+ic('check',18)+'Antrenmanı bitir</button></div></section>';
  }
  const hist=Object.keys(S.days).filter(x=>x<k&&done(x,'workout')).sort().reverse().slice(0,6);
  out+='<section class="card"><h2><span>'+ic('clock',18)+'Geçmiş</span><button class="btn ghost sm" data-a="wsub" data-v="stats">Rekorlar</button></h2>'+(hist.length?hist.map(x=>{const dx=rd(x),t=WKI[wkType(x)];return '<div class="kv"><span>'+fdate(x)+' · '+esc(t.n)+'</span><b class="num">'+(t.cardio?((dx.cardio&&dx.cardio.min)||0)+' dk':t.rest?'dinlenme':volumeOf(dx)+' kg')+'</b></div>'}).join(''):'<div class="empty"><b>Henüz antrenman yok</b>İlk antrenmanını bitirince burada görünür.</div>')+'</section>';
  return out;
};
function deloadCard(pi){
  const on=!!S.deload[pi.month];
  return '<section class="card"><h2><span>'+ic('moon',18)+'Hafif hafta (deload)</span>'+(on?'<span class="chip">açık</span>':'')+'</h2><p class="muted" style="font-size:13px">4 haftayı bitirdin. Yeni aya başlamadan 1 hafta hafif çalışmak eklemlere ve kaslara dinlenme verir: 2 set, ağırlığın yaklaşık %70’i, kısa kardiyo. İsteğe bağlı.</p><button class="btn '+(on?'ghost':'')+' sm mt" data-a="deload" data-m="'+pi.month+'">'+(on?'Normal haftaya dön':'Bu haftayı hafif yap')+'</button></section>';
}
function workStats(){
  const pr=prsOf(),k=today();
  const ids=['squat','bench','row','rdl','ohp','curl','push','plank'];
  const rows=ids.filter(id=>pr[id]).map(id=>{const o=pr[id];const v=id==='plank'?o.maxR+' sn':id==='push'?o.maxR+' tekrar':f1(o.kg)+' kg × '+o.r;return '<div class="kv"><span>'+SHORT[id]+'</span><span><b class="num">'+esc(v)+'</b> <small>'+fdate(o.d)+'</small></span></div>'});
  let out='<section class="card"><h2><span>'+ic('trophy',18)+'Kişisel rekorlar</span></h2>'+(rows.length?rows.join(''):'<div class="empty"><b>Henüz rekor yok</b>Seti bitirip işaretledikçe en iyi kilon burada görünür.</div>')+'<p class="muted mt" style="font-size:12.5px">Rekor için formu bozma. Ağırlığı ego için yükseltme, gelişim çağındasın.</p></section>';
  const ws=weekStart(k),items=[];
  for(let i=7;i>=0;i--){const s=addD(ws,-7*i);let v=0,n=0;for(let j=0;j<7;j++){const x=addD(s,j),dx=rd(x);v+=volumeOf(dx);if(done(x,'workout'))n++}items.push({l:fdate(s).split(' ')[0]+' '+MON[pkey(s).getMonth()].slice(0,3),v:Math.round(v/100)/10,n})}
  out+='<section class="card"><h2><span>'+ic('chart',18)+'Haftalık hacim</span><span class="chip">ton</span></h2>'+barChart(items.map(x=>({l:x.l.split(' ')[0],v:x.v})),{})+'<p class="muted" style="font-size:12.5px">Hacim: kilo × tekrar (biten setler), ton cinsinden. Etiket: haftanın ilk günü. Bu hafta '+items[7].n+' antrenman günü.</p></section>';
  return out;
}

const workSeg=()=>'<div class="seg">'+[['today','Bugün'],['plan','Plan'],['stats','Rekorlar']].map(x=>'<button class="'+((ui.wsub||'today')===x[0]?'on':'')+'" data-a="wsub" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
function cardioGuide(pc){
  if(!pc)return '<p class="muted mt" style="font-size:12.5px">Hedef 30 dakika. Konuşabileceğin tempoda git, nefes nefese kalma.</p><div class="row wrap mt">'+vidLink('bike','Bisiklet videosu')+vidLink('walk','Yürüyüş videosu')+'</div>';
  const iv=pc.interval?(pc.iv||IV6):null;
  return '<div class="mt"><b>Bugünün hedefi: '+pc.min+' dk '+esc(pc.kind.toLowerCase())+(pc.interval?' (aralıklı)':'')+'</b><p class="muted" style="font-size:13px;margin-top:4px">'+esc(pc.how)+'</p>'+
  (iv?'<ol class="clean mt" style="list-style:decimal">'+INTERVAL_HOW.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol><p class="muted mt" style="font-size:13px">Bugün: 1 dk hızlı + '+(iv.easy>=120?iv.easy/60+' dk':iv.easy+' sn')+' rahat, '+iv.n+' kez. Isınma ve soğuma dahil toplam '+Math.round(ivTotal(iv)/60)+' dk.</p><button class="btn block mt" data-a="ivStart">'+ic('timer',18)+'Aralıklı sayacı başlat</button><p class="muted" style="font-size:12px;margin-top:6px">Sayaç geçişleri sesle bildirir (iPhone’da titreşim yok). Ekran kilitlenirse ses çalmayabilir ama süre doğru kalır; ekranı açınca kaldığın bölümü gösterir.</p>':'')+
  '<div class="row wrap mt">'+(pc.interval?vidLink('hiit','Aralıklı bisiklet videosu'):pc.kind==='Bisiklet'?vidLink('bike','Bisiklet videosu'):vidLink('walk','Yürüyüş videosu'))+'</div><p class="muted mt" style="font-size:12.5px">Tempo testi: konuşabiliyor ama şarkı söyleyemiyorsan doğru tempodasın. Dizin ağrırsa dur. İlk ay zıplama ve koşu yok.</p></div>';
}
function planView(){
  const k=today(),ps=planStartKey(),pi=planInfo(k);
  if(!pi)return '<section class="card"><div class="empty"><b>Plan henüz başlamadı</b>Başlangıç: '+fdate(ps)+'</div><button class="btn ghost block mt" data-a="planRestart">'+ic('reset',18)+'Planı bugünden başlat</button></section>';
  const month=pi.month,first=(month-1)*4;
  let doneN2=0,planned=0;for(let w=0;w<4;w++)for(let i=0;i<6;i++){const x=addD(ps,(first+w)*7+i);if(x<=k){planned++;if(done(x,'workout'))doneN2++}}
  let out='<section class="card hero" style="grid-template-columns:1fr"><div><small>'+(month===1?'1. ay: yağ yakma ve kas planı':month+'. ay: biraz daha yüksek hacim')+'</small><div class="lvl-n">Ay '+month+' · Gün '+(pi.n%28+1)+' / 28</div><div class="xpbar"><i style="width:'+Math.round(clamp((pi.n%28+1)/28,0,1)*100)+'%"></i></div><small>Başlangıç: '+fdate(ps)+' · Bu ay '+doneN2+' / '+planned+' antrenman günü</small></div></section>';
  out+='<section class="card"><h2><span>'+ic('target',18)+'Planın mantığı</span></h2><ul class="clean"><li>Haftada 3 ağırlık günü: tüm vücudu çalıştıran A ve B antrenmanları dönüşümlü.</li><li>Haftada 3 kardiyo günü: bisiklet veya tempolu yürüyüş, süre her hafta artar.</li><li>Haftada 1 dinlenme günü. Kas dinlenirken gelişir.</li><li>Antrenman saati 17:00. Isınma 16:55’te başlar.</li><li>28 gün bitince 2. ay başlar: biraz daha fazla set, yine 3 ağırlık + 3 kardiyo.</li><li>Bir hafta 2’den az antrenman yaparsan sonraki hafta kolay tempoya döner. 2. aydan itibaren her yeni ayın ilk haftasını istersen hafif hafta yapabilirsin.</li><li>Kaçırdığın bir günü “Taşı” ile sonraki güne alabilirsin. Plan bütün olarak kaymaz.</li></ul></section>';
  if(month>=2){const pm=month-1;let c=0;for(let w=0;w<4;w++)for(let i=0;i<6;i++)if(done(addD(ps,((pm-1)*4+w)*7+i),'workout'))c++;out+='<section class="card"><b>'+pm+'. ay özeti</b><p class="muted">24 antrenman gününden '+c+' tanesini yaptın. '+(c>=16?'Çok iyi bir süreklilik.':c>=8?'Fena değil, bu ay biraz daha düzenli dene.':'Zor bir ay olmuş, sorun değil. Kolay haftalarla yeniden alış.')+'</p></section>'}
  for(let w=1;w<=4;w++){
    const wn=first+w-1,ws=addD(ps,wn*7),wi=planInfo(ws),P=wi.P;
    let rows='';
    for(let i=0;i<7;i++){
      const dk=addD(ps,wn*7+i),s=planInfo(dk),dx=rd(dk),isT=dk===k,real=dx.wkType||s.type;
      let t,dt;
      if(real==='R'){t='Dinlenme';dt='Esneme ve istersen 20 dk yürüyüş.'}
      else if(real==='C'){const c=cardioFor(dk)||P.cardio[0];t='Kardiyo: '+c.min+' dk '+c.kind.toLowerCase()+(c.interval?' (aralıklı)':'');dt=c.how}
      else{t=WKI[real].n;dt=s.P.sets+' set x '+s.P.reps+' tekrar: '+WKI[real].ex.map(e=>SHORT[e.id]).join(', ')}
      if(dx.movedFrom)dt=fdate(dx.movedFrom)+' gününden taşındı. '+dt;
      let st='';
      if(isT)st='<span class="chip">Bugün</span>';
      else if(done(dk,'workout'))st='<span class="chip st-ok">'+ic('check',12)+'Yapıldı</span>';
      else if(dk<k){
        if(dx.movedTo)st='<span class="chip">Taşındı · '+fdate(dx.movedTo)+'</span>';
        else if(s.type==='R'&&!dx.wkType)st='';
        else{st='<span class="chip st-miss">Atlandı</span>';if(dayDiff(dk,k)<=7){const to=addD(dk,1)<k?k:addD(dk,1);st+='<button class="btn ghost sm" style="margin-top:6px" data-a="moveDay" data-k="'+dk+'">Taşı · '+(to===k?'bugün':fdate(to))+'</button>'}}
      }
      rows+='<div class="li" style="align-items:flex-start"><div style="width:68px;flex:none"><small>'+DAYS[pkey(dk).getDay()]+'</small><br><b class="num" style="font-size:12px">'+fdate(dk)+'</b></div><div class="grow"><b>'+esc(t)+'</b><br><small>'+esc(dt)+'</small></div><div style="display:grid;justify-items:end;flex:none;max-width:120px">'+st+'</div></div>';
    }
    out+='<section class="card"><h2><span>Hafta '+w+' · '+esc(P.t)+'</span>'+(wn===pi.wn?'<span class="chip">şimdi</span>':'')+'</h2><p class="muted" style="font-size:13px">'+P.sets+' set, dinlenme '+P.rest+' sn, günlük '+P.steps+' adım. '+esc(P.load)+'</p>'+(wi.mode==='easy'?'<p class="muted" style="font-size:12.5px;margin-top:4px">'+esc(wi.why)+'</p>':'')+(w===1&&month>=2?'<button class="btn ghost sm mt" data-a="deload" data-m="'+month+'">'+(S.deload[month]?'Hafif haftayı kapat':'Bu haftayı hafif (deload) yap')+'</button>':'')+'<div class="mt">'+rows+'</div></section>';
  }
  out+='<section class="card"><h2><span>'+ic('bolt',18)+'Kardiyo rehberi</span></h2><ul class="clean"><li>Tempo testi: konuşabiliyor ama şarkı söyleyemiyorsan doğru tempodasın.</li><li>Bisiklette eyeri öyle ayarla ki pedal en aşağıdayken dizin hafif bükülü kalsın.</li><li>Yürüyüşte adımlar kısa ve hızlı olsun, omuzlar gevşek.</li><li>İlk ay zıplama ve koşu yok, dizlerin yük altında kalmasın.</li><li>Adımlarını iPhone Sağlık uygulamasında gör, Spor > Bugün’e yaz.</li></ul><div class="row wrap mt">'+vidLink('bike','Bisiklet')+vidLink('walk','Tempolu yürüyüş')+vidLink('hiit','Aralıklı bisiklet')+'</div></section>';
  out+='<section class="card"><h2><span>'+ic('heart',18)+'Gerçekçi beklenti ve güvenlik</span></h2><ul class="clean"><li>Bir ayda yaklaşık 2-4 kg yağ kaybı gerçekçidir. Kasta asıl kazanım ilk aylarda güç artışı olur.</li><li>Sonuçların büyük kısmı yemekten, uykudan ve süreklilikten gelir.</li><li>Ağırlığı ego için yükseltme. Gelişim çağındasın, form her şeyden önemli.</li><li>Ağrı, baş dönmesi veya göğüs ağrısı olursa dur ve doktora git. Halterde yanında biri olsun.</li><li>Tiroid kontrolünü yaptır. Bu uygulama tanı koymaz, doktor önerisinin yerini tutmaz.</li></ul></section>';
  out+='<section class="card"><button class="btn ghost block" data-a="planRestart">'+ic('reset',18)+'Planı bugünden yeniden başlat</button></section>';
  return out;
}

/* ---------- adım adım sayaçlı rutinler: ısınma, esneme, aralıklı kardiyo ----------
   Süre Date.now() farkıyla hesaplanır; ekran kilitlenip sayaç yavaşlasa da açılınca doğru bölüm gösterilir. */
const ROUTINES={
 warm:{t:'Isınma',done:'warm',segs:[
  {n:'Hafif pedal',x:'Bisiklette çok hafif tempo. Konuşabilecek kadar rahat.',s:180},
  {n:'Kol ve omuz çevirme',x:'Kolları öne ve geriye büyük daireler çizerek çevir.',s:30},
  {n:'Kalça çevirme',x:'Eller belde, kalçanı iki yöne yavaşça çevir.',s:30},
  {n:'Hava squat',x:'Ağırlıksız 10 squat. Yavaş in, topuktan kalk.',s:30},
  {n:'Kürek kemiği sıkma',x:'Kollar yanda, kürek kemiklerini sık ve bırak. Omuzlar gevşek.',s:30}]},
 cool:{t:'Esneme',done:'cool',segs:[
  {n:'Göğüs esnetme',x:'Kolunu kapı kenarına daya, gövdeni yavaşça öne çevir. Acıtma.',s:40},
  {n:'Arka bacak (sağ)',x:'Sağ topuk önde, dizler hafif bükük, kalçadan öne eğil.',s:30},
  {n:'Arka bacak (sol)',x:'Aynısını sol bacakla yap.',s:30},
  {n:'Ön bacak (sağ)',x:'Duvara tutun, sağ ayağını kalçana doğru çek.',s:30},
  {n:'Ön bacak (sol)',x:'Aynısını sol bacakla yap.',s:30},
  {n:'Kalça önü',x:'Bir dizin yerde, öbür ayağın önde. Kalçanı hafifçe öne it. Yarı sürede taraf değiştir.',s:40},
  {n:'Omuz ve sırt',x:'Kolunu göğsünün önünden karşıya çek. Yarı sürede taraf değiştir.',s:30},
  {n:'Çocuk pozu',x:'Dizler yerde, kalçanı topuklarına otur, kolları öne uzat. Yavaş nefes.',s:40},
  {n:'Nefes',x:'Sırtüstü uzan. 4 saniye al, 6 saniye ver.',s:30}]}
};
function ivRoutine(iv){
  const segs=[{n:'Isınma',x:'Hafif tempoda pedalla.',s:300,kind:'easy'}];
  for(let i=1;i<=iv.n;i++){segs.push({n:'Hızlı bölüm '+i+' / '+iv.n,x:'Zor tempo: 10 üzerinden 7 efor. Formunu bozma.',s:60,kind:'fast'});segs.push({n:'Rahat bölüm',x:'Çok hafif pedalla, nefesini topla.',s:iv.easy,kind:'easy'})}
  segs.push({n:'Soğuma',x:'Yavaşla, nefesini normale getir.',s:300,kind:'easy'});
  return{t:'Aralıklı bisiklet',done:'iv',segs};
}
let RT=null;
const rtTotal=def=>def.segs.reduce((a,s)=>a+s.s,0);
const rtNow=()=>RT.paused||Date.now();
const rtElapsed=()=>RT?(rtNow()-RT.t0-RT.pausedMs)/1000:0;
function rtPos(){const e=rtElapsed(),segs=RT.def.segs;let acc=0;for(let i=0;i<segs.length;i++){if(e<acc+segs[i].s)return{i,left:acc+segs[i].s-e,start:acc,e};acc+=segs[i].s}return{i:segs.length,left:0,start:acc,e}}
function openRoutine(def){
  closeOver(true);
  RT={def,t0:Date.now(),paused:null,pausedMs:0,last:-1,beep:''};
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{ui.wl=w}).catch(()=>{})}catch(e){}
  openOver('');drawRoutine();sfx('on');
  const iv=setInterval(rtTick,250);
  overCleanup=()=>{clearInterval(iv);RT=null;releaseWl()};
}
function drawRoutine(){
  if(!RT)return;
  const p=rtPos(),segs=RT.def.segs,s=segs[Math.min(p.i,segs.length-1)],nxt=segs[p.i+1],tot=rtTotal(RT.def);
  RT.last=p.i;
  setOver('<small class="ink2">'+esc(RT.def.t)+' · '+(Math.min(p.i,segs.length-1)+1)+' / '+segs.length+'</small>'+(s.kind?'<span class="rt-kind '+s.kind+'">'+(s.kind==='fast'?'HIZLI':'RAHAT')+'</span>':'')+'<h1 class="h1">'+esc(s.n)+'</h1><p class="ink2">'+esc(s.x)+'</p><div class="num" id="rtLeft" style="font-size:64px;font-weight:700;line-height:1">'+mmss(p.left)+'</div><div class="prog" style="width:100%;background:rgba(255,255,255,.15)"><i id="rtBar" style="width:'+Math.round(clamp(p.e/tot,0,1)*100)+'%"></i></div><small class="ink2" id="rtTot">Toplam kalan '+mmss(tot-p.e)+'</small>'+(nxt?'<p class="ink2" style="font-size:13px">Sıradaki: '+esc(nxt.n)+'</p>':'')+'<div class="row" style="width:100%"><button class="btn ghost grow" data-a="rtPrev">Geri</button><button class="btn grow" data-a="rtPause">'+(RT.paused?ic('play',16)+'Devam':ic('pause',16)+'Duraklat')+'</button><button class="btn ghost grow" data-a="rtSkip">Atla</button></div><button class="btn ghost block" data-a="rtStop">Bitir</button>');
}
function rtTick(){
  if(!RT||RT.paused)return;
  const p=rtPos();
  if(p.i>=RT.def.segs.length){rtFinish(true);return}
  if(p.i!==RT.last){sfx(RT.def.segs[p.i].kind==='fast'?'fast':'next');drawRoutine();return}
  const sec=Math.ceil(p.left),key=p.i+':'+sec;
  if(sec<=3&&sec>=1&&RT.beep!==key){RT.beep=key;sfx('tick')}
  const tot=rtTotal(RT.def),a=$('#rtLeft'),b=$('#rtBar'),c=$('#rtTot');
  if(a)a.textContent=mmss(p.left);if(b)b.style.width=Math.round(clamp(p.e/tot,0,1)*100)+'%';if(c)c.textContent='Toplam kalan '+mmss(tot-p.e);
}
function rtFinish(full){
  if(!RT)return;
  const def=RT.def,e=Math.min(rtElapsed(),rtTotal(def)),d=dd(today());
  if(def.done==='iv'){const m=Math.round(e/60);if(m>0){d.cardio=d.cardio||{min:0};d.cardio.kind=d.cardio.kind||'Bisiklet';d.cardio.min=clamp((d.cardio.min||0)+m,0,600);toast(m+' dk kardiyo kaydedildi')}}
  else if(full||e>=rtTotal(def)/2){d[def.done]=true;toast(def.t+' tamam')}
  if(full){sfx('done');burst()}
  touch();closeOver();render();
}

/* ========== YEMEK ========== */
const shopList=()=>{if(!S.shop)S.shop=SHOP0.map((n,i)=>({id:'s'+i,n,d:false,p:''}));return S.shop};
const cheatUsed=k=>weekDays(k).filter(x=>rd(x).cheat).length;
VIEWS.food=()=>{
  const k=today(),m=menu(k),d=rd(k),used=cheatUsed(k);
  let out='<h1 class="h1">Yemek</h1><p class="sub">Ucuz, doyurucu, proteinli. Aç kalmak yok.</p>';
  out+='<div class="seg"><button class="'+(!ui.menuAll?'on':'')+'" data-a="menuMode" data-v="0">Bugün</button><button class="'+(ui.menuAll?'on':'')+'" data-a="menuMode" data-v="1">Haftalık menü</button></div>';
  const meal=(l,t,ic2)=>'<div class="li"><div class="ti" style="width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--tint);color:var(--accent)">'+ic(ic2,18)+'</div><div class="grow"><small>'+l+'</small><div style="font-weight:600;line-height:1.35">'+esc(t)+'</div></div></div>';
  if(!ui.menuAll){
    out+='<section class="card"><h2><span>'+ic('fork',18)+'Bugünün menüsü</span><span class="chip">'+fdow(k)+'</span></h2>'+meal('Kahvaltı',m.b,'sun')+meal('Öğle',m.l,'fork')+meal('Akşam',m.d,'moon')+meal('Ara öğün',m.s,'heart')+'</section>';
  }else{
    out+=[1,2,3,4,5,6,0].map(i=>{const x=MENU[i];return '<section class="card"><h2><span>'+DAYN[i]+'</span></h2>'+meal('Kahvaltı',x.b,'sun')+meal('Öğle',x.l,'fork')+meal('Akşam',x.d,'moon')+meal('Ara öğün',x.s,'heart')+'</section>'}).join('');
  }
  {const ms=d.meals||{},mk=[['bfast','Kahvaltı'],['lunch','Öğle'],['dinner','Akşam']];out+='<section class="card"><h2><span>'+ic('heart',18)+'Öğün kalitesi</span><span class="chip">'+mealScore(k)+' / 6</span></h2><p class="muted" style="font-size:12.5px">Kalori saymak yok. Her öğünde protein ve sebze var mıydı?</p><div class="mt">'+mk.map(m=>'<div class="li"><b style="width:66px">'+m[1]+'</b><button class="tg'+(ms[m[0]]&&ms[m[0]].p?' on':'')+'" data-a="meal" data-m="'+m[0]+'" data-t="p">Protein</button><button class="tg'+(ms[m[0]]&&ms[m[0]].v?' on':'')+'" data-a="meal" data-m="'+m[0]+'" data-t="v">Sebze</button></div>').join('')+'</div></section>'}
  out+='<section class="card"><h2><span>'+ic('gift',18)+'Serbest öğün</span><span class="chip">'+(used?'Bu hafta kullandın':'1 hakkın var')+'</span></h2><p class="muted">Haftada 1 serbest öğün planı sürdürülebilir yapar. Porsiyonu yine abartma, yavaş ye.</p><button class="btn '+(d.cheat?'':'ghost')+' block mt" data-a="cheat">'+(d.cheat?'Bugün serbest öğün günün (geri al)':'Bugünü serbest öğün günü yap')+'</button></section>';
  const sh=shopList(),tot=sh.reduce((a,x)=>a+(num(x.p)||0),0);
  out+='<section class="card"><h2><span>'+ic('note',18)+'Alışveriş listesi</span><span class="num" id="shopTot">'+Math.round(tot)+' ₺</span></h2><p class="muted" style="font-size:12.5px">Fiyatları kendin yaz, toplam otomatik hesaplanır.</p>'+sh.map((x,i)=>'<div class="li"><button class="ck" data-a="shopTick" data-n="'+i+'" aria-pressed="'+!!x.d+'" aria-label="'+esc(x.n)+'">'+ic('check',18)+'</button><span class="grow'+(x.d?' muted':'')+'" style="'+(x.d?'text-decoration:line-through':'')+'">'+esc(x.n)+'</span><input class="in" style="width:84px" inputmode="decimal" placeholder="₺" value="'+esc(x.p)+'" data-i="shopPrice" data-n="'+i+'" aria-label="Fiyat"><button class="x" data-a="shopDel" data-n="'+i+'" aria-label="Sil">'+ic('x',16)+'</button></div>').join('')+'<form data-f="shopAdd" class="row mt"><input class="in grow" name="n" placeholder="Ürün ekle" maxlength="40" aria-label="Yeni ürün"><button class="btn sm" type="submit">'+ic('plus',16)+'Ekle</button></form><button class="btn ghost sm mt" data-a="shopClear">İşaretlileri sil</button></section>';
  const mp=S.photos.filter(p=>p.kind==='meal').sort((a,b)=>a.d<b.d?1:-1).slice(0,12);
  out+='<section class="card"><h2><span>'+ic('camera',18)+'Öğün fotoğrafları</span><label class="btn sm ghost" style="cursor:pointer">'+ic('plus',14)+'Fotoğraf<input type="file" accept="image/*" hidden data-i="photo" data-kind="meal"></label></h2>'+(mp.length?'<div class="photos">'+mp.map(photoTile).join('')+'</div>':'<div class="empty"><b>Henüz öğün fotoğrafı yok</b>Ne yediğini çek, telefonunda kalsın.</div>')+'</section>';
  out+=ateCard(k)+pantryCard()+proteinCard();
  out+='<section class="card"><h2>Pratik kurallar</h2><ul class="clean"><li>Gazlı ve şekerli içecek yerine su veya ayran.</li><li>Her öğünde bir protein: yumurta, tavuk, mercimek, nohut, yoğurt.</li><li>Tabağın yarısı sebze/salata olsun.</li><li>Gece atıştırmasını kes, açsan yoğurt veya meyve.</li><li>Yavaş ye, doyunca bırak.</li></ul></section>';
  return out;
};
const safeImg=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u)?u:'';
const photoTile=p=>'<div class="ph"><img alt="'+esc(fdate(p.d))+' fotoğrafı" src="'+esc(safeImg(PH[p.id]))+'"><em>'+fdate(p.d)+'</em><button class="x" data-a="photoDel" data-id="'+esc(p.id)+'" aria-label="Fotoğrafı sil">'+ic('x',14)+'</button></div>';

/* ---------- yemek: kural tabanlı öneriler (internet gerektirmez) ---------- */
const W_PROT=['yumurta','omlet','menemen','tavuk','mercimek','nohut','fasulye','barbunya','yoğurt','yogurt','ayran','peynir','lor','ton','balık','balik','süt','sut','kefir','köfte','kofte','et ','kıyma','kiyma','hindi','cacık','cacik','leblebi'];
const W_VEG=['salata','domates','salatalık','salatalik','sebze','ıspanak','ispanak','havuç','havuc','biber','marul','brokoli','kabak','fasulye','pırasa','pirasa','lahana','maydanoz','roka','bezelye','patlıcan','patlican'];
const W_SUGAR=['kola','gazlı','gazli','cips','çikolata','cikolata','tatlı','tatli','şeker','seker','meyve suyu','enerji içeceği','enerji icecegi','bisküvi','biskuvi','gofret','dondurma','pasta','kek'];
const W_FAST=['hamburger','pizza','döner','doner','kızartma','kizartma','patates kızartması','tost','dürüm','durum','lahmacun','burger'];
const hasW=(t,ws)=>ws.some(w=>t.includes(w));
function ateTips(txt){
  const t=' '+String(txt||'').toLocaleLowerCase('tr')+' ';
  if(!txt||!txt.trim())return [];
  const out=[];
  const p=hasW(t,W_PROT),v=hasW(t,W_VEG),s=hasW(t,W_SUGAR),f=hasW(t,W_FAST.filter(w=>w!=='tost'));
  if(p)out.push('Protein var, güzel. Kasın için her öğünde devam.');else out.push('Bugün protein az görünüyor. Sıradaki öğüne 2 yumurta, bir kase yoğurt veya mercimek ekle.');
  if(v)out.push('Sebze de var, tabağın yarısı sebze olursa tok tutar.');else out.push('Sebze görünmüyor. Akşama domates-salatalık veya basit bir salata ekle, ucuz ve doyurucu.');
  if(s)out.push('Şekerli bir şey yemişsin, sorun değil. Yarın onun yerine ayran, meyve veya su dene.');
  if(f)out.push('Dışarıdan bir şey yemişsin, dert etme. Öğün atlama; sonraki öğünü hafif ve proteinli yap: çorba, yumurta, salata.');
  out.push('Aç kalma ve öğün atlama: bu planı daha zor yapar, kas kaybettirir.');
  return out;
}
function ateCard(k){
  const d=rd(k),tips=ateTips(d.ate);
  return '<section class="card"><h2><span>'+ic('pen',18)+'Bugün ne yedim?</span></h2><label class="f">Kısaca yaz (isteğe bağlı)<textarea class="ta" data-i="ate" maxlength="400" placeholder="Örn: 2 yumurta, tost, öğlen döner, ayran">'+esc(d.ate||'')+'</textarea></label><button class="btn ghost sm mt" data-a="ateCheck">Öneri al</button>'+(tips.length?'<ul class="clean mt">'+tips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="muted mt" style="font-size:12.5px">Yazdığın kelimelere bakıp basit öneri veririm. Kalori saymıyorum.</p>')+'</section>';
}
const PANTRY=['yumurta','ekmek','peynir','domates','salatalık','biber','soğan','patates','yoğurt','süt','mercimek','bulgur','pirinç','makarna','nohut','tavuk','ton balığı','yulaf','muz','havuç'];
const RECIPES=[
 {n:'Menemen',need:['yumurta','domates','biber'],opt:['soğan','ekmek'],how:'Biber ve domatesi az yağda pişir, yumurtaları kır, karıştır.'},
 {n:'Peynirli omlet',need:['yumurta','peynir'],opt:['domates','ekmek'],how:'2-3 yumurtayı çırp, peyniri ekle, kısık ateşte pişir.'},
 {n:'Haşlanmış yumurta + salata',need:['yumurta','domates','salatalık'],opt:['ekmek'],how:'Yumurtaları 9-10 dk haşla, yanına doğranmış domates-salatalık.'},
 {n:'Patatesli yumurta',need:['patates','yumurta'],opt:['soğan'],how:'Patatesi küp küp az yağda veya haşlayıp pişir, yumurtayı üstüne kır.'},
 {n:'Kaşarlı/peynirli tost',need:['ekmek','peynir'],opt:['domates'],how:'Tam buğday ekmek, az peynir, domates. Yanına ayran.'},
 {n:'Mercimek çorbası',need:['mercimek','soğan'],opt:['havuç'],how:'Soğanı kavur, mercimek ve suyu ekle, 20 dk pişir, ez.'},
 {n:'Bulgur pilavı + yoğurt',need:['bulgur','yoğurt'],opt:['domates','soğan'],how:'Bulguru az yağ ve salçayla pişir, yanına yoğurt.'},
 {n:'Cacık',need:['yoğurt','salatalık'],opt:[],how:'Yoğurdu sulandır, rendelenmiş salatalık ve tuz ekle.'},
 {n:'Yulaf lapası',need:['yulaf','süt'],opt:['muz'],how:'Yulafı sütte 3-4 dk pişir, muz dilimle.'},
 {n:'Tavuk sote',need:['tavuk','biber'],opt:['domates','soğan','pirinç','bulgur'],how:'Tavuğu küçük doğra, biber ve domatesle tavada pişir.'},
 {n:'Nohut salatası',need:['nohut','domates'],opt:['soğan','salatalık'],how:'Haşlanmış nohut, domates, soğan, limon, az zeytinyağı.'},
 {n:'Ton balıklı salata',need:['ton balığı','domates'],opt:['salatalık','ekmek'],how:'Ton balığını süz, sebzelerle karıştır.'},
 {n:'Yoğurtlu makarna + yumurta',need:['makarna','yoğurt','yumurta'],opt:[],how:'Makarnayı haşla, yoğurtla ye, yanına 2 haşlanmış yumurta (protein için).'},
 {n:'Tavuklu pilav',need:['tavuk','pirinç'],opt:['soğan'],how:'Pirinci az yağla pişir, haşlanmış tavuğu didikleyip ekle.'}
];
function pantryCard(){
  const have=S.pantry||[];
  const scored=RECIPES.map(r=>{const miss=r.need.filter(x=>!have.includes(x));return{r,miss}}).filter(x=>x.miss.length<=1).sort((a,b)=>a.miss.length-b.miss.length);
  return '<section class="card"><h2><span>'+ic('home',18)+'Evde ne var?</span></h2><p class="muted" style="font-size:12.5px">Evdekileri seç, yapabileceğin ucuz öğünleri göstereyim.</p><div class="row wrap mt" style="gap:6px">'+PANTRY.map(x=>'<button class="tg'+(have.includes(x)?' on':'')+'" data-a="pantry" data-v="'+esc(x)+'" aria-pressed="'+have.includes(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
  (have.length?(scored.length?'<div class="mt">'+scored.slice(0,6).map(x=>'<div class="li" style="align-items:flex-start"><div class="grow"><b>'+esc(x.r.n)+'</b>'+(x.miss.length?' <small style="color:var(--warn)">· eksik: '+esc(x.miss[0])+'</small>':'')+'<br><small>'+esc(x.r.how)+'</small></div></div>').join('')+'</div>':'<div class="empty mt"><b>Bu malzemelerle öneri bulamadım</b>Yumurta, yoğurt veya mercimek eklemek çok seçenek açar.</div>'):'')+'</section>';
}
const PROTEINS=[['Yumurta','1 adet yaklaşık 6 g protein'],['Kırmızı mercimek','100 g kuru yaklaşık 24 g'],['Nohut','100 g kuru yaklaşık 19 g'],['Kuru fasulye','100 g kuru yaklaşık 21 g'],['Tavuk but','100 g pişmiş yaklaşık 25 g'],['Yoğurt','200 g yaklaşık 7 g'],['Süt','1 su bardağı yaklaşık 6 g'],['Lor peyniri','ucuz, yağı az, proteini yüksek'],['Leblebi','bir avuç atıştırmalık protein']];
const proteinCard=()=>'<section class="card"><h2><span>'+ic('dumb',18)+'Ucuz protein listesi</span></h2>'+PROTEINS.map(p=>'<div class="kv"><span>'+esc(p[0])+'</span><small style="text-align:right">'+esc(p[1])+'</small></div>').join('')+'<p class="muted mt" style="font-size:12.5px">Değerler yaklaşıktır, paketteki etikete bak. Hedef: her öğünde bir avuç kadar protein.</p></section>';

/* ========== GELİŞİM ========== */
const METRICS={weight:['Kilo','kg'],waist:['Bel','cm'],chest:['Göğüs','cm'],arm:['Kol','cm'],neck:['Boyun','cm']};
const series=m=>{const a=S.measures.filter(x=>x[m]!=null).sort((x,y)=>x.d<y.d?-1:1).map(x=>({x:x.d,y:x[m]}));if(m==='weight'){const s0=S.created;if(!a.length||a[0].x>s0)a.unshift({x:s0,y:S.profile.startWeight})}return a};
function projection(){
  const a=series('weight').filter(p=>pkey(p.x)>=pkey(addD(today(),-35)));
  const now=weightNow(),goal=S.profile.goalWeight;
  if(goal==null)return '';
  if(now<=goal)return 'Hedefine ulaştın. Şimdi kası ve formu koru.';
  if(a.length<3)return 'Tahmini tarih için en az 3 ölçüm gerekir (haftada 1 ölç).';
  const t0=pkey(a[0].x).getTime();const xs=a.map(p=>(pkey(p.x).getTime()-t0)/86400000),ys=a.map(p=>p.y);
  const mx=avg(xs),my=avg(ys);let nu=0,de=0;for(let i=0;i<xs.length;i++){nu+=(xs[i]-mx)*(ys[i]-my);de+=(xs[i]-mx)*(xs[i]-mx)}
  const sl=de?nu/de:0,wk=sl*7;
  if(xs[xs.length-1]<5)return 'Daha fazla gün geçince tahmin yapabilirim.';
  if(wk>=-0.05)return 'Son haftalarda kilo düşmüyor. Yemek ve adım planına sadık kal, sabırlı ol.';
  const weeks=(now-goal)/-wk;
  let t='Bu tempoyla (haftada '+f1(-wk)+' kg) hedefe yaklaşık '+Math.ceil(weeks)+' hafta var.';
  if(-wk>1)t+=' Bu hız biraz fazla. Yeterince yemek yediğinden emin ol, gelişim çağındasın.';
  return t;
}
function weekStats(k){
  const ds=weekDays(k).filter(x=>x<=today());
  const sl=ds.map(x=>rd(x).sleep).filter(s=>s&&s.bed&&s.wake).map(s=>hrs(s.bed,s.wake));
  const sc=ds.map(x=>{const s=rd(x).screen;return s?(s.tik||0)+(s.game||0):null}).filter(v=>v!=null);
  const md=ds.map(x=>rd(x).mood&&rd(x).mood.v).filter(Boolean);
  const n=Math.max(ds.length,1);
  const stp=ds.map(x=>rd(x).steps).filter(v=>v>0);
  return{steps:stp.length?avg(stp):null,hyg:ds.filter(hygOK).length,days:ds.length,pct:avg(ds.map(pct)),work:ds.filter(x=>done(x,'workout')).length,water:ds.filter(x=>(rd(x).water||0)>=S.settings.waterGoal).length,sleep:sl.length?avg(sl):null,screen:sc.length?avg(sc):null,focus:ds.reduce((a,x)=>a+(rd(x).focusMin||0),0),meal:(()=>{const v=ds.map(mealScore).filter(x=>x>0);return v.length?avg(v):null})(),mood:md.length?avg(md):null,skill:ds.reduce((a,x)=>a+(rd(x).skill||0),0),read:ds.reduce((a,x)=>a+(rd(x).read||0),0),n};
}
function weekVerdict(w){
  if(w.days<2)return 'Hafta yeni başladı. İlk günleri sağlam geçir.';
  const p=Math.round(w.pct*100);
  let t=p>=80?'Muhteşem bir hafta. Disiplinin çok iyi.':p>=60?'İyi gidiyorsun, seri korunuyor.':p>=35?'Fena değil ama daha iyisi var. Önce sabah ve gece rutinini oturt.':'Bu hafta zorlandın, sorun değil. Küçük başla: sadece su, diş ve uyku saati.';
  if(w.work<2&&w.days>=4)t+=' Antrenman sayını artırmaya çalış.';
  if(w.sleep!=null&&w.sleep<7)t+=' Uykun hedefin altında, yatış saatini erkene al.';
  return t;
}
VIEWS.grow=()=>{
  const tabs=[['measure','Ölçüler'],['photo','Foto'],['body','Uyku ve ruh'],['week','Hafta'],['badge','Rozetler'],['road','Yol']];
  let out='<h1 class="h1">Gelişim</h1><p class="sub">Ne kadar ilerlediğini rakamla gör.</p><div class="seg">'+tabs.map(t=>'<button class="'+(ui.gt===t[0]?'on':'')+'" data-a="gt" data-v="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
  return out+GROW[ui.gt]();
};
const GROW={};
GROW.measure=()=>{
  const now=weightNow(),st=S.profile.startWeight,goal=S.profile.goalWeight,dif=now-st;
  const pg=goal!=null&&st>goal?clamp((st-now)/(st-goal),0,1):0;
  const m=ui.metric,ser=series(m);
  let out='<section class="card"><div class="grid3"><div class="stat"><small>Başlangıç</small><b>'+f1(st)+'</b><small>kg</small></div><div class="stat"><small>Şimdi</small><b>'+f1(now)+'</b><small>kg</small></div><div class="stat"><small>Fark</small><b style="color:'+(dif<=0?'var(--good)':'var(--warn)')+'">'+(dif>0?'+':'')+f1(dif)+'</b><small>kg</small></div></div>'+(goal!=null?'<div class="row between mt"><small>İlk hedef '+f1(goal)+' kg</small><small class="num">%'+Math.round(pg*100)+'</small></div><div class="prog" style="margin-top:6px"><i style="width:'+Math.round(pg*100)+'%"></i></div>':'')+'<p class="muted mt" style="font-size:13.5px">'+esc(projection())+'</p></section>';
  {const lw=S.measures.filter(x=>x.waist!=null).sort((a,b)=>a.d<b.d?-1:1).pop(),r=lw?lw.waist/S.profile.height:null;
   out+='<section class="card"><h2><span>'+ic('target',18)+'Bel / boy oranı</span><span class="chip">hedef 0,50 altı</span></h2>'+(r!=null?'<div class="row between"><b class="num" style="font-size:30px">'+r.toFixed(2).replace('.',',')+'</b><small style="text-align:right">'+(r<.5?'Hedefin altındasın.':r<.6?'Hedefe yaklaşıyorsun.':'Hedef bu oranı düşürmek.')+'</small></div><div class="prog '+(r<.5?'':r<.6?'warn':'bad')+'" style="margin-top:8px"><i style="width:'+Math.round(clamp((.7-r)/.2,0,1)*100)+'%"></i></div><p class="muted mt" style="font-size:12.5px">Boyuna göre hedef bel ölçün yaklaşık '+f1(S.profile.height*.5)+' cm. Bu genel bir rehberdir, sağlık durumunu doktorun değerlendirir.</p>':'<p class="muted">Bel ölçünü girince oranın burada görünür. Hedef bel ölçün yaklaşık '+f1(S.profile.height*.5)+' cm.</p>')+'</section>'}
  out+='<section class="card"><div class="seg">'+Object.keys(METRICS).map(x=>'<button class="'+(m===x?'on':'')+'" data-a="metric" data-v="'+x+'">'+METRICS[x][0]+'</button>').join('')+'</div>'+lineChart(ser,{goal:m==='weight'?goal:m==='waist'?S.profile.height*.5:null})+'</section>';
  out+='<section class="card"><h2><span>'+ic('scale',18)+'Ölçü ekle</span></h2><form data-f="measure" class="gap"><label class="f">Tarih<input class="in" type="date" name="d" value="'+today()+'" max="'+today()+'"></label><div class="grid2"><label class="f">Kilo (kg)<input class="in" name="weight" inputmode="decimal" placeholder="'+f1(now)+'"></label><label class="f">Bel (cm)<input class="in" name="waist" inputmode="decimal"></label><label class="f">Göğüs (cm)<input class="in" name="chest" inputmode="decimal"></label><label class="f">Kol (cm)<input class="in" name="arm" inputmode="decimal"></label><label class="f">Boyun (cm)<input class="in" name="neck" inputmode="decimal"></label></div><button class="btn block" type="submit">'+ic('check',18)+'Kaydet (+20 XP)</button></form><p class="muted mt" style="font-size:12.5px">Haftada 1 gün, sabah aç karnına, aynı koşulda ölç.</p></section>';
  const list=[...S.measures].sort((a,b)=>a.d<b.d?1:-1);
  out+='<section class="card"><h2>Kayıtlar</h2>'+(list.length?list.map(x=>'<div class="li"><div class="grow"><b>'+fdate(x.d)+'</b><br><small>'+Object.keys(METRICS).filter(y=>x[y]!=null).map(y=>METRICS[y][0]+' '+f1(x[y])).join(' · ')+'</small></div><button class="x" data-a="measureDel" data-d="'+esc(x.d)+'" aria-label="Sil">'+ic('trash',16)+'</button></div>').join(''):'<div class="empty"><b>Henüz ölçü yok</b>İlk ölçünü gir, başlangıcını görelim.</div>')+'</section>';
  return out;
};
GROW.photo=()=>{
  const ps=S.photos.filter(p=>p.kind==='progress').sort((a,b)=>a.d<b.d?-1:1);
  let out='<section class="card"><h2><span>'+ic('camera',18)+'İlerleme fotoğrafı</span><label class="btn sm" style="cursor:pointer">'+ic('plus',14)+'Ekle<input type="file" accept="image/*" hidden data-i="photo" data-kind="progress"></label></h2><p class="muted" style="font-size:13px">Haftada 1 kez, aynı yerde, aynı ışıkta çek. Fotoğraflar sadece bu telefonda saklanır.</p></section>';
  if(ps.length>=2){
    const a=ps.find(p=>p.id===ui.cmpA)||ps[0],b=ps.find(p=>p.id===ui.cmpB)||ps[ps.length-1];
    const opts=id=>ps.map(p=>'<option value="'+esc(p.id)+'"'+(p.id===id?' selected':'')+'>'+fdate(p.d)+'</option>').join('');
    out+='<section class="card"><h2>Önce / Sonra</h2><div class="cmp" id="cmp"><img src="'+(PH[b.id]||'')+'" alt="Sonra"><img class="top-img" src="'+(PH[a.id]||'')+'" alt="Önce"><div class="bar"></div><span class="lb" style="left:10px">'+fdate(a.d)+'</span><span class="lb" style="right:10px">'+fdate(b.d)+'</span><input type="range" min="0" max="100" value="50" data-i="cmp" aria-label="Karşılaştırma kaydırıcısı"></div><div class="grid2 mt"><label class="f">Önce<select class="in" data-i="cmpA">'+opts(a.id)+'</select></label><label class="f">Sonra<select class="in" data-i="cmpB">'+opts(b.id)+'</select></label></div></section>';
  }else out+='<section class="card"><div class="empty"><b>Karşılaştırma için 2 fotoğraf gerek</b>İlk fotoğrafı bugün çek, bir hafta sonra ikincisini ekle.</div></section>';
  out+='<section class="card"><h2>Zaman çizelgesi</h2>'+(ps.length?'<div class="photos">'+ps.map(photoTile).join('')+'</div>':'<div class="empty"><b>Henüz fotoğraf yok</b></div>')+'</section>';
  out+=postureCard();
  return out;
};
GROW.body=()=>{
  const k=today(),d=rd(k),sl=d.sleep||{},md=d.mood||{};
  const wd=weekDays(k);
  const sitems=wd.map(x=>{const s=rd(x).sleep,h=s&&s.bed&&s.wake?hrs(s.bed,s.wake):0;return{l:DAYS[pkey(x).getDay()],v:Math.round(h*10)/10,c:h&&h<7?'low':''}});
  const sv=sitems.filter(i=>i.v);
  const m14=[];for(let i=13;i>=0;i--){const x=addD(k,-i);m14.push({l:pkey(x).getDate()+'',v:(rd(x).mood&&rd(x).mood.v)||0,c:''})}
  let out='<section class="card"><h2><span>'+ic('moon',18)+'Uyku</span><span class="chip">'+(sl.bed&&sl.wake?f1(hrs(sl.bed,sl.wake))+' saat':'bugün girilmedi')+'</span></h2><form data-f="sleep" class="gap"><div class="grid2"><label class="f">Yattığım saat<input class="in" type="time" name="bed" value="'+esc(sl.bed||S.profile.sleep)+'"></label><label class="f">Kalktığım saat<input class="in" type="time" name="wake" value="'+esc(sl.wake||S.profile.wake)+'"></label></div><button class="btn block" type="submit">Uykumu kaydet</button></form>'+barChart(sitems,{max:10,target:8})+'<p class="muted" style="font-size:12.5px">'+(sv.length?'Haftalık ortalama '+f1(avg(sv.map(i=>i.v)))+' saat. ':'')+'Hedef: 8 saat (kesikli çizgi).</p>'+sleepSummary(k)+'</section>';
  out+='<section class="card"><h2><span>'+ic('face',18)+'Ruh halim</span><span class="chip">'+(md.v?['','Çok kötü','Kötü','Normal','İyi','Harika'][md.v]:'seç')+'</span></h2><div class="moods">'+[1,2,3,4,5].map(v=>'<button class="'+(md.v===v?'on':'')+'" data-a="mood" data-v="'+v+'" aria-label="Ruh hali '+v+'">'+faceSvg(v)+'</button>').join('')+'</div><label class="f mt">Not (isteğe bağlı)<textarea class="ta" data-i="moodNote" maxlength="240" placeholder="Bugün nasıl geçti?">'+esc(md.note||'')+'</textarea></label><div class="mt">'+barChart(m14,{max:5})+'</div></section>';
  return out;
};
/* uyku: son 7 gün ortalaması, 8 saate göre uyku borcu, hedef saatten sapma */
function sleepSummary(k){
  const ent=[];for(let i=6;i>=0;i--){const s=rd(addD(k,-i)).sleep;if(s&&s.bed&&s.wake)ent.push(s)}
  if(!ent.length)return '<p class="muted mt" style="font-size:12.5px">Her sabah uykunu gir; ortalama, uyku borcu ve hedeften sapma burada çıkar.</p>';
  const hs=ent.map(s=>hrs(s.bed,s.wake)),debt=hs.reduce((a,h)=>a+Math.max(0,8-h),0);
  const dev=(t,goal)=>{let x=tmin(t)-tmin(goal);if(x>720)x-=1440;if(x<-720)x+=1440;return x};
  const bd=Math.round(avg(ent.map(s=>dev(s.bed,S.profile.sleep)))),wd=Math.round(avg(ent.map(s=>dev(s.wake,S.profile.wake))));
  const fmt=(m,l)=>Math.abs(m)<10?l+' hedefe yakın':l+' hedeften ortalama '+Math.abs(m)+' dk '+(m>0?'geç':'erken');
  return '<div class="grid2 mt"><div class="stat"><small>7 gün ortalama</small><b>'+f1(avg(hs))+'</b><small>saat</small></div><div class="stat"><small>Uyku borcu</small><b style="color:'+(debt>=3?'var(--warn)':'var(--good)')+'">'+f1(debt)+'</b><small>saat (8 saate göre)</small></div></div><p class="muted mt" style="font-size:12.5px">'+fmt(bd,'Yatışın')+'. '+fmt(wd,'Kalkışın')+'. '+(debt>=3?'Borcu kapatmak için bu hafta yatışı 30 dk erkene al; hafta sonu çok geç kalkma, ritmi bozar.':'Düzen iyi gidiyor.')+' Yatmadan 1 saat önce telefonu bırakmak uykuya dalmayı kolaylaştırır.</p>';
}
/* ağırlık/bel eğilimi: bu haftaki son ölçü ile önceki son ölçü */
function trendOf(m,k){
  const ws=weekStart(k),all=S.measures.filter(x=>x[m]!=null).sort((a,b)=>a.d<b.d?-1:1);
  const cur=all.filter(x=>x.d>=ws&&x.d<=k).pop(),prev=all.filter(x=>x.d<ws).pop();
  if(!cur||!prev)return null;return cur[m]-prev[m];
}
function nextGoal(w){
  const stepGoal=(planInfo(today())||{P:{steps:8000}}).P.steps;
  if(w.days<3)return 'Bu haftanın ilk günlerini sağlam geçir: su, diş, zamanında yatış.';
  if(w.work<3)return 'Gelecek hafta hedef: 3 antrenman günü. Takvimde 17:00’yi ayır.';
  if(w.sleep!=null&&w.sleep<7)return 'Gelecek hafta hedef: yatış saatini 30 dakika erkene al.';
  if(w.water<4)return 'Gelecek hafta hedef: en az 5 gün su hedefini tamamla.';
  if(w.steps!=null&&w.steps<stepGoal)return 'Gelecek hafta hedef: günde ortalama '+stepGoal+' adım.';
  if(w.screen!=null&&w.screen>S.settings.limTik+S.settings.limGame)return 'Gelecek hafta hedef: ekran süresini limitin altında tut.';
  if(w.hyg<5)return 'Gelecek hafta hedef: 5 gün sabah ve akşam diş fırçala.';
  return 'Gelecek hafta hedef: aynı tempoyu koru ve haftalık ölçünü gir.';
}
GROW.week=()=>{
  const k=today(),w=weekStats(k),ch=challengeOf(k),prog=ch.f(weekDays(k)),wk=weekStart(k);
  const wg=(S.weekly[wk]&&S.weekly[wk].goals)||['','',''].map(()=>({t:'',d:false}));
  const cg=S.courage[wk]||{};
  const bar=(l,v,max,txt)=>'<div style="margin-top:10px"><div class="row between"><small>'+l+'</small><b class="num" style="font-size:13px">'+txt+'</b></div><div class="prog" style="margin-top:5px"><i style="width:'+Math.round(clamp(v/max,0,1)*100)+'%"></i></div></div>';
  let out='<section class="card"><h2><span>'+ic('chart',18)+'Bu hafta nasıl geçti?</span><span class="chip">'+w.days+'. gün</span></h2><p>'+esc(weekVerdict(w))+'</p>'+bar('Görev tamamlama',w.pct,1,'%'+Math.round(w.pct*100))+bar('Antrenman',w.work,4,w.work+' / 4')+bar('Su hedefi',w.water,Math.max(w.days,1),w.water+' gün')+(w.sleep!=null?bar('Ortalama uyku',w.sleep,8,f1(w.sleep)+' saat'):'')+(w.screen!=null?bar('Ort. ekran süresi',w.screen,S.settings.limTik+S.settings.limGame,Math.round(w.screen)+' dk'):'')+bar('Odak',w.focus,300,w.focus+' dk')+(w.meal!=null?bar('Öğün kalitesi',w.meal,6,f1(w.meal)+' / 6 (protein + sebze)'):'')+(w.mood!=null?bar('Ruh hali',w.mood,5,f1(w.mood)+' / 5'):'')+(w.steps!=null?bar('Ortalama adım',w.steps,(planInfo(k)||{P:{steps:8000}}).P.steps,Math.round(w.steps)+' adım'):'')+bar('Diş serisi günleri',w.hyg,Math.max(w.days,1),w.hyg+' gün')+'<button class="btn ghost block mt" data-a="shareCard">'+ic('down',18)+'Haftalık kartı kaydet</button></section>';
  {const tw=trendOf('weight',k),tb=trendOf('waist',k),tr=(v,u)=>v==null?'<small>ölçü yok</small>':'<b class="num" style="color:'+(v<=0?'var(--good)':'var(--warn)')+'">'+(v>0?'+':'')+f1(v)+' '+u+'</b>';
   out='<section class="card hero" style="grid-template-columns:1fr"><div><small>Tek bir sonraki hedef</small><div class="lvl-n" style="margin-top:4px">'+esc(nextGoal(w))+'</div><div class="chips"><span class="chip on-hero">'+ic('flame',14)+ST.streak+' gün seri</span><span class="chip on-hero">'+ic('dumb',14)+w.work+' antrenman</span></div></div></section>'+
   '<section class="card"><h2><span>'+ic('scale',18)+'Kilo ve bel eğilimi</span></h2><div class="kv"><span>Kilo (geçen ölçüme göre)</span>'+tr(tw,'kg')+'</div><div class="kv"><span>Bel (geçen ölçüme göre)</span>'+tr(tb,'cm')+'</div><p class="muted mt" style="font-size:12.5px">Haftalık iniş çıkışlar normaldir; su ve tuz kiloyu oynatır. Birkaç haftanın eğilimine bak.</p></section>'+out}
  out+='<section class="card"><h2><span>'+ic('trophy',18)+'Haftalık meydan okuma</span><span class="xp">+100 XP</span></h2><p style="font-weight:600">'+esc(ch.t)+'</p><div class="prog mt '+(prog>=ch.goal?'':'')+'"><i style="width:'+Math.round(clamp(prog/ch.goal,0,1)*100)+'%"></i></div><small>'+prog+' / '+ch.goal+(S.claimed[wk]?' · Tamamlandı':'')+'</small></section>';
  out+='<section class="card"><h2><span>'+ic('heart',18)+'Cesaret görevi</span><span class="xp">+60 XP</span></h2><p>'+esc(courageOf(k))+'</p><button class="btn '+(cg.done?'ghost':'')+' block mt" data-a="courage">'+(cg.done?'Yaptım (geri al)':'Yaptım')+'</button></section>';
  out+='<section class="card"><h2><span>'+ic('heart',18)+'Hesap verme</span></h2><p class="muted" style="font-size:13px">Hedefini bir arkadaşına söyleyen, bırakmaya daha zor karar verir. Sözünü yaz, özeti kopyalayıp gönder.</p><label class="f mt">Bu hafta sözüm<input class="in" maxlength="90" placeholder="Örn: Cumaya kadar 3 antrenman yapacağım" value="'+esc((S.weekly[wk]&&S.weekly[wk].pledge)||'')+'" data-i="pledge"></label><button class="btn block mt" data-a="copyWeek">'+ic('up',18)+'Mesajı kopyala</button></section>';
  out+='<section class="card"><h2><span>'+ic('target',18)+'Haftalık plan</span></h2><p class="muted" style="font-size:13px">Pazar akşamı gelecek haftanın 3 hedefini yaz. Bu haftanınkiler Bugün ekranında görünür.</p><div class="gap mt">'+[0,1,2].map(i=>'<input class="in" maxlength="60" placeholder="Hedef '+(i+1)+'" value="'+esc((wg[i]&&wg[i].t)||'')+'" data-i="wgoalText" data-n="'+i+'" aria-label="Hedef '+(i+1)+'">').join('')+'</div></section>';
  return out;
};
GROW.badge=()=>{
  const got=Object.keys(S.badges).length;
  return '<section class="card"><h2><span>'+ic('trophy',18)+'Rozetler</span><span class="chip">'+got+' / '+BADGES.length+'</span></h2><div class="badges">'+BADGES.map(b=>{const u=S.badges[b.id];return '<div class="bd'+(u?'':' lock')+'"><div class="bi">'+ic(b.ic,22)+'</div><b>'+esc(b.n)+'</b><small>'+(u?fdate(u):esc(b.d))+'</small></div>'}).join('')+'</div></section>';
};

GROW.road=()=>{
  const rw=roadWeek(),cur=roadPhase(rw);
  return '<section class="card"><h2><span>'+ic('cal',18)+'12 haftalık yol haritası</span><span class="chip">Hafta '+Math.min(rw,12)+' / 12</span></h2><div class="prog"><i style="width:'+Math.round(clamp(rw/12,0,1)*100)+'%"></i></div><p class="muted mt" style="font-size:13px">Her faz bir öncekinin üstüne kurulur. Hızlı değil, sürekli ilerle.</p></section>'+ROAD.map(p=>{const on=p===cur;return '<section class="card phase'+(on?' cur':'')+'"><h2><span>'+(p.w[1]>=999?'Hafta 13+':'Hafta '+p.w[0]+'-'+p.w[1])+' · '+p.n+'</span>'+(on?'<span class="chip on-hero">şimdi</span>':'')+'</h2><p style="font-weight:600">'+esc(p.goal)+'</p><ul class="clean mt">'+p.tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>'}).join('');
};

/* ========== ARAÇLAR ========== */
const TOOLDEF=[
 ['alarm','bell','Alarmlar','Takvime otomatik alarm ekle'],
 ['focus','timer','Odak sayacı','Pomodoro 25/5, 45/10'],
 ['breathe','wind','Nefes','2 dakikalık rahatlama'],
 ['screen','phone','Ekran süresi','TikTok ve oyun limiti'],
 ['phonedown','moon2','Telefonu bırak','Gece modu'],
 ['morning','sun','Sabah sihirbazı','Adım adım sabah rutini'],
 ['skills','book','Beceri ve okuma','Süreni kaydet'],
 ['style','shirt','Stil rehberi','Glow up ipuçları'],
 ['face','face','Yüz hatları','Ne işe yarar, ne efsane'],
 ['notes','pen','Notlar','Günlük ve hedefler'],
 ['rewards','gift','Ödüller','Puanlarını harca'],
 ['backup','up','Yedekleme','İndir veya geri yükle'],
 ['settings','cog','Ayarlar','Profil, tema, limitler']
];
const TOOLS={};
const toolHead=(t,txt)=>'<button class="back" data-a="back">'+ic('left',16)+'Araçlar</button><h1 class="h1">'+txt+'</h1>';
VIEWS.tools=()=>{
  if(ui.tool&&TOOLS[ui.tool])return TOOLS[ui.tool]();
  return '<h1 class="h1">Araçlar</h1><p class="sub">Her şey burada, hepsi telefonunda.</p><div class="tiles">'+TOOLDEF.map(t=>'<button class="tile" data-a="tool" data-v="'+t[0]+'"><span class="ti">'+ic(t[1],22)+'</span><b>'+t[2]+'</b><small>'+t[3]+'</small></button>').join('')+'</div>';
};

/* alarmlar ve takvim dosyası */
const ALARMS=[
 {id:'wake',t:()=>S.profile.wake,n:'Uyan',d:'Kalk, perdeyi aç, 1 bardak su iç.'},
 {id:'focus',t:'09:00',n:'Odak zamanı',d:'45 dakika projene odaklan.'},
 {id:'work',t:'16:45',n:'Antrenman hazırlığı',d:'Isınma 5 dakika sonra.'},
 {id:'prep',t:'21:30',n:'Yarına hazırlan',d:'Kıyafet, su şişesi, yarının hedefleri.'},
 {id:'phone',t:()=>phoneTime(),n:'Telefonu bırak',d:'Yatışa 1 saat var. Şarja tak ve yataktan uzağa koy.'},
 {id:'night',t:'22:10',n:'Akşam bakımı',d:'Diş fırçala, diş ipi, yüz yıka.'},
 {id:'sleep',t:()=>S.profile.sleep,n:'Yat',d:'Işıkları kapat, uyku vakti.'},
 {id:'photo',t:'10:00',n:'Haftalık ölçü ve fotoğraf',d:'Aç karnına tart, ölç, fotoğraf çek.',w:'SU'}
];
const alarmList=()=>ALARMS.map(a=>{const o=(S.alarms&&S.alarms[a.id])||{};return{id:a.id,n:a.n,d:a.d,w:a.w,on:o.on!==false,t:(o.t&&TRX.test(o.t))?o.t:val(a.t)}});
/* RFC 5545: satırlar en fazla 75 bayt (CRLF hariç), devam satırı tek boşlukla başlar; çok baytlı harf bölünmez */
function icsFold(l){const enc=new TextEncoder();let out='',cur='',bytes=0;for(const ch of l){const b=enc.encode(ch).length;if(bytes+b>74){out+=cur+'\r\n ';cur='';bytes=1}cur+=ch;bytes+=b}return out+cur}
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const nextDow=dow=>{let k=today();for(let i=0;i<7;i++){if(pkey(k).getDay()===dow)return k;k=addD(k,1)}return k};
function buildIcs(){
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Zera Day Planner//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Zera Day Planner'];
  const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z'),seed=hash(S.created+'|'+(S.profile.name||'')).toString(36);
  alarmList().filter(a=>a.on&&TRX.test(a.t)).forEach(a=>{const p=a.t.split(':'),dk=(a.w?nextDow(0):today()).replace(/-/g,'');
    // DTSTART "floating" yerel saat: telefon hangi saat dilimindeyse o saatte çalar.
    L.push('BEGIN:VEVENT','UID:zdp-'+a.id+'-'+seed+'@zera-day-planner','DTSTAMP:'+st,'DTSTART:'+dk+'T'+p[0]+p[1]+'00','DURATION:PT10M',a.w?'RRULE:FREQ=WEEKLY;BYDAY='+a.w:'RRULE:FREQ=DAILY','SUMMARY:'+icsEsc(a.n),'DESCRIPTION:'+icsEsc(a.d),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(a.n),'TRIGGER:PT0S','END:VALARM','END:VEVENT')});
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n')+'\r\n';
}
/* Dosya kaydetme (sunucusuz):
   - mode 'share': Web Share API ile dosya paylaşımı (iOS 15+; ana ekran uygulamasında indirme yerine en güvenilir yol).
   - mode 'download': Blob + a[download] (Safari'de "İndirilenler"e gider).
   - mode 'auto': ana ekran uygulamasındaysa paylaş, değilse indir. Biri olmazsa diğerini dener. */
const canShareFile=(f)=>{try{return !!(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]}))}catch(e){return false}};
async function saveFile(name,data,mime,mode='auto'){
  const blob=data instanceof Blob?data:new Blob([data],{type:mime||'application/octet-stream'});
  const file=(()=>{try{return new File([blob],name,{type:blob.type||mime||'application/octet-stream'})}catch(e){return null}})();
  const tryShare=async()=>{
    if(!file||!canShareFile(file))return null;
    try{await navigator.share({files:[file],title:name});toast('Paylaşım tamam');return true}
    catch(e){if(e&&e.name==='AbortError'){toast('Vazgeçildi');return false}return null}
  };
  const tryDownload=()=>{
    try{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);toast('Dosya indirildi: '+name);return true}
    catch(e){return null}
  };
  let r=null;
  if(mode==='share'||(mode==='auto'&&isStandalone())){r=await tryShare();if(r===null&&mode!=='share')r=tryDownload()}
  else{r=tryDownload();if(r===null)r=await tryShare()}
  if(r===null){toast(mode==='share'?'Bu tarayıcı dosya paylaşımını desteklemiyor, indirmeyi dene':'Dosya kaydedilemedi, metni kopyalamayı dene');return false}
  return r;
}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);toast('Kopyalandı');return true}
  catch(e){
    try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);const ok=document.execCommand('copy');ta.remove();if(ok){toast('Kopyalandı');return true}}catch(e2){}
    toast('Kopyalanamadı, metni elle seç');return false;
  }
}
const fileBtns=(save,share,copy,what)=>'<div class="gap mt"><button class="btn block" data-a="'+save+'">'+ic('down',18)+what+' indir</button><button class="btn ghost block" data-a="'+share+'">'+ic('up',18)+'Paylaş / Dosyalar’a kaydet</button>'+(copy?'<button class="btn ghost block" data-a="'+copy+'">Metni kopyala</button>':'')+'</div>';
TOOLS.alarm=()=>{
  const al=alarmList();
  return toolHead('alarm','Alarmlar')+
  '<section class="card"><h2><span>'+ic('cal',18)+'Takvime alarm ekle</span></h2><p class="muted">Web siteleri iPhone’un Saat uygulamasına alarm kuramaz. Bunun yerine her gün tekrar eden, uyarılı takvim etkinlikleri oluşturuyoruz. Bir kez eklersin, her gün kendiliğinden bildirim gelir.</p><div class="mt">'+al.map(a=>'<div class="li"><button class="ck" data-a="alarmOn" data-id="'+a.id+'" aria-pressed="'+a.on+'" aria-label="'+esc(a.n)+' alarmını aç veya kapat">'+ic('check',18)+'</button><div class="grow"><b>'+esc(a.n)+'</b><br><small>'+esc(a.d)+(a.w?' Her pazar.':'')+'</small></div><input class="in" type="time" style="width:112px" value="'+esc(a.t)+'" data-i="alarmT" data-id="'+a.id+'" aria-label="'+esc(a.n)+' saati"></div>').join('')+'</div>'+fileBtns('icsSave','icsShare','icsCopy','Takvim dosyasını (.ics)')+'</section>'+
  '<section class="card"><h2>iPhone’a nasıl eklenir?</h2><ol class="clean" style="list-style:decimal"><li>Safari’de: “indir”e dokun, sonra Dosyalar > İndirilenler’de .ics dosyasına dokun.</li><li>Ana ekran uygulamasında: “Paylaş”a dokun, “Dosyalar’a Kaydet” seç, sonra Dosyalar’da dosyaya dokun.</li><li>Açılan ekranda “Tümünü Ekle” seç.</li><li>Ayarlar > Takvim bölümünde bildirimlerin açık olduğundan emin ol.</li></ol><p class="muted mt" style="font-size:12.5px">Saatleri değiştirip dosyayı tekrar eklersen takvimde çift etkinlik olabilir; eskisini Takvim’den sil. Bu akışı gerçek iPhone’da test edemedim.</p></section>'+
  '<section class="card"><h2>Saat uygulaması rehberi</h2>'+al.filter(a=>['wake','phone','sleep'].includes(a.id)).map(a=>'<div class="kv"><span>'+esc(a.n)+'</span><b class="num">'+esc(a.t)+'</b></div>').join('')+'<p class="muted mt" style="font-size:12.5px">En garantili alarm sesi Saat uygulamasıdır: Saat > Alarm > + ile ekle, saati yaz, “Tekrarla”dan her günü seç.</p></section>'+
  '<section class="card"><h2>Kısayollar ile otomatik hatırlatma</h2><p class="muted">iPhone’daki Kısayollar uygulaması internet ve sunucu istemeden telefonunda çalışır.</p><ol class="clean mt" style="list-style:decimal"><li>Kısayollar uygulamasını aç ve alttaki Otomasyon sekmesine geç.</li><li>+ düğmesiyle Günün Saati’ni seç, saati ayarla (örneğin 07:00) ve Günlük’ü seç.</li><li>Eylem olarak Bildirim Göster’i ekle ve mesajı yaz (örneğin “Zera Day Planner: güne başla”).</li><li>“Çalıştırmadan önce sor” seçeneğini kapat ki kendiliğinden çalışsın.</li><li>Aynısını telefon bırakma ve yatış saatin için tekrarla.</li></ol><p class="muted mt" style="font-size:12.5px">Menü adları iOS sürümüne göre biraz değişebilir. Bu adımları telefonda deneyemedim.</p></section>'+
  '<section class="card"><h2>Uygulama neden kendisi bildirim göndermiyor?</h2><p class="muted" style="font-size:13.5px">Uygulama kapalıyken bildirim göndermek için (Web Push) bir sunucu gerekir. Bu uygulamanın sunucusu yok ve verin telefonundan çıkmıyor. Bu yüzden hatırlatmalar takvim ve Kısayollar ile yapılıyor. Telefonu bırakma ekranı da sadece uygulama açıkken çıkar.</p></section>';
};

/* odak sayacı */
const FMODES={15:[15,3],25:[25,5],45:[45,10]};
TOOLS.focus=()=>{
  const f=ui.focus,k=today(),d=rd(k);
  let out=toolHead('focus','Odak sayacı');
  if(!f){
    out+='<section class="card"><div class="seg">'+Object.keys(FMODES).map(m=>'<button class="'+(ui.fMode==m?'on':'')+'" data-a="fMode" data-v="'+m+'">'+FMODES[m][0]+' dk / '+FMODES[m][1]+' mola</button>').join('')+'</div><label class="f">Ne üzerinde çalışacaksın?<select class="in" id="fLabel"><option>Kodlama</option><option>Oyun geliştirme</option><option>Öğrenme</option><option>Proje</option><option>Ders</option></select></label><button class="btn block mt" data-a="fStart">'+ic('play',18)+'Başlat</button></section>';
  }else{
    const left=f.running?Math.max(0,(f.end-Date.now())/1000):f.left;
    out+='<section class="card" style="text-align:center"><span class="chip">'+esc(f.label)+'</span><div class="bigring">'+ringSvg(1-left/f.dur,'focus',260,48,6,'ring2')+'<div class="rt"><b id="ftime">'+mmss(left)+'</b><small>'+(f.running?'odaktasın':'duraklatıldı')+'</small></div></div><div class="row mt" style="justify-content:center">'+(f.running?'<button class="btn" data-a="fPause">'+ic('pause',18)+'Duraklat</button>':'<button class="btn" data-a="fResume">'+ic('play',18)+'Devam</button>')+'<button class="btn ghost" data-a="fReset">'+ic('reset',18)+'Bırak</button></div><p class="muted mt" style="font-size:12.5px">Süre bitince ses çalar ve XP kazanırsın. Bu sayfadan çıksan da sayaç çalışır.</p></section>';
  }
  const wk=weekDays(k);
  out+='<section class="card"><h2><span>'+ic('chart',18)+'Bu hafta odak</span><span class="chip">'+wk.reduce((a,x)=>a+(rd(x).focusMin||0),0)+' dk</span></h2>'+barChart(wk.map(x=>({l:DAYS[pkey(x).getDay()],v:rd(x).focusMin||0})),{})+'<p class="muted" style="font-size:12.5px">Bugün: '+(d.focusMin||0)+' dk, '+(d.focusN||0)+' oturum</p></section>';
  return out;
};
function startFocus(){
  const m=FMODES[ui.fMode];const lab=($('#fLabel')||{}).value||'Odak';
  ui.focus={dur:m[0]*60,end:Date.now()+m[0]*60000,running:true,label:lab,brk:m[1]};
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{ui.wl=w}).catch(()=>{})}catch(e){}
  sfx('on');render();
}
function releaseWl(){try{if(ui.wl){ui.wl.release();ui.wl=null}}catch(e){}}
function finishFocus(){
  const f=ui.focus;if(!f)return;const k=today(),d=dd(k);
  d.focusMin=(d.focusMin||0)+Math.round(f.dur/60);d.focusN=(d.focusN||0)+1;
  if(f.dur>=15*60){if(!done(k,'focus1'))setTask('focus1',true,true);else if(!done(k,'focus2'))setTask('focus2',true,true)}
  ui.focus=null;releaseWl();touch();sfx('done');burst();toast('Odak oturumu bitti! '+f.brk+' dk mola ver.');render();
}
/* ekran süresi */
TOOLS.screen=()=>{
  const k=today(),s=rd(k).screen||{tik:0,game:0},wk=weekDays(k);
  const card=(key,label,lim)=>{const v=s[key]||0,p=v/Math.max(lim,1);return '<section class="card"><h2><span>'+ic('phone',18)+label+'</span><span class="num">'+v+' / '+lim+' dk</span></h2><label class="f" style="margin-bottom:10px">Bugün '+label+' (dk)<input class="in" inputmode="numeric" value="'+(v||'')+'" placeholder="0" data-i="scrSet" data-k="'+key+'" aria-label="'+label+' dakikası"></label><div class="prog '+(p>1?'bad':p>.8?'warn':'')+'"><i style="width:'+Math.round(clamp(p,0,1)*100)+'%"></i></div><p class="muted mt" style="font-size:12.5px">'+(p>1?'Limitini aştın. Bırak ve bir şey yap.':p>.8?'Limite yaklaştın.':v?'Gayet iyi, devam.':'Bugün henüz girmedin.')+'</p><div class="row mt wrap"><button class="btn ghost sm" data-a="scr" data-k="'+key+'" data-d="-15">'+ic('minus',14)+'15</button><button class="btn sm" data-a="scr" data-k="'+key+'" data-d="15">'+ic('plus',14)+'15 dk</button><button class="btn sm" data-a="scr" data-k="'+key+'" data-d="30">'+ic('plus',14)+'30 dk</button></div></section>'};
  return toolHead('screen','Ekran süresi')+'<p class="sub">Süreyi telefonun Ekran Süresi ayarından bakıp buraya yaz. Limitleri Ayarlar’dan değiştirebilirsin.</p>'+card('tik','TikTok',S.settings.limTik)+card('game','Oyun',S.settings.limGame)+'<section class="card"><h2><span>'+ic('chart',18)+'Bu hafta (toplam dk)</span></h2>'+barChart(wk.map(x=>{const q=rd(x).screen;const v=q?(q.tik||0)+(q.game||0):0;return{l:DAYS[pkey(x).getDay()],v,c:v>S.settings.limTik+S.settings.limGame?'bad':''}}),{target:S.settings.limTik+S.settings.limGame})+'</section>'+screenTrend(k)+'<section class="card"><p class="muted" style="font-size:13px">iPhone Ekran Süresi verisini web uygulamaları okuyamaz, bu yüzden süreyi elle giriyorsun. Ayarlar > Ekran Süresi > Tüm Etkinliği Gör’den bakabilirsin. Uygulama Limitleri ile TikTok’a günlük sınır koymak da işe yarar.</p></section>';
};
/* haftalık eğilim: son 4 haftanın günlük ortalaması (sadece giriş yapılan günler) */
function screenTrend(k){
  const ws=weekStart(k),items=[];
  for(let i=3;i>=0;i--){const s=addD(ws,-7*i);const v=[];for(let j=0;j<7;j++){const x=addD(s,j);if(x>k)break;const q=rd(x).screen;if(q&&((q.tik||0)+(q.game||0))>0)v.push((q.tik||0)+(q.game||0))}items.push({l:pkey(s).getDate()+' '+MON[pkey(s).getMonth()].slice(0,3),v:v.length?Math.round(avg(v)):0})}
  const cur=items[3].v,prev=items[2].v,lim=S.settings.limTik+S.settings.limGame;
  const txt=!cur?'Bu hafta henüz giriş yok.':!prev?'Geçen haftayla karşılaştırmak için veri yok.':cur<prev?'Geçen haftaya göre günde ortalama '+(prev-cur)+' dk daha az. Güzel gidiyor.':cur>prev?'Geçen haftaya göre günde ortalama '+(cur-prev)+' dk daha fazla. Bir limiti 15 dk düşürmeyi dene.':'Geçen haftayla aynı.';
  return '<section class="card"><h2><span>'+ic('chart',18)+'Haftalık eğilim</span><span class="chip">günlük ort.</span></h2>'+barChart(items.map(x=>({l:x.l,v:x.v,c:x.v>lim?'bad':''})),{target:lim})+'<p class="muted" style="font-size:12.5px">'+esc(txt)+'</p></section>';
};
/* beceri ve okuma */
TOOLS.skills=()=>{
  const k=today(),d=rd(k),wk=weekDays(k),goal=S.settings.readGoal;
  const blk=(key,label,icn,steps,tot)=>'<section class="card"><h2><span>'+ic(icn,18)+label+'</span><span class="num">'+(d[key]||0)+' dk</span></h2><div class="row wrap">'+steps.map(x=>'<button class="btn '+(x<0?'ghost':'')+' sm" data-a="skl" data-k="'+key+'" data-d="'+x+'">'+ic(x<0?'minus':'plus',14)+Math.abs(x)+' dk</button>').join('')+'</div>'+barChart(wk.map(x=>({l:DAYS[pkey(x).getDay()],v:rd(x)[key]||0})),{target:key==='read'?goal:null})+'<p class="muted" style="font-size:12.5px">Bu hafta toplam '+tot+' dk'+(key==='read'?' · günlük hedef '+goal+' dk':'')+'</p></section>';
  const w=weekStats(k);
  return toolHead('skills','Beceri ve okuma')+'<p class="sub">Kodlama, oyun geliştirme, kitap veya eğitici video: ne kadar çalıştığını yaz.</p>'+blk('skill','Beceri (kodlama, proje, öğrenme)','bolt',[-15,15,30,60],w.skill)+blk('read','Okuma ve izleme','book',[-5,5,15],w.read);
};
/* stil, notlar, ödüller */
TOOLS.style=()=>toolHead('style','Stil rehberi')+'<p class="sub">Glow up sadece kilo değil. Küçük detaylar büyük fark yaratır.</p>'+STYLE.map(s=>'<section class="card"><h3>'+esc(s[0])+'</h3><p class="muted">'+esc(s[1])+'</p></section>').join('');
TOOLS.notes=()=>toolHead('notes','Notlar')+'<section class="card"><form data-f="note" class="gap"><label class="f">Yeni not<textarea class="ta" name="t" maxlength="600" placeholder="Hedefin, düşüncen, günlüğün…"></textarea></label><button class="btn block" type="submit">'+ic('plus',18)+'Kaydet</button></form></section><section class="card"><h2>Notlarım</h2>'+(S.notes.length?[...S.notes].reverse().map(n=>'<div class="li" style="align-items:flex-start"><div class="grow"><small>'+fdate(n.d)+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(n.t)+'</p></div><button class="x" data-a="noteDel" data-id="'+esc(n.id)+'" aria-label="Sil">'+ic('trash',16)+'</button></div>').join(''):'<div class="empty"><b>Henüz not yok</b>İlk notunu yaz.</div>')+'</section>';
TOOLS.rewards=()=>toolHead('rewards','Ödüller')+'<section class="card hero" style="grid-template-columns:1fr"><div><small>Harcayabileceğin puan</small><div class="num" style="font-size:40px;font-weight:700">'+availXp()+'</div><small>Görevleri tamamladıkça puan kazanırsın.</small></div></section><section class="card"><h2>Ödül listem</h2>'+S.rewards.map(r=>'<div class="li"><div class="grow"><b>'+esc(r.n)+'</b><br><small class="num">'+esc(r.c)+' puan</small></div><button class="btn sm" data-a="rewardBuy" data-id="'+esc(r.id)+'"'+(availXp()<r.c?' disabled':'')+'>Al</button><button class="x" data-a="rewardDel" data-id="'+esc(r.id)+'" aria-label="Sil">'+ic('trash',16)+'</button></div>').join('')+'<form data-f="reward" class="grid2 mt"><input class="in" name="n" maxlength="50" placeholder="Ödül adı" aria-label="Ödül adı"><input class="in" name="c" inputmode="numeric" placeholder="Puan" aria-label="Puan"><button class="btn ghost block" style="grid-column:1/-1" type="submit">'+ic('plus',16)+'Ödül ekle</button></form></section>'+(S.redeemed.length?'<section class="card"><h2>Aldıkların</h2>'+[...S.redeemed].reverse().slice(0,8).map(r=>'<div class="kv"><span>'+esc(r.n)+'</span><small>'+fdate(r.d)+'</small></div>').join('')+'</section>':'');
/* yedekleme */
const phSize=()=>{let n=0;for(const p of S.photos)n+=(PH[p.id]||'').length;return n};
const mb=n=>f1(Math.max(.1,n/1048576))+' MB';
TOOLS.backup=()=>{
  const last=S.settings.lastBackup,nph=S.photos.filter(p=>PH[p.id]).length,size=phSize(),withP=ui.bkPhotos!==false&&nph>0;
  let out=toolHead('backup','Yedekleme');
  out+='<section class="card"><h2><span>'+ic('up',18)+'Verilerini yedekle</span></h2><p class="muted">Veriler sadece bu telefonda, tarayıcının içinde durur. Hiçbir sunucuya gitmez. Tarayıcı verisi silinirse kaybolur, bu yüzden haftada bir yedek al.</p><p class="mt"><small>Son yedek: '+(last?fdate(dkey(new Date(last))):'henüz yok')+(ui.persist===true?' · Kalıcı depolama: açık':ui.persist===false?' · Kalıcı depolama: tarayıcı izin vermedi':'')+'</small></p>'+
    (nph?'<button class="tg'+(withP?' on':'')+' mt" data-a="bkPhotos" aria-pressed="'+withP+'">'+ic('camera',14)+'Fotoğrafları da dahil et ('+nph+' foto, yaklaşık '+mb(size*0.75)+')</button>'+(withP&&size>15*1048576?'<p class="warnbox mt">Dosya büyük olacak. Paylaşım veya indirme yavaş olabilir. Sorun olursa fotoğrafsız yedek al ve fotoğrafları ayrıca saklı tut.</p>':''):'<p class="muted mt" style="font-size:12.5px">Henüz fotoğraf yok, yedek küçük olacak.</p>')+
    fileBtns('bkSave','bkShare','bkCopy','Yedek dosyasını')+'<p class="muted mt" style="font-size:12.5px">“Metni kopyala” fotoğrafsızdır; Notlar’a yapıştırıp saklayabilirsin.</p></section>';
  out+='<section class="card"><h2><span>'+ic('phone',18)+'Ana ekrana ekleme ve veriler</span></h2><p class="muted" style="font-size:13.5px">'+(isStandalone()?'Şu an ana ekrandaki uygulamadasın.':'Şu an Safari’desin.')+' iPhone, Safari’deki veriyle ana ekrandaki uygulamanın verisini ayrı tutabilir. Yani ana ekrana ekleyince ilerlemen boş görünebilir. Kaybolmadı; şöyle taşı:</p><ol class="clean mt" style="list-style:decimal;font-size:13.5px"><li>Safari’de bu ekrandan yedeği indir veya Dosyalar’a kaydet.</li><li>Safari’de Paylaş düğmesi > “Ana Ekrana Ekle”.</li><li>Ana ekrandaki Zera’yı aç, Araçlar > Yedekleme > “Yedek dosyası seç”.</li></ol><p class="muted mt" style="font-size:12.5px">Bundan sonra uygulamayı hep aynı yerden (tercihen ana ekrandan) aç.</p></section>';
  if(ui.imp){
    const im=ui.imp,i=im.info,cur={days:Object.keys(S.days).length,ph:S.photos.length};
    out+='<section class="card"><h2>Geri yüklemeyi onayla</h2><p>Yedekte <b>'+i.days+' gün</b>, <b>'+i.work+' antrenman</b>, <b>'+i.measures+' ölçü</b> ve <b>'+i.photos+' fotoğraf</b> bulundu'+(i.exported?' ('+esc(i.exported)+' tarihli)':'')+'.</p><p class="muted mt">Mevcut verinin ('+cur.days+' gün, '+cur.ph+' fotoğraf) üzerine yazılacak. Onaylıyor musun?</p>'+(i.missing?'<p class="warnbox mt">'+i.missing+' fotoğrafın kaydı var ama görseli bu yedekte yok. Bu cihazda varsa korunur.</p>':'')+(i.newer?'<p class="warnbox mt">Bu yedek uygulamanın daha yeni bir sürümünden. Bilinen alanlar yüklenir.</p>':'')+'<div class="row mt"><button class="btn danger grow" data-a="impApply">Evet, geri yükle</button><button class="btn ghost grow" data-a="impCancel">Vazgeç</button></div><p class="muted mt" style="font-size:12.5px">Şu anki verinin bir kopyası saklanır; gerekirse buradan geri dönebilirsin.</p></section>';
  }else{
    out+='<section class="card"><h2><span>'+ic('down',18)+'Yedekten geri yükle</span></h2><label class="btn ghost block" style="cursor:pointer">'+ic('up',18)+'Yedek dosyası seç<input type="file" accept=".json,application/json,text/plain" hidden data-i="impFile"></label><label class="f mt">Ya da yedek metnini yapıştır<textarea class="ta" id="impTxt" placeholder="Yedek metni…"></textarea></label><button class="btn ghost block mt" data-a="impPaste">Metni oku</button></section>';
  }
  if(hasUndo())out+='<section class="card"><h2>Önceki veriye dön</h2><p class="muted" style="font-size:13px">Son geri yüklemeden önceki verin saklı. Yanlış yedeği yüklediysen buradan dönebilirsin.</p><button class="btn ghost block mt" data-a="impUndo">'+(ui.armed==='undo'?'Emin misin? Tekrar dokun':'Önceki veriye dön')+'</button></section>';
  return out;
};
const UNDO_KEY=KEY+'.onceki';
const hasUndo=()=>{try{return !!localStorage.getItem(UNDO_KEY)}catch(e){return false}};
const exportData=(withPhotos)=>{const ph={};if(withPhotos)for(const p of S.photos)if(PH[p.id])ph[p.id]=PH[p.id];return JSON.stringify({app:'zera-day-planner',v:SCHEMA,exported:new Date().toISOString(),data:S,photos:ph})};
/* yedek okuma: JSON doğrula, normalize et, önizleme bilgisi çıkar. Uygulama ancak onaydan sonra veriyi değiştirir. */
function parseImport(txt){
  try{
    if(!txt||!String(txt).trim())throw new Error('bos');
    if(txt.length>200*1048576){toast('Dosya çok büyük');return}
    const o=JSON.parse(txt);
    const raw=o&&isObj(o.data)?o.data:o;
    if(!isObj(raw)||!isObj(raw.days)||!isObj(raw.profile))throw new Error('format');
    if(o&&o.app&&o.app!=='zera-day-planner')throw new Error('app');
    const data=normalize(JSON.parse(JSON.stringify(raw)));
    const photos={};let bad=0;
    if(o&&isObj(o.photos))for(const id in o.photos){if(safeImg(o.photos[id]))photos[id]=o.photos[id];else bad++}
    const ids=new Set(data.photos.map(p=>p.id));
    for(const id of Object.keys(photos))if(!ids.has(id))delete photos[id];
    const missing=data.photos.filter(p=>!photos[p.id]).length;
    const info={days:Object.keys(data.days).length,work:Object.values(data.days).filter(d=>d.done&&d.done.workout).length,measures:data.measures.length,photos:Object.keys(photos).length,missing,bad,
      exported:o&&typeof o.exported==='string'&&!isNaN(Date.parse(o.exported))?fdate(dkey(new Date(o.exported))):'',newer:(raw.v||1)>SCHEMA};
    ui.imp={data,photos,info};render();
  }catch(e){toast('Bu geçerli bir Zera yedeği değil')}
}
/* yüz hatları: kanıta dayalı olanlar ve efsaneler */
TOOLS.face=()=>toolHead('face','Yüz hatları')+'<p class="sub">Yüzünü en çok değiştiren şeyler sıkıcı ama gerçek: vücut yağı, uyku, su, tuz ve duruş.</p>'+
 '<section class="card"><h2><span>'+ic('check',18)+'İşe yarayanlar</span></h2><ul class="clean"><li><b>Genel yağ kaybı.</b> Yüzdeki yağ, vücuttaki yağla birlikte azalır. Plan ve yemek düzeni burada asıl iş.</li><li><b>Tuzu ve işlenmiş gıdayı azalt.</b> Fazla tuz su tutmaya ve sabah yüz şişkinliğine yol açabilir.</li><li><b>Su iç.</b> Günde yaklaşık 8 bardak.</li><li><b>8 saat uyku.</b> Uykusuzluk göz altı ve yüz görünümünü kötüleştirir.</li><li><b>Duruş.</b> Baş öne düşünce çene altı daha dolgun görünür. Telefonu göz hizasında tut, omuzlar geride.</li><li><b>Rahat çene duruşu.</b> Dudaklar kapalı, dişler hafif ayrık, dil damakta rahat. Bu rahatlık içindir, çene şeklini değiştirdiği kanıtlanmadı.</li><li><b>Saç ve sakal kesimi.</b> Yüz şekline uygun kesim çene hattını daha belirgin gösterir.</li></ul></section>'+
 '<section class="card"><h2><span>'+ic('x',18)+'Efsaneler ve dikkat</span></h2><ul class="clean"><li><b>“Mewing ile çene değişir.”</b> Ergen veya yetişkinde çene kemiğini belirgin değiştirdiğine dair güçlü bilimsel kanıt yok. Dişlerin veya çenen hakkında endişen varsa diş hekimi ya da ortodontiste danış.</li><li><b>“Yüz yağı noktasal yakılır.”</b> Yüz egzersizi, sakız çiğneme veya yüz yogası yüzdeki yağı özel olarak eritmez. Yağ bütün vücuttan birlikte gider.</li><li><b>Çene güçlendirme aletleri.</b> Aşırı kullanım çene eklemini (TME) zorlayabilir, ağrıya yol açabilir. Önermiyoruz.</li><li><b>“Buzla yüz yıkamak yağ yakar.”</b> Şişkinliği kısa süre azaltabilir, yağı değil.</li><li><b>Hızlı kilo verme, aç kalma, kuru diyet, terleyerek su atma.</b> Yüzü geçici çökük gösterir, sağlığına zarar verir. Yapma.</li></ul><p class="muted mt" style="font-size:12.5px">Bu sayfa genel bilgidir, tıbbi tavsiye değildir.</p></section>';

/* ayarlar */
TOOLS.settings=()=>{
  const P=S.profile,T=S.settings;
  const inp=(l,k,v,t)=>'<label class="f">'+l+'<input class="in" '+(t==='time'?'type="time"':t==='num'?'inputmode="decimal"':'')+' value="'+esc(v==null?'':v)+'" data-i="cfg" data-k="'+k+'" data-t="'+(t||'text')+'"></label>';
  return toolHead('settings','Ayarlar')+'<section class="card"><h2>Profil</h2><div class="gap">'+inp('Adın','profile.name',P.name)+'<div class="grid2">'+inp('Boy (cm)','profile.height',P.height,'num')+inp('Başlangıç kilosu (kg)','profile.startWeight',P.startWeight,'num')+inp('İlk hedef kilo (kg)','profile.goalWeight',P.goalWeight,'num')+inp('Uyanış saati','profile.wake',P.wake,'time')+inp('Yatış saati','profile.sleep',P.sleep,'time')+inp('Su hedefi (bardak)','settings.waterGoal',T.waterGoal,'num')+'</div></div></section><section class="card"><h2>Limitler</h2><div class="grid3">'+inp('TikTok (dk)','settings.limTik',T.limTik,'num')+inp('Oyun (dk)','settings.limGame',T.limGame,'num')+inp('Okuma (dk)','settings.readGoal',T.readGoal,'num')+'</div></section><section class="card"><h2>Program</h2><div class="seg"><button class="'+(T.starter?'on':'')+'" data-a="progMode" data-v="starter">Başlangıç (7 görev)</button><button class="'+(T.starter?'':'on')+'" data-a="progMode" data-v="full">Tam program (20 görev)</button></div><p class="muted" style="font-size:12.5px">Başlangıç modu sadece temel görevleri gösterir. Alıştıkça tam programa geç.</p></section><section class="card"><h2>Görünüm</h2><div class="seg">'+[['light','Açık'],['dark','Koyu'],['system','Sistem']].map(x=>'<button class="'+(T.theme===x[0]?'on':'')+'" data-a="themeSet" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><button class="btn ghost block" data-a="sound">'+ic(T.sound?'vol':'mute',18)+(T.sound?'Sesler açık':'Sesler kapalı')+'</button><button class="btn ghost block mt" data-a="lite" aria-pressed="'+!!T.lite+'">'+ic('spark',18)+(T.lite?'Hafif mod açık (az animasyon, pil dostu)':'Hafif modu aç (az animasyon, pil dostu)')+'</button><button class="btn ghost block mt" data-a="tour">'+ic('play',18)+'Tanıtımı tekrar göster</button></section><section class="card"><h2>Sağlık notu</h2><p class="muted" style="font-size:13.5px">Bu uygulama bir araçtır, tanı koymaz. Tiroid veya başka bir sağlık şüphen varsa doktora git. Ağrı, baş dönmesi veya göğüs ağrısında sporu bırak.</p></section><section class="card"><h2>Sıfırla</h2><p class="muted">Tüm ilerlemeni, ölçülerini ve fotoğraflarını siler. Geri alınamaz.</p><button class="btn danger block mt" data-a="resetAll">'+(ui.armed==='reset'?'Emin misin? Tekrar dokun':'Her şeyi sil')+'</button></section>';
};

/* ========== katmanlar: sheet ve tam ekran ========== */
let overEl=null,overCleanup=null;
function skyBits(){let h='';for(let i=0;i<26;i++)h+='<i class="tw" style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;animation-delay:'+(Math.random()*3).toFixed(2)+'s"></i>';for(let i=0;i<3;i++)h+='<i class="ss" style="left:'+(55+Math.random()*40)+'%;top:'+(Math.random()*35)+'%;animation-delay:'+(i*1.6)+'s"></i>';return h}
function openOver(inner){closeOver(true);ui.lastFocus=document.activeElement;const el=document.createElement('div');el.className='over';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML=(S.settings.lite?'':skyBits())+'<div class="over-in">'+inner+'</div>';$('#layer').appendChild(el);overEl=el;document.body.classList.add('locked');requestAnimationFrame(()=>el.classList.add('open'))}
function setOver(inner){if(!overEl)return;const box=$('.over-in',overEl);box.innerHTML=inner;const h=$('h1',box);if(h)overEl.setAttribute('aria-label',h.textContent);const b=$('button',box);if(b&&!overEl.contains(document.activeElement))try{b.focus({preventScroll:true})}catch(e){}}
function closeOver(fast){if(overCleanup){overCleanup();overCleanup=null}const el=overEl;overEl=null;document.body.classList.remove('locked');sky.wake();if(!el)return;try{if(ui.lastFocus&&ui.lastFocus.focus&&document.body.contains(ui.lastFocus))ui.lastFocus.focus({preventScroll:true})}catch(e){}if(fast){el.remove();return}el.classList.remove('open');setTimeout(()=>el.remove(),500)}
let sheetEl=null,sheetBack=null;
function openSheet(inner){closeSheet(true);sheetBack=document.createElement('div');sheetBack.className='sheet-back';sheetEl=document.createElement('div');sheetEl.className='sheet';sheetEl.setAttribute('role','dialog');sheetEl.innerHTML='<div class="grab"></div>'+inner;$('#layer').append(sheetBack,sheetEl);requestAnimationFrame(()=>{sheetBack.classList.add('open');sheetEl.classList.add('open')})}
function closeSheet(fast){const a=sheetEl,b=sheetBack;sheetEl=sheetBack=null;if(!a)return;if(fast){a.remove();b.remove();return}a.classList.remove('open');b.classList.remove('open');setTimeout(()=>{a.remove();b.remove()},450)}

/* sabah sihirbazı */
let mw={i:0,end:0};
const MSTEPS=[
 {ic:'drop',t:'Bir bardak su iç',x:'Gece boyunca susuz kaldın. Güne suyla başla.',ok:()=>{setTask('wake',true,true);const d=dd(today());if(!(d.water>0))d.water=1}},
 {ic:'spark',t:'Dişlerini fırçala',x:'2 dakika: dişler, diş eti, dil. Sayacı başlat.',timer:120,ok:()=>setTask('amcare',true,true)},
 {ic:'face',t:'Yüzünü yıka',x:'Yüz yıka, nemlendirici sür, güneş kremini unutma.',ok:()=>setTask('face',true,true)},
 {ic:'wind',t:'5 dakika esne',x:'Boynu çevir, omuzları aç, sırtı ve bacakları esnet. Sonra dik dur.',timer:300,ok:()=>setTask('stretch',true,true)},
 {ic:'sun',t:'Güne hazırsın',x:'Kahvaltını yap, sonra ilk odak bloğuna geç.',last:true}
];
function drawMorning(){
  const s=MSTEPS[mw.i];
  setOver('<div class="step-dots">'+MSTEPS.map((x,i)=>'<i class="'+(i===mw.i?'on':'')+'"></i>').join('')+'</div><div class="logo" style="width:84px;height:84px;border-radius:28px">'+ic(s.ic,40)+'</div><h1 class="h1">'+esc(s.t)+'</h1><p class="ink2">'+esc(s.x)+'</p>'+(s.timer?'<div class="num" style="font-size:44px;font-weight:700" id="mwT">'+mmss(mw.end?Math.max(0,(mw.end-Date.now())/1000):s.timer)+'</div><button class="btn ghost" data-a="mwStart">'+ic('timer',18)+'Sayacı başlat</button>':'')+'<button class="btn block" data-a="mwNext">'+(s.last?'Günü başlat':'Tamam')+'</button><button class="btn ghost block" data-a="overClose">Kapat</button>');
}
function openMorning(){mw={i:0,end:0};openOver('');drawMorning()}
/* telefon bırak */
function openPhoneDown(){
  const k=today();dd(k).pdShown=true;save();
  const calc=()=>{let m=tmin(S.profile.sleep)-nowMin();if(m<0)m+=1440;return Math.floor(m/60)+' sa '+(m%60)+' dk'};
  const body=()=>'<div class="logo" style="width:84px;height:84px;border-radius:28px">'+ic('moon2',40)+'</div><h1 class="h1">Telefonu bırak</h1><p class="ink2">Yatışına <b id="pdLeft" class="num">'+calc()+'</b> var. Ekran uykunu çalar, yarın yorgun uyanırsın.</p><div style="width:100%;text-align:left">'+['phonedown:Telefonu şarja tak, yataktan uzağa koy','pmcare:Diş fırçala, diş ipi, yüz yıka','breathe:2 dakika nefes egzersizi'].map(x=>{const p=x.split(':');return '<div class="li" style="border-color:rgba(255,255,255,.14)"><button class="ck" style="border-color:rgba(255,255,255,.5)" data-a="pdTick" data-id="'+p[0]+'" aria-pressed="'+done(k,p[0])+'" aria-label="'+p[1]+'">'+ic('check',18)+'</button><span class="grow">'+p[1]+'</span></div>'}).join('')+'</div><p class="ink2" style="font-size:12.5px;text-align:left">İpucu: Ayarlar > Odak > Uyku ile gece bildirimlerini sustur. Ayarlar > Ekran Süresi > Kapalı Kalma Süresi ile yatıştan sonra TikTok ve oyunları kilitleyebilirsin. Bu ekran sadece uygulama açıkken çıkar.</p><button class="btn block" data-a="pdBye">'+ic('moon',18)+'Telefonu bıraktım, iyi geceler</button><button class="btn ghost block" data-a="pdLater">10 dakika sonra</button>';
  openOver(body());
  const t=setInterval(()=>{const e=$('#pdLeft');if(e)e.textContent=calc()},20000);
  overCleanup=()=>clearInterval(t);
  overEl._redraw=()=>setOver(body());
}
/* nefes */
function openBreath(){
  const total=120;let t0=Date.now(),alive=true,tm=null;
  openOver('<h1 class="h1">Nefes</h1><p class="ink2" id="bTxt">Hazırlan…</p><div class="breath" id="bCircle"><b id="bLab"></b></div><div class="num" style="font-size:28px;font-weight:700" id="bLeft">'+mmss(total)+'</div><button class="btn ghost block" data-a="overClose">Bitir</button>');
  const set=(txt,lab,scale,sec)=>{const c=$('#bCircle'),a=$('#bTxt'),b=$('#bLab');if(!c)return;c.style.transitionDuration=sec+'s';c.style.transform='scale('+scale+')';a.textContent=txt;b.textContent=lab};
  const cycle=()=>{if(!alive)return;if(Date.now()-t0>=total*1000){finish();return}
    set('Burnundan yavaşça nefes al','Al',1,4);
    tm=setTimeout(()=>{if(!alive)return;set('Tut','Tut',1,4);tm=setTimeout(()=>{if(!alive)return;set('Ağzından yavaşça ver','Ver',.62,6);tm=setTimeout(cycle,6000)},4000)},4000)};
  const iv=setInterval(()=>{const e=$('#bLeft');if(e)e.textContent=mmss(total-(Date.now()-t0)/1000)},500);
  const finish=()=>{alive=false;setTask('breathe',true,true);touch();sfx('done');toast('Nefes egzersizi tamam');closeOver();render()};
  overCleanup=()=>{alive=false;clearTimeout(tm);clearInterval(iv)};
  setTimeout(cycle,400);
}
/* onboarding */
function openOnboard(){
  const P=S.profile;
  openSheet('<h2>Hoş geldin</h2><p class="muted">Zera Day Planner, günlük rutinini, sporunu, yemeğini ve uykunu tek yerde toplar. Birkaç bilgiyi doğrula.</p><form data-f="onboard" class="gap mt"><label class="f">Adın (isteğe bağlı)<input class="in" name="name" maxlength="24" value="'+esc(P.name)+'"></label><div class="grid3"><label class="f">Boy (cm)<input class="in" name="height" inputmode="decimal" value="'+P.height+'"></label><label class="f">Kilo (kg)<input class="in" name="start" inputmode="decimal" value="'+P.startWeight+'"></label><label class="f">Hedef (kg)<input class="in" name="goal" inputmode="decimal" value="'+P.goalWeight+'"></label></div><div class="grid2"><label class="f">Uyanış<input class="in" type="time" name="wake" value="'+P.wake+'"></label><label class="f">Yatış<input class="in" type="time" name="sleep" value="'+P.sleep+'"></label></div><p class="muted" style="font-size:12.5px">Hedef kilo ilk hedeftir, sonra değiştirebilirsin. Yaşın gelişim çağında olduğu için çok hızlı kilo vermeyi hedeflemiyoruz.</p><button class="btn block" type="submit">'+ic('check',18)+'Başlayalım</button></form><div class="warnbox mt"><b>Daha önce kullandın mı?</b><p style="margin-top:4px">'+(isStandalone()?'Ana ekrandaki uygulama, Safari’deki verini göremeyebilir. ':'')+'Yedek dosyan varsa önce onu geri yükle.</p><button class="btn ghost sm mt" data-a="onbRestore">Yedeğim var, geri yükle</button></div>');
  const s=$('.sheet');if(s){s.setAttribute('aria-modal','true');s.setAttribute('aria-label','Hoş geldin')}
}
/* onboarding sonrası 3 ekranlık kısa tur */
const TOUR=[
 {ic:'home',t:'Bugün',x:'Günün görevlerini işaretle, XP topla, seriyi büyüt. Zor bir günde “kötü gün modu” 3 göreve iner.'},
 {ic:'dumb',t:'Spor ve yemek',x:'Plan her gün ne yapacağını söyler. Setlerini yaz, uygulama sonraki sefer ağırlık önerir. Yemek sekmesinde ucuz, proteinli menü var.'},
 {ic:'up',t:'Verilerin sende',x:'Her şey sadece bu telefonda durur. Haftada bir Araçlar > Yedekleme’den yedek al. Ana ekrana eklemek için Safari’de Paylaş > Ana Ekrana Ekle.'}
];
let tourI=0;
function drawTour(){const s=TOUR[tourI];setOver('<div class="step-dots">'+TOUR.map((x,i)=>'<i class="'+(i===tourI?'on':'')+'"></i>').join('')+'</div><div class="logo" style="width:84px;height:84px;border-radius:28px">'+ic(s.ic,40)+'</div><h1 class="h1">'+esc(s.t)+'</h1><p class="ink2">'+esc(s.x)+'</p><button class="btn block" data-a="tourNext">'+(tourI<TOUR.length-1?'Devam':'Başlayalım')+'</button>'+(tourI<TOUR.length-1?'<button class="btn ghost block" data-a="tourEnd">Geç</button>':''))}
function openTour(){tourI=0;openOver('');drawTour()}
/* paylaşılabilir hafta kartı */
function shareCard(){
  const k=today(),w=weekStats(k),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1350);g.addColorStop(0,'#0b57c9');g.addColorStop(.55,'#1b86ee');g.addColorStop(1,'#bfe6ff');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  for(let i=0;i<70;i++){x.globalAlpha=.25+Math.random()*.6;x.fillStyle='#fff';x.beginPath();x.arc(Math.random()*1080,Math.random()*900,Math.random()*2.6+.6,0,6.283);x.fill()}
  x.globalAlpha=.9;x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';for(const s of [[820,140],[300,330],[930,420]]){const gr=x.createLinearGradient(s[0],s[1],s[0]+190,s[1]-110);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.strokeStyle=gr;x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[0]+190,s[1]-110);x.stroke()}
  x.globalAlpha=1;x.fillStyle='#fff';x.textAlign='center';
  x.font='700 54px Sora, system-ui, sans-serif';x.fillText('Zera Day Planner',540,150);
  x.font='500 34px system-ui, sans-serif';x.fillText(fdate(weekStart(k))+' – '+fdate(addD(weekStart(k),6)),540,205);
  x.lineWidth=34;x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(540,520,200,0,6.283);x.stroke();
  x.strokeStyle='#fff';x.beginPath();x.arc(540,520,200,-Math.PI/2,-Math.PI/2+6.283*clamp(w.pct,0,1));x.stroke();
  x.font='700 120px Sora, system-ui, sans-serif';x.fillText('%'+Math.round(w.pct*100),540,555);
  x.font='500 36px system-ui, sans-serif';x.fillText('görev tamamlama',540,610);
  const rows=[['Antrenman',w.work+' gün'],['Su hedefi',w.water+' gün'],['Ortalama uyku',w.sleep!=null?f1(w.sleep)+' saat':'-'],['Odak',w.focus+' dk'],['Seri',ST.streak+' gün'],['Seviye',lvl(totalXp()).n+' · '+lvl(totalXp()).name]];
  x.textAlign='left';rows.forEach((r,i)=>{const y=800+i*86;x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.roundRect?x.roundRect(110,y-52,860,70,22):x.rect(110,y-52,860,70);x.fill();x.fillStyle='#fff';x.font='500 36px system-ui, sans-serif';x.fillText(r[0],150,y-5);x.textAlign='right';x.font='700 38px Sora, system-ui, sans-serif';x.fillText(r[1],930,y-5);x.textAlign='left'});
  x.textAlign='center';x.fillStyle='#0b3a85';x.font='600 30px system-ui, sans-serif';x.fillText('Günün senin.',540,1290);
  c.toBlob(b=>{if(b)saveFile('zera-hafta-'+k+'.png',b);else toast('Kart oluşturulamadı')},'image/png');
}

/* ========== görev işlemleri ========== */
function setTask(id,v,silent){
  const k=today(),d=dd(k);d.done=d.done||{};
  const was=!!d.done[id];if(v===was)return false;
  if(v)d.done[id]=true;else delete d.done[id];
  if(v&&!silent)ui.just=id;
  // görev ile hijyen kartı eşit kalsın
  for(const h in HYG_TASK)if(HYG_TASK[h]===id){d.hyg=d.hyg||{};d.hyg[h]=v}
  return true;
}
function armed(key,msg){
  if(ui.armed===key){ui.armed=null;clearTimeout(ui.armT);return true}
  ui.armed=key;clearTimeout(ui.armT);ui.armT=setTimeout(()=>{ui.armed=null;if(ui.tab==='tools')render()},3000);
  toast(msg||'Silmek için tekrar dokun');return false;
}
const waterCheck=(before,d)=>{if(before<S.settings.waterGoal&&d.water>=S.settings.waterGoal){toast('Su hedefi tamam! +15 XP');sfx('done');burst()}else sfx('tap')};
const markBackup=ok=>{if(ok){S.settings.lastBackup=Date.now();S.settings.backupSnooze=0;save();render()}};

/* ========== eylemler (tıklamalar) ========== */
const A={
  theme(){S.settings.theme=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';applyTheme();save();render()},
  themeSet(el){S.settings.theme=el.dataset.v;applyTheme();save();render()},
  sound(){S.settings.sound=!S.settings.sound;save();if(S.settings.sound)sfx('on');render()},
  lite(){S.settings.lite=!S.settings.lite;save();applyTheme();sky.reset();render()},
  tour(){openTour()},
  tourNext(){if(tourI<TOUR.length-1){tourI++;drawTour();sfx('tap')}else A.tourEnd()},
  tourEnd(){S.settings.tourDone=true;save();closeOver();toast('Hazırsın! İlk görevine geç')},
  onbRestore(){closeSheet();go('tools','backup')},
  loadNoteOk(){loadNote=null;render()},
  backupLater(){S.settings.backupSnooze=Date.now()+3*86400000;save();render()},
  swUpdate(){const w=ui.swWaiting;if(w){w.postMessage({type:'SKIP_WAITING'});toast('Güncelleniyor…')}},
  tab(el){go(el.dataset.v)},
  tool(el){const v=el.dataset.v;if(v==='phonedown')return openPhoneDown();if(v==='morning')return openMorning();if(v==='breathe')return openBreath();go('tools',v)},
  back(){go('tools',null)},
  task(el){
    const id=el.dataset.id,k=today(),before=pct(k),on=!done(k,id);
    const r=el.getBoundingClientRect();
    setTask(id,on);touch();
    if(on){sfx('on');burst(r.left+r.width/2,r.top+r.height/2,16);if(before<.999&&pct(k)>=.999){toast('Mükemmel gün! Tüm görevler tamam');sfx('done');burst()}}
    render();ui.just=null;
  },
  hyg(el){
    const k=today(),d=dd(k),h=el.dataset.k;d.hyg=d.hyg||{};const v=!d.hyg[h];d.hyg[h]=v;
    if(HYG_TASK[h]){d.done=d.done||{};if(v)d.done[HYG_TASK[h]]=true;else delete d.done[HYG_TASK[h]]}
    if(v){sfx('on');if(hygOK(k)&&(h==='am'||h==='pm'))toast('Diş serisi: '+hygStreak()+' gün')}else sfx('tap');
    touch();render();
  },
  quest(el){const d=dd(today());d.quests=d.quests||{};const id=el.dataset.id;d.quests[id]=!d.quests[id];if(d.quests[id]){ui.just=id;sfx('on');const r=el.getBoundingClientRect();burst(r.left+15,r.top+15,14)}touch();render();ui.just=null},
  wgoal(el){const w=S.weekly[weekStart()];const g=w&&w.goals&&w.goals[+el.dataset.i];if(!g)return;g.d=!g.d;if(g.d)sfx('on');touch();render()},
  water(el){const d=dd(today()),b=d.water||0;d.water=clamp(b+(+el.dataset.d),0,20);if(d.water>b)waterCheck(b,d);touch();render()},
  waterTo(el){const d=dd(today()),n=+el.dataset.n,b=d.water||0;d.water=n===b?n-1:n;if(d.water>b)waterCheck(b,d);touch();render()},
  goWork(){ui.wsub='today';go('work')},
  wsub(el){ui.wsub=el.dataset.v;render(true);window.scrollTo(0,0)},
  planRestart(){if(!armed('plan','Yeniden başlatmak için tekrar dokun'))return;S.planStart=today();S.deload={};S.easyOff={};touch();toast('Plan bugünden başladı. İlk gün!');ui.wsub='today';render(true)},
  goFocus(){go('tools','focus')},
  goSkills(){go('tools','skills')},
  goScreen(){go('tools','screen')},
  goBreathe(){openBreath()},
  goBackup(){go('tools','backup')},
  goWeek(){ui.gt='week';go('grow')},
  morning(){openMorning()},
  phoneDown(){openPhoneDown()},
  /* spor */
  wkType(el){const d=dd(today());d.wkType=el.dataset.t;save();render()},
  cardioKind(el){const d=dd(today());d.cardio=d.cardio||{min:0};d.cardio.kind=el.dataset.k;save();render()},
  cardio(el){const d=dd(today());d.cardio=d.cardio||{min:0,kind:'Bisiklet'};d.cardio.min=clamp((d.cardio.min||0)+(+el.dataset.d),0,240);save();render()},
  setDone(el){
    const k=today(),d=dd(k);d.sets=d.sets||{};const ex=el.dataset.ex,i=+el.dataset.n;
    const arr=d.sets[ex]=d.sets[ex]||[];arr[i]=arr[i]||{};const s=arr[i];
    if(!s.reps){toast('Önce tekrar sayısını yaz');return}
    const prev=prsOf(k)[ex];
    s.done=!s.done;
    if(s.done){
      ui.rest={end:Date.now()+restSec(k,ex)*1000};sfx('on');
      const kg=num(s.kg)||0,r=num(s.reps)||0,nm=SHORT[ex]||ex;
      if(prev){
        if(ex==='plank'||ex==='push'){if(r>prev.maxR){toast('Yeni rekor: '+nm+' '+r+(ex==='plank'?' sn':' tekrar'));sfx('lvl');burst()}}
        else if(kg>prev.kg){toast('Yeni rekor: '+nm+' '+f1(kg)+' kg');sfx('lvl');burst()}
      }
    }
    save();render();
  },
  addSet(el){const d=dd(today());d.sets=d.sets||{};const a=d.sets[el.dataset.ex]=d.sets[el.dataset.ex]||[];const shown=Math.max(+el.dataset.n||0,a.length);if(shown>=8){toast('En fazla 8 set');return}for(let i=0;i<shown;i++)a[i]=a[i]||{};a.push({});save();render()},
  form(el){const d=dd(today());d.form=d.form||{};const ex=el.dataset.ex,v=el.dataset.v;if(d.form[ex]===v)delete d.form[ex];else{d.form[ex]=v;if(v==='pain')toast('Ağrı varsa bu hareketi bugün bırak. Sürerse doktora git.')}save();render()},
  routine(el){const r=ROUTINES[el.dataset.v];if(r)openRoutine(r)},
  ivStart(){const pc=cardioFor(today());openRoutine(ivRoutine((pc&&pc.iv)||IV6))},
  rtPause(){if(!RT)return;if(RT.paused){RT.pausedMs+=Date.now()-RT.paused;RT.paused=null}else RT.paused=Date.now();drawRoutine()},
  rtSkip(){if(!RT)return;const p=rtPos();RT.t0-=p.left*1000;rtTick();drawRoutine()},
  rtPrev(){if(!RT)return;const p=rtPos(),segs=RT.def.segs;let i=Math.min(p.i,segs.length-1);if(p.e-p.start<2&&i>0)i--;let st=0;for(let j=0;j<i;j++)st+=segs[j].s;RT.t0=rtNow()-RT.pausedMs-st*1000;RT.last=-1;drawRoutine()},
  rtStop(){rtFinish(false)},
  deload(el){const m=+el.dataset.m;if(S.deload[m])delete S.deload[m];else S.deload[m]=true;touch();toast(S.deload[m]?'Bu hafta hafif hafta':'Normal haftaya dönüldü');render()},
  easyOff(el){S.easyOff[el.dataset.k]=true;touch();render()},
  moveDay(el){
    const from=el.dataset.k,k=today();if(!isDate(from))return;
    let to=addD(from,1);if(to<k)to=k;
    const src=planInfo(from);if(!src||src.type==='R')return;
    if(done(to,'workout')){toast('O günün antrenmanı zaten yapılmış');return}
    const t=dd(to);if(t.movedFrom){toast('O güne zaten bir antrenman taşındı');return}
    const orig=WKI[wkType(to)].n;
    t.wkType=src.type;t.movedFrom=from;dd(from).movedTo=to;touch();
    toast(fdate(from)+' antrenmanı '+(to===k?'bugüne':fdate(to)+' gününe')+' taşındı'+(orig!==WKI[src.type].n?' ('+orig+' yerine)':''));render();
  },
  unmove(){const k=today(),d=dd(k),from=d.movedFrom;if(!from)return;delete d.movedFrom;delete d.wkType;if(S.days[from])delete S.days[from].movedTo;touch();render()},
  async stepsPaste(){
    try{const t=await navigator.clipboard.readText();const n=parseInt(String(t).replace(/[^\d]/g,''),10);
      if(!isFinite(n)||n<=0||n>200000){toast('Panoda adım sayısı bulunamadı');return}
      dd(today()).steps=n;save();toast('Adım: '+n);render();
    }catch(e){toast('Panoya erişilemedi. Sayıyı elle yaz.')}
  },
  wkFinish(){
    const k=today(),d=rd(k),w=WKI[wkType(k)];
    if(done(k,'workout')){toast('Bugünün antrenmanı zaten tamam');return}
    if(!w.rest&&!w.cardio){const any=d.sets&&Object.values(d.sets).some(a=>a.some(s=>s&&s.done));if(!any){toast('Önce en az bir seti bitir');return}}
    if(w.cardio&&!((d.cardio&&d.cardio.min)>0)){toast('Önce süreyi gir');return}
    setTask('workout',true,true);touch();sfx('done');burst();toast(w.rest?'İyi dinlen!':'Antrenman tamam, sağlam iş!');render();
  },
  restCancel(){ui.rest=null;tick()},
  /* yemek */
  menuMode(el){ui.menuAll=el.dataset.v==='1';render()},
  cheat(){const d=dd(today());d.cheat=!d.cheat;if(d.cheat&&cheatUsed(today())>1)toast('Bu hafta hakkını zaten kullanmıştın');save();render()},
  shopTick(el){const it=S.shop[+el.dataset.n];if(!it)return;it.d=!it.d;save();render()},
  shopDel(el){S.shop.splice(+el.dataset.n,1);save();render()},
  shopClear(){S.shop=S.shop.filter(x=>!x.d);save();render()},
  pantry(el){const v=el.dataset.v,a=S.pantry;const i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);save();render()},
  ateCheck(){render()},
  photoDel(el){const id=el.dataset.id;if(!armed('ph'+id))return;S.photos=S.photos.filter(p=>p.id!==id);delete PH[id];idb.del(id).catch(()=>{});touch();render()},
  /* gelişim */
  gt(el){ui.gt=el.dataset.v;render(true)},
  metric(el){ui.metric=el.dataset.v;render()},
  measureDel(el){const d=el.dataset.d;if(!armed('m'+d))return;S.measures=S.measures.filter(x=>x.d!==d);touch();render()},
  mood(el){const d=dd(today());d.mood=d.mood||{};d.mood.v=+el.dataset.v;sfx('tap');save();render()},
  courage(){const wk=weekStart();const c=S.courage[wk]=S.courage[wk]||{};c.done=!c.done;if(c.done){sfx('done');burst();toast('Cesaret görevi tamam! +60 XP')}touch();render()},
  shareCard(){shareCard()},
  /* araçlar */
  fMode(el){ui.fMode=+el.dataset.v;render()},
  fStart(){startFocus()},
  fPause(){const f=ui.focus;f.left=Math.max(0,(f.end-Date.now())/1000);f.running=false;releaseWl();render()},
  fResume(){const f=ui.focus;f.end=Date.now()+f.left*1000;f.running=true;render()},
  fReset(){ui.focus=null;releaseWl();render()},
  alarmOn(el){S.alarms=S.alarms||{};const o=S.alarms[el.dataset.id]=S.alarms[el.dataset.id]||{};o.on=o.on===false;save();render()},
  icsSave(){saveFile('zera-day-planner-alarmlar.ics',buildIcs(),'text/calendar;charset=utf-8','download')},
  icsShare(){saveFile('zera-day-planner-alarmlar.ics',buildIcs(),'text/calendar;charset=utf-8','share')},
  icsCopy(){copyText(buildIcs())},
  bkPhotos(){ui.bkPhotos=ui.bkPhotos===false;render()},
  bkSave(){saveFile('zera-day-planner-yedek-'+today()+'.json',exportData(ui.bkPhotos!==false),'application/json','download').then(markBackup)},
  bkShare(){saveFile('zera-day-planner-yedek-'+today()+'.json',exportData(ui.bkPhotos!==false),'application/json','share').then(markBackup)},
  bkCopy(){copyText(exportData(false)).then(markBackup)},
  impPaste(){parseImport(($('#impTxt')||{}).value||'')},
  impCancel(){ui.imp=null;render()},
  impApply(){
    const im=ui.imp;if(!im)return;
    // geri dönüş için şu anki veriyi (fotoğrafsız) sakla; fotoğraflar IndexedDB'de kalır
    try{localStorage.setItem(UNDO_KEY,JSON.stringify(S))}catch(e){}
    S=im.data;
    for(const id in im.photos){PH[id]=im.photos[id];idb.put(id,im.photos[id]).catch(()=>{})}
    ui.imp=null;flush();ST=calcStats();lastLevel=lvl(totalXp()).n;applyTheme();sky.reset();toast('Yedek geri yüklendi');go('today');
  },
  impUndo(){
    if(!armed('undo','Önceki veriye dönmek için tekrar dokun'))return render();
    let r=null;try{r=localStorage.getItem(UNDO_KEY)}catch(e){}
    if(!r){toast('Saklı veri bulunamadı');return}
    try{S=normalize(JSON.parse(r));localStorage.removeItem(UNDO_KEY)}catch(e){toast('Saklı veri okunamadı');return}
    flush();ST=calcStats();lastLevel=lvl(totalXp()).n;applyTheme();toast('Önceki veriye dönüldü');go('today');
  },

  noteDel(el){const id=el.dataset.id;if(!armed('n'+id))return;S.notes=S.notes.filter(n=>n.id!==id);save();render()},
  rewardBuy(el){const r=S.rewards.find(x=>x.id===el.dataset.id);if(!r||availXp()<r.c)return;S.spent+=r.c;S.redeemed.push({n:r.n,d:today()});sfx('done');burst();toast('Ödül alındı: '+r.n);touch();render()},
  rewardDel(el){const id=el.dataset.id;if(!armed('r'+id))return;S.rewards=S.rewards.filter(x=>x.id!==id);save();render()},
  scr(el){const d=dd(today());d.screen=d.screen||{tik:0,game:0};const k=el.dataset.k;d.screen[k]=clamp((d.screen[k]||0)+(+el.dataset.d),0,900);save();render()},
  skl(el){const d=dd(today()),k=el.dataset.k;d[k]=clamp((d[k]||0)+(+el.dataset.d),0,900);if(k==='read'&&d.read>=S.settings.readGoal&&!done(today(),'read')){setTask('read',true,true);toast('Okuma hedefi tamam!');sfx('done')}touch();render()},
  resetAll(){
    if(!armed('reset'))return;
    try{localStorage.removeItem(KEY)}catch(e){}
    for(const id of Object.keys(PH)){idb.del(id).catch(()=>{});delete PH[id]}
    S=DEF();S.alarms={};flush();ST=calcStats();lastLevel=1;applyTheme();go('today');toast('Her şey sıfırlandı');setTimeout(openOnboard,600);
  },
  meal(el){const d=dd(today());d.meals=d.meals||{};const m=d.meals[el.dataset.m]=d.meals[el.dataset.m]||{};m[el.dataset.t]=!m[el.dataset.t];sfx('tap');save();render()},
  softOn(){dd(today()).soft=true;touch();toast('Kötü gün modu açık. Bugün 3 şey yeter.');render()},
  softOff(){dd(today()).soft=false;touch();render()},
  fullMode(){S.settings.starter=false;touch();sfx('done');burst();toast('Tam programa geçtin!');render()},
  starterLater(){S.settings.starterSnooze=Date.now()+7*86400000;save();render()},
  progMode(el){S.settings.starter=el.dataset.v==='starter';touch();render()},
  goPhoto(){ui.gt='photo';go('grow')},
  goRoad(){ui.gt='road';go('grow')},
  copyWeek(){copyText(weekMessage())},
  /* katmanlar */
  overClose(){closeOver();render()},
  mwStart(){mw.end=Date.now()+MSTEPS[mw.i].timer*1000;drawMorning()},
  mwNext(){
    const s=MSTEPS[mw.i];if(s.ok)s.ok();touch();sfx('tap');mw.end=0;
    if(s.last){closeOver();burst();toast('Günaydın! Harika başladın');render();return}
    mw.i++;drawMorning();render();
  },
  pdTick(el){const id=el.dataset.id;setTask(id,!done(today(),id),true);touch();sfx('on');if(overEl&&overEl._redraw)overEl._redraw();render()},
  pdBye(){setTask('phonedown',true,true);touch();closeOver();sfx('done');toast('İyi geceler, yarın görüşürüz');render()},
  pdLater(){dd(today()).pdShown=false;ui.pdSnooze=Date.now()+600000;save();closeOver()}
};

/* ========== girişler (yazı alanları) ========== */
const I={
  set(el){const d=dd(today());d.sets=d.sets||{};const ex=el.dataset.ex,i=+el.dataset.n;const a=d.sets[ex]=d.sets[ex]||[];a[i]=a[i]||{};a[i][el.dataset.f]=el.value;save()},
  shopPrice(el){S.shop[+el.dataset.n].p=el.value;const t=S.shop.reduce((a,x)=>a+(num(x.p)||0),0);const e=$('#shopTot');if(e)e.textContent=Math.round(t)+' ₺';save()},
  async photo(el){
    const f=el.files&&el.files[0];if(!f)return;const kind=el.dataset.kind;
    try{
      const url=await shrink(f);const id='p'+Date.now();
      S.photos.push({id,d:today(),kind});PH[id]=url;
      try{await idb.put(id,url)}catch(e){toast('Fotoğraf kalıcı kaydedilemedi')}
      touch();render();toast('Fotoğraf eklendi');
    }catch(e){toast('Fotoğraf okunamadı')}
    try{el.value=''}catch(e){}
  },
  cmp(el){const c=$('#cmp');if(c)c.style.setProperty('--p',el.value+'%')},
  cmpA(el){ui.cmpA=el.value;render()},
  cmpB(el){ui.cmpB=el.value;render()},
  moodNote(el){const d=dd(today());d.mood=d.mood||{};d.mood.note=el.value;save()},
  wgoalText(el){const wk=weekStart();const w=S.weekly[wk]=S.weekly[wk]||{goals:[{t:'',d:false},{t:'',d:false},{t:'',d:false}]};w.goals[+el.dataset.n].t=el.value;save()},
  steps(el){const d=dd(today());d.steps=Math.max(0,Math.round(num(el.value)||0));save();const b=$('#stepBar');if(b)b.style.width=Math.round(clamp(d.steps/(+el.dataset.goal||8000),0,1)*100)+'%'},
  pledge(el){const wk=weekStart();const w=S.weekly[wk]=S.weekly[wk]||{goals:[{t:'',d:false},{t:'',d:false},{t:'',d:false}]};w.pledge=el.value;save()},
  cfg(el){
    const path=el.dataset.k.split('.'),t=el.dataset.t;let v=el.value;
    const RANGE={height:[100,230],startWeight:[30,300],goalWeight:[30,300],waterGoal:[1,20],limTik:[0,900],limGame:[0,900],readGoal:[0,600]};
    if(t==='num'){v=num(v);if(v==null){if(path[1]==='goalWeight'&&el.value.trim()===''){S[path[0]][path[1]]=null;save()}return}const rg=RANGE[path[1]];if(rg&&(v<rg[0]||v>rg[1]))return;if(path[1]==='waterGoal')v=Math.round(v)}
    if(t==='time'&&!TRX.test(v))return;
    S[path[0]][path[1]]=t==='text'?v.slice(0,24):v;save();
  },
  alarmT(el){if(!TRX.test(el.value))return;S.alarms=S.alarms||{};const o=S.alarms[el.dataset.id]=S.alarms[el.dataset.id]||{};o.t=el.value;save()},
  ate(el){dd(today()).ate=el.value.slice(0,400);save()},
  scrSet(el){const d=dd(today());d.screen=d.screen||{tik:0,game:0};d.screen[el.dataset.k]=clamp(Math.round(num(el.value)||0),0,1440);save()},
  impFile(el){
    const f=el.files&&el.files[0];if(!f)return;
    if(f.size>200*1048576){toast('Dosya çok büyük');return}
    const r=new FileReader();r.onload=()=>parseImport(String(r.result));r.onerror=()=>toast('Dosya okunamadı');r.readAsText(f);
    try{el.value=''}catch(e){}
  }
};

/* ========== formlar ========== */
const F={
  measure(f,fd){
    let d=String(fd.get('d')||today());if(!isDate(d)||d>today())d=today();
    const m={d};let any=false;
    for(const k of Object.keys(METRICS)){const v=num(fd.get(k));if(v!=null&&v>0&&v<400){m[k]=v;any=true}}
    if(!any){toast('En az bir değer gir');return}
    const ex=S.measures.find(x=>x.d===d);if(ex)Object.assign(ex,m);else S.measures.push(m);
    touch();sfx('done');toast('Ölçü kaydedildi, +20 XP');render();
  },
  sleep(f,fd){
    const bed=fd.get('bed'),wake=fd.get('wake');if(!TRX.test(bed||'')||!TRX.test(wake||'')){toast('İki saati de gir');return}
    dd(today()).sleep={bed,wake};touch();toast('Uyku kaydedildi: '+f1(hrs(bed,wake))+' saat');render();
  },
  shopAdd(f,fd){const n=String(fd.get('n')||'').trim();if(!n)return;shopList().push({id:'s'+Date.now(),n,d:false,p:''});save();render()},
  note(f,fd){const t=String(fd.get('t')||'').trim();if(!t)return;S.notes.push({id:'n'+Date.now(),d:today(),t});save();toast('Not kaydedildi');render()},
  reward(f,fd){const n=String(fd.get('n')||'').trim(),c=Math.round(num(fd.get('c'))||0);if(!n||c<=0){toast('Ad ve puan gir');return}S.rewards.push({id:'r'+Date.now(),n,c});save();render()},
  onboard(f,fd){
    const P=S.profile;P.name=String(fd.get('name')||'').trim().slice(0,24);
    const h=num(fd.get('height')),s=num(fd.get('start')),g=num(fd.get('goal'));
    if(h&&h>=100&&h<=230)P.height=h;if(s&&s>=30&&s<=300)P.startWeight=s;if(g&&g>=30&&g<=300)P.goalWeight=g;
    if(TRX.test(fd.get('wake')||''))P.wake=fd.get('wake');if(TRX.test(fd.get('sleep')||''))P.sleep=fd.get('sleep');
    P.onboarded=true;closeSheet();touch();sfx('done');burst();render();
    if(!S.settings.tourDone)setTimeout(openTour,500);else toast('Hazırsın! İlk görevine geç');
  }
};

/* ========== ekranı çiz ========== */
function drawTop(){
  const k=today(),dk=document.documentElement.getAttribute('data-theme')==='dark';
  $('#top').innerHTML='<div class="brand"><span class="logo" aria-hidden="true">Z</span><div><b>Zera Day Planner</b><small>'+fdow(k)+', '+fdate(k)+'</small></div></div><div class="top-r"><button class="icb" data-a="theme" aria-label="'+(dk?'Açık temaya geç':'Koyu temaya geç')+'">'+ic(dk?'sun':'moon',20)+'</button><button class="icb" data-a="sound" aria-label="'+(S.settings.sound?'Sesleri kapat':'Sesleri aç')+'">'+ic(S.settings.sound?'vol':'mute',20)+'</button></div>';
}
function buildTabs(){
  const T=[['today','home','Bugün'],['work','dumb','Spor'],['food','fork','Yemek'],['grow','chart','Gelişim'],['tools','grid','Araçlar']];
  $('#tabs').innerHTML=T.map(t=>'<button class="tab" data-a="tab" data-v="'+t[0]+'" aria-label="'+t[2]+'">'+ic(t[1],22)+'<span>'+t[2]+'</span></button>').join('');
}
function render(anim){
  drawTop();
  $$('#tabs .tab').forEach(b=>{const on=b.dataset.v===ui.tab;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const v=$('#view');v.innerHTML=VIEWS[ui.tab]();
  if(anim&&!S.settings.lite&&!reduce){[...v.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,8)));v.classList.remove('enter');void v.offsetWidth;v.classList.add('enter')}
  else v.classList.remove('enter');
  // odaktaki input yeniden çizimle silindiyse "klavye açık" durumu takılı kalmasın
  kbdCheck();
  animRings();tick();
}
function go(tab,tool){ui.tab=tab;ui.tool=tool||null;ui.imp=null;render(true);window.scrollTo(0,0)}
const isTyping=()=>{const a=document.activeElement;return !!(a&&(a.tagName==='TEXTAREA'||a.tagName==='SELECT'||(a.tagName==='INPUT'&&!['checkbox','radio','range','file','button'].includes(a.type))))};

/* ========== saniyelik döngü ========== */
function tick(){
  const now=Date.now(),k=today();
  // gün değişimi: gece yarısı geçince (veya sayfa uykudan dönünce) ekran yeni güne geçer; yazı yazılıyorsa bitene kadar bekler
  if(ui.day!==k&&!isTyping()){const first=ui.day==null;ui.day=k;if(!first){ST=calcStats();lastLevel=lvl(totalXp()).n;render();return}}
  if(ui.focus&&ui.focus.running&&ui.focus.end<=now){finishFocus();return}
  if(ui.rest&&ui.rest.end<=now){ui.rest=null;sfx('tick');toast('Dinlenme bitti, sıradaki sete geç')}
  const p=$('#pill'),onFocus=ui.tab==='tools'&&ui.tool==='focus';
  if(ui.focus&&!onFocus){const left=ui.focus.running?(ui.focus.end-now)/1000:ui.focus.left;p.hidden=false;p.innerHTML=ic('timer',16)+mmss(left);p.dataset.a='goFocus';p.setAttribute('aria-label','Odak sayacı, '+mmss(left)+' kaldı')}
  else if(ui.rest){p.hidden=false;p.innerHTML=ic('dumb',16)+'Dinlen '+mmss((ui.rest.end-now)/1000);p.dataset.a='restCancel';p.setAttribute('aria-label','Dinlenme sayacı. Kapatmak için dokun')}
  else p.hidden=true;
  if(ui.focus&&onFocus){const left=ui.focus.running?Math.max(0,(ui.focus.end-now)/1000):ui.focus.left;const e=$('#ftime');if(e){e.textContent=mmss(left);const r=$('.bigring .ring-fg');if(r)r.style.strokeDashoffset=CIRC*(left/ui.focus.dur)}}
  const mt=$('#mwT');if(mt&&mw.end){const left=(mw.end-now)/1000;mt.textContent=mmss(left);if(left<=0){mw.end=0;sfx('done');toast('Süre doldu')}}
  // telefonu bırak ekranı: yatıştan 1 saat önce başlayıp 3 saat içinde, sadece uygulama açıkken
  const pt=tmin(phoneTime()),nm=nowMin();
  if(!document.hidden&&!overEl&&!sheetEl&&nm>=pt&&nm-pt<180&&!done(k,'phonedown')&&!rd(k).pdShown&&now>(ui.pdSnooze||0)&&S.profile.onboarded)openPhoneDown();
}

/* ========== olaylar ========== */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const f=A[el.dataset.a];if(f)f(el,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const h=F[f.dataset.f];if(h)h(f,new FormData(f))});
function onInput(e){
  const el=e.target.closest?e.target.closest('[data-i]'):null;if(!el)return;
  const wantsChange=el.tagName==='SELECT'||el.type==='file';
  if((e.type==='change')!==wantsChange)return;
  const h=I[el.dataset.i];if(h)h(el,e);
}
document.addEventListener('input',onInput);
document.addEventListener('change',onInput);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
addEventListener('pageshow',()=>tick());
addEventListener('focus',()=>tick());
// iOS klavyesi açıkken alt sekme çubuğu içeriği kapatmasın
// klavye gerçekten açıksa (görünür alan belirgin küçüldüyse) gizle; masaüstünde/klavyesiz odakta sekme çubuğu kalır
function kbdCheck(){const vv=window.visualViewport;const open=!!(vv&&isTyping()&&innerHeight-vv.height>150);document.body.classList.toggle('kbd',open)}
if(window.visualViewport)visualViewport.addEventListener('resize',kbdCheck);
document.addEventListener('focusin',()=>setTimeout(kbdCheck,350));
document.addEventListener('focusout',()=>{setTimeout(()=>{kbdCheck();if(ui.day!==today())tick()},120)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sheetEl&&S.profile.onboarded)closeSheet();else if(overEl&&!RT)A.overClose()}});
/* Kısayollar ile adım: adres sonuna #adim=1234 (adres çubuğundaki # sonrası sunucuya gitmez) */
function readHash(){
  const m=/(?:^|[#&])adim=(\d{1,6})(?:&|$)/.exec(location.hash||'');
  if(!m)return;
  const n=+m[1];if(n>0){dd(today()).steps=n;save();setTimeout(()=>toast('Adım alındı: '+n),300)}
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
}
addEventListener('hashchange',()=>{readHash();render()});

/* ========== başlat ========== */
applyTheme();
if(sysDark.addEventListener)sysDark.addEventListener('change',()=>{if(S.settings.theme==='system'){applyTheme();render()}});
sizeFx();startSky();
readHash();
ST=calcStats();lastLevel=lvl(totalXp()).n;
ui.day=today();
buildTabs();render(true);
setInterval(tick,1000);
idb.open().then(()=>idb.all()).then(o=>{for(const id in o)if(safeImg(o[id]))PH[id]=o[id];if(Object.keys(o).length)render()}).catch(()=>{});
if(!S.profile.onboarded)setTimeout(openOnboard,reduce?200:1800);
// iOS depolamayı silmesin diye kalıcı depolama iste (destek varsa; Safari kendi kararını verir)
try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>p||navigator.storage.persist()).then(p=>{ui.persist=!!p}).catch(()=>{})}}catch(e){}
// düşük pil (sadece destekleyen tarayıcılar; iPhone Safari bu bilgiyi vermez): hafif yıldızlar
try{if(navigator.getBattery)navigator.getBattery().then(b=>{const f=()=>{const lp=!b.charging&&b.level<=.2;if(lp!==!!ui.lowPower){ui.lowPower=lp;sky.reset()}};f();b.addEventListener('levelchange',f);b.addEventListener('chargingchange',f)}).catch(()=>{})}catch(e){}
// service worker: çevrimdışı çalışma ve güncelleme
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  addEventListener('load',()=>{
    navigator.serviceWorker.register('sw.js').then(reg=>{
      const ready=w=>{ui.swWaiting=w;if(ui.tab==='today')render()};
      if(reg.waiting&&navigator.serviceWorker.controller)ready(reg.waiting);
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready(w)})});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
    }).catch(()=>{});
    let reloading=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!ui.swWaiting)return;reloading=true;flush();location.reload()});
  });
}
// test kancası: sadece localStorage 'zdp.debug' = '1' ise (otomatik testler için)
try{if(localStorage.getItem('zdp.debug')==='1')window.__zdp={S:()=>S,planInfo,dayDiff,addD,normalize,buildIcs,exportData,tasksFor,today,render,parseImport,suggest,WKI,exFor,prsOf,rtPos:()=>RT&&rtPos(),hygStreak,sleepSummary,ateTips}}catch(e){}
})();
