// Локација, доктор, продавници и ѓубре. Работи во прелистувачот; локацијата се чува само на уредот.
const Okolu=(()=>{
const pad=n=>String(n).padStart(2,'0'),DAY=864e5;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
// Австриски празници
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,g=(8*b+13)/25|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+19*l)/433|0,mo=(h+l-7*m+90)/25|0;return new Date(y,mo-1,(h+l-7*m+33*mo+19)%32)};
const holiday=d=>{if(['01-01','01-06','05-01','08-15','10-26','11-01','12-08','12-25','12-26'].includes(iso(d).slice(5)))return true;const e=easter(d.getFullYear());return[1,39,50,60].some(n=>iso(plus(e,n))===iso(d))};
// opening_hours од OpenStreetMap: денови, часови, PH, off, 24/7. Сè друго враќа null.
const DN=['Su','Mo','Tu','We','Th','Fr','Sa'];
const parse=s=>{if(!s)return null;s=s.trim();if(/^24\/7$/.test(s))return{all:true};
 const w={},src={};
 for(const rule of s.split(';')){if(!rule.trim())continue;
  const re=/((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?[\s,:]*)*)(off|closed|(?:\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}[\s,]*)+)/g;
  let m,last=0;const fresh=new Set();
  while((m=re.exec(rule))){if(/[^\s,]/.test(rule.slice(last,m.index)))return null;last=re.lastIndex;
   let ds=[];for(const p of m[1].match(/(Mo|Tu|We|Th|Fr|Sa|Su|PH)(\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su))?/g)||[]){const[a,b]=p.split('-').map(z=>z.trim());if(!b)ds.push(a);else for(let k=DN.indexOf(a);;k=(k+1)%7){ds.push(DN[k]);if(DN[k]===b)break}}
   if(!ds.length)ds=[...DN];
   const off=/off|closed/.test(m[2]),t=off?[]:[...m[2].matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)].map(q=>{const a=+q[1]*60+ +q[2];let b=+q[3]*60+ +q[4];if(b<=a)b+=1440;return[a,b]}),id=ds.join();
   for(const d of ds){if(off)w[d]=[];else if(w[d]&&(fresh.has(d)||src[d]===id))w[d]=w[d].concat(t);else w[d]=t;src[d]=id;fresh.add(d)}}
  if(!last||/[^\s,]/.test(rule.slice(last)))return null}
 return{w}};
// Интервали за еден ден; продавници без правило за празник се сметаат за затворени на празник
const spans=(h,d,kind)=>{if(h.ex&&h.ex[iso(d)])return h.ex[iso(d)];if(h.all)return[[0,1440]];const ph=holiday(d);if(ph&&h.w.PH)return h.w.PH;if(ph&&kind!=='fuel'&&kind!=='pool')return[];return h.w[DN[d.getDay()]]||[]};
const status=(h,t,kind)=>{if(!h||h.end&&iso(t)>h.end)return{s:'?'};if(h.all)return{s:'open',all:true};
 const base=day0(t),at=(d,m)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,m);const L=[];
 for(let n=-1;n<8;n++){const d=plus(base,n);for(const[a,b]of spans(h,d,kind))L.push([at(d,a),at(d,b)])}
 L.sort((p,q)=>p[0]-q[0]);const M=[];for(const[a,b]of L){const z=M[M.length-1];if(z&&a<=z[1])z[1]=new Date(Math.max(z[1],b));else M.push([a,b])}
 const now=M.find(([a,b])=>a<=t&&t<b);if(now)return{s:'open',till:now[1]};const nx=M.find(([a])=>a>t);
 return{s:'closed',from:nx?.[0],hol:holiday(t)&&!h.w.PH&&kind!=='fuel'&&kind!=='pool'}};
// Дежурство на матични доктори, покраина Salzburg (notdienst141.at)
const duty=t=>{const f=d=>{const w=d.getDay();return holiday(d)||w===0||w===6?7:w===5?17:19},h=t.getHours()+t.getMinutes()/60;
 if(h>=f(t)&&h<23)return{on:true};if(h>=23||h<7)return{night:true};return{from:f(t)}};
// Müllabfuhrplan на општина Filzmoos, 2027 (и крајот на 2026)
const Y=(y,s)=>s.split(' ').map(z=>{const[d,m]=z.split('.');return`${y}-${pad(m)}-${pad(d)}`});
const PLAN={rest:Y(2027,'2.1 15.1 29.1 12.2 26.2 12.3 26.3 9.4 23.4 8.5 21.5 4.6 18.6 2.7 16.7 30.7 13.8 27.8 10.9 24.9 8.10 22.10 5.11 19.11 3.12 17.12 31.12'),
 bio:Y(2026,'30.12').concat(Y(2027,'13.1 27.1 10.2 24.2 10.3 24.3 7.4 21.4 5.5 19.5 2.6 9.6 16.6 23.6 30.6 7.7 14.7 21.7 28.7 4.8 11.8 18.8 25.8 8.9 22.9 6.10 20.10 3.11 17.11 1.12 15.12 29.12')),
 yellow:Y(2027,'22.1 19.2 19.3 16.4 14.5 11.6 9.7 6.8 3.9 1.10 29.10 26.11 24.12')};
if(typeof document==='undefined')return{parse,status,holiday,duty,PLAN,iso};

const L={
mk:{tabs:['Ски','Доктор','Маркет','Базени','Општина','Листа'],heads:['','Доктор','Продавници','Базени и спа','Општина'],news:'Вести',events:'Настани',board:'Огласна табла',tr:'Преведи',allnews:'Сите вести на страницата на општината',untill:'до',road:'Пат затворен',roadn:'Провери го патот во Google Maps. Минутите на страницата не го земаат тоа предвид.',dut:'Дежурен доктор тој ден',special:'Посебни часови (општина)',osrc:'Извор: општина Filzmoos, истите информации што се во GEM2GO.',kids:'Базени за деца',spa:'Спа за возрасни',more:'Други бањи и базени',web:'Страница',pnote:'Часовите се од официјалните страници за зима 2026/27. Влезот и касата затвораат порано. Пред празник провери.',days:['недела','понеделник','вторник','среда','четврток','петок','сабота'],loc:'Локација',addr:'Адреса или место',find:'Најди',gps:'Мојата локација',def:'Врати на Filzmoos',priv:'Локацијата се чува само на овој уред. За пребарување и патишта се праќа до Photon, OSRM и OpenStreetMap.',nores:'Не најдов таква адреса.',gpserr:'Не добив локација. Дозволи пристап до локација или внеси адреса.',wait:'Барам…',now:'Сега',when:'Кога',
 open:'Отворено',till:'до',closed:'Затворено',opens:'отвора',unk:'Работно време непознато',hol:'празник',allday:'24 часа',today:'денес',tom:'утре',min:'мин',km:'км',call:'Јави се',err:'Податоците не се вчитаа.',retry:'Пробај пак',osm:'Работните часови се од OpenStreetMap и може да се застарени. На празник провери пред да тргнеш.',none:'Нема ништо во близина.',
 doc:'Доктори',hosp:'Болница со итна служба',ph:'Аптеки',e144:'Опасност по живот',e141:'Дежурен доктор',e1450:'Здравствен совет',on:'Дежурен доктор има сега, до 23:00.',on2:'Прво јави се на 141. Таму ќе ти кажат кој доктор е дежурен најблиску.',night:'Навечер од 23:00 до 07:00 дежурството е само телефонски, на 141.',from:h=>`Дежурството почнува во ${h}:00. Дотогаш оди кај отворен доктор.`,other:'Часовите за дежурен доктор се различни по покраина. Јави се на 141 или 1450.',abroad:'За итен случај јави се на 112. Дежурните доктори ги знаеме само за Австрија.',phduty:'Дежурна аптека: јави се на 1455',
 shops:'Маркети',fuel:'Бензински',allshut:'Маркетите се затворени. Отворени бензински:',nofuel:'Не најдов бензинска со потврдено работно време.',
 waste:'Ѓубре',rest:'Restmüll',bio:'Biomüll',yellow:'Gelber Sack',out:'Изнеси ја кантата најдоцна до 05:00 на тој ден.',next:'Следни термини',ind:n=>n===0?'денес':n===1?'утре':`за ${n} дена`,src:'Официјален календар на Filzmoos',nodate:'Нема внесени термини. Провери на официјалниот календар.',own:c=>`За ${c} немам календар. Внеси го следниот датум за Restmüll и ќе ги пресметам другите.`,date:'Следен датум',every:'На колку недели',save:'Зачувај',look:'Побарај го календарот',yours:'Според датумот што го внесе. Околу празници терминот може да се помести.'},
en:{tabs:['Ski','Doctor','Shops','Pools','Village','List'],heads:['','Doctor','Shops','Pools and spa','Village'],news:'News',events:'Events',board:'Notice board',tr:'Translate',allnews:'All news on the municipality site',untill:'until',road:'Road closed',roadn:'Check the route in Google Maps. The minutes on this page do not account for it.',dut:'Doctor on duty that day',special:'Special hours (municipality)',osrc:'Source: Filzmoos municipality, the same information as in GEM2GO.',kids:'Pools for kids',spa:'Spa for adults',more:'Other baths and pools',web:'Website',pnote:'Hours come from the official sites for winter 2026/27. Last entry is earlier. Check before public holidays.',days:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],loc:'Location',addr:'Address or place',find:'Find',gps:'My location',def:'Back to Filzmoos',priv:'Your location is kept only on this device. Searches and routes are sent to Photon, OSRM and OpenStreetMap.',nores:'No such address found.',gpserr:'Could not get your location. Allow location access or enter an address.',wait:'Searching…',now:'Now',when:'When',
 open:'Open',till:'until',closed:'Closed',opens:'opens',unk:'Opening hours unknown',hol:'public holiday',allday:'24 hours',today:'today',tom:'tomorrow',min:'min',km:'km',call:'Call',err:'The data did not load.',retry:'Try again',osm:'Opening hours come from OpenStreetMap and may be out of date. On public holidays, check before you go.',none:'Nothing nearby.',
 doc:'Doctors',hosp:'Hospital with emergency care',ph:'Pharmacies',e144:'Life-threatening',e141:'Doctor on duty',e1450:'Health advice',on:'A doctor is on duty now, until 23:00.',on2:'Call 141 first. They tell you which doctor on duty is nearest.',night:'From 23:00 to 07:00 the duty service is by phone only, on 141.',from:h=>`The duty service starts at ${h}:00. Until then, see an open practice.`,other:'Duty hours differ by province. Call 141 or 1450.',abroad:'In an emergency call 112. Duty doctors are only covered for Austria.',phduty:'Pharmacy on duty: call 1455',
 shops:'Supermarkets',fuel:'Petrol stations',allshut:'Supermarkets are closed. Open petrol stations:',nofuel:'No petrol station with confirmed hours found.',
 waste:'Waste',rest:'Residual waste (Restmüll)',bio:'Organic waste (Biomüll)',yellow:'Yellow bag (Gelber Sack)',out:'Put the bin out by 05:00 on that day.',next:'Next dates',ind:n=>n===0?'today':n===1?'tomorrow':`in ${n} days`,src:'Official Filzmoos calendar',nodate:'No dates stored. Check the official calendar.',own:c=>`No calendar for ${c}. Enter the next Restmüll date and the rest will be worked out.`,date:'Next date',every:'Every how many weeks',save:'Save',look:'Search for the calendar',yours:'Based on the date you entered. Around public holidays it may move.'},
sk:{tabs:['Lyže','Lekár','Obchod','Bazény','Obec','Zoznam'],heads:['','Lekár','Obchody','Bazény a spa','Obec'],news:'Správy',events:'Podujatia',board:'Úradná tabuľa',tr:'Preložiť',allnews:'Všetky správy na stránke obce',untill:'do',road:'Cesta uzavretá',roadn:'Overte si trasu v Google Maps. Minúty na tejto stránke s tým nepočítajú.',dut:'Lekár v službe v daný deň',special:'Osobitné hodiny (obec)',osrc:'Zdroj: obec Filzmoos, rovnaké informácie ako v GEM2GO.',kids:'Bazény pre deti',spa:'Spa pre dospelých',more:'Ďalšie kúpele a bazény',web:'Stránka',pnote:'Hodiny sú z oficiálnych stránok na zimu 2026/27. Posledný vstup je skôr. Pred sviatkami si ich overte.',days:['nedeľa','pondelok','utorok','streda','štvrtok','piatok','sobota'],loc:'Poloha',addr:'Adresa alebo miesto',find:'Hľadať',gps:'Moja poloha',def:'Späť na Filzmoos',priv:'Poloha sa ukladá len v tomto zariadení. Na vyhľadávanie a trasy sa posiela do služieb Photon, OSRM a OpenStreetMap.',nores:'Takú adresu som nenašiel.',gpserr:'Polohu sa nepodarilo zistiť. Povoľte prístup k polohe alebo zadajte adresu.',wait:'Hľadám…',now:'Teraz',when:'Kedy',
 open:'Otvorené',till:'do',closed:'Zatvorené',opens:'otvára',unk:'Otváracie hodiny neznáme',hol:'sviatok',allday:'24 hodín',today:'dnes',tom:'zajtra',min:'min',km:'km',call:'Zavolať',err:'Údaje sa nenačítali.',retry:'Skúsiť znova',osm:'Otváracie hodiny sú z OpenStreetMap a môžu byť zastarané. Cez sviatky si ich vopred overte.',none:'V blízkosti nič nie je.',
 doc:'Lekári',hosp:'Nemocnica s pohotovosťou',ph:'Lekárne',e144:'Ohrozenie života',e141:'Lekár v službe',e1450:'Zdravotná poradňa',on:'Lekár má teraz službu, do 23:00.',on2:'Najprv zavolajte na 141. Povedia vám, ktorý lekár v službe je najbližšie.',night:'Od 23:00 do 07:00 je služba len telefonická, na čísle 141.',from:h=>`Služba začína o ${h}:00. Dovtedy choďte k otvorenému lekárovi.`,other:'Hodiny služby sa líšia podľa spolkovej krajiny. Zavolajte 141 alebo 1450.',abroad:'V núdzi volajte 112. Lekárov v službe poznáme len pre Rakúsko.',phduty:'Lekáreň v službe: zavolajte 1455',
 shops:'Supermarkety',fuel:'Čerpacie stanice',allshut:'Supermarkety sú zatvorené. Otvorené čerpacie stanice:',nofuel:'Nenašla sa čerpacia stanica s potvrdenými hodinami.',
 waste:'Odpad',rest:'Zmesový odpad (Restmüll)',bio:'Bioodpad (Biomüll)',yellow:'Žlté vrece (Gelber Sack)',out:'Nádobu vyložte najneskôr do 05:00 v daný deň.',next:'Ďalšie termíny',ind:n=>n===0?'dnes':n===1?'zajtra':n<5?`o ${n} dni`:`o ${n} dní`,src:'Oficiálny kalendár Filzmoos',nodate:'Nie sú uložené termíny. Pozrite oficiálny kalendár.',own:c=>`Pre ${c} nemám kalendár. Zadajte najbližší termín Restmüllu a ďalšie sa dopočítajú.`,date:'Najbližší termín',every:'Každých koľko týždňov',save:'Uložiť',look:'Vyhľadať kalendár',yours:'Podľa zadaného dátumu. Okolo sviatkov sa termín môže posunúť.'}};
const DEF={lat:47.434,lon:13.5225,label:'Filzmoos',city:'Filzmoos',zip:'5532',state:'Salzburg',cc:'AT'};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let lg='mk',tab=0,loc=get('lokacija',DEF),t=null,poi=null,pst='',msg='',res=[],panel=false,bseq=0,onLoc=()=>{},onTab=()=>{},seq=0;
if(!(Number.isFinite(loc?.lat)&&Number.isFinite(loc?.lon)))loc=DEF;
const $=i=>document.getElementById(i),x=k=>L[lg][k],when=()=>t||new Date();
const J=async(u,o={},ms=20000)=>{const c=new AbortController(),w=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(w)}};
const crow=(a,b)=>{const k=Math.PI/180,q=(b.lon-a.lon)*k*Math.cos((a.lat+b.lat)/2*k),p=(b.lat-a.lat)*k;return Math.hypot(p,q)*6371};
// Пат со автомобил; ако OSRM не одговори, проценка од воздушно растојание
const drive=async pts=>{const est=p=>{const k=crow(loc,p)*1.4;return{km:k,min:k/.75,est:true}};if(!pts.length)return[];
 try{const j=await J('https://router.project-osrm.org/table/v1/driving/'+[loc,...pts].map(p=>p.lon.toFixed(5)+','+p.lat.toFixed(5)).join(';')+'?sources=0&annotations=duration,distance');
  return pts.map((p,i)=>j.durations[0][i+1]==null?est(p):{km:j.distances[0][i+1]/1000,min:j.durations[0][i+1]/60})}catch(e){return pts.map(est)}};
const place=f=>{const p=f.properties,c=f.geometry.coordinates,road=[p.street||(!p.city&&p.name)||p.name,p.housenumber].filter(Boolean).join(' ');return{lat:c[1],lon:c[0],label:[...new Set([road,p.city||p.name].filter(Boolean))].join(', '),city:p.city||p.name||'',zip:p.postcode||'',state:p.state||'',cc:p.countrycode||''}};
const setLoc=l=>{loc=l;put('lokacija',l);panel=false;res=[];msg='';poi=null;pst='';baths=null;bst='';paint();onLoc(loc);if(tab===1||tab===2)load();if(tab===3)loadBaths()};

// Рачно проверени места што во OpenStreetMap недостигаат или немаат часови
const FIX=[{k:'shop',n:'MPREIS',lat:47.43249,lon:13.52306,h:'Mo-Fr 07:30-19:00; Sa 07:30-18:00; Su 09:00-13:00',tel:'+43 50 321928752'},
 {k:'doc',n:'Dr. Florian Zimmermann',lat:47.4335,lon:13.51852,h:'Mo 07:30-11:30; Tu 09:00-11:30,13:30-16:00; We 07:30-11:30; Th 16:00-19:00; Fr 07:30-11:30',tel:'+43 6453 8577',
  // Посебни часови: огласи на општината за KW 52 и KW 53
  ex:{'2026-12-26':[],'2026-12-27':[[720,960]],'2026-12-28':[[450,930]],'2026-12-29':[[540,960]],'2026-12-30':[[450,930]],'2026-12-31':[[480,780]],'2027-01-01':[],'2027-01-02':[],'2027-01-03':[[720,960]]}}];
const SUB={'2026-12-26':'Dr. Vasold, Altenmarkt','2026-12-27':'Dr. Zimmermann, Filzmoos (12:00–16:00)','2027-01-01':'Dr. Gruber, Altenmarkt','2027-01-02':'Dr. Fercher, Wagrain','2027-01-03':'Dr. Zimmermann, Filzmoos (12:00–16:00)'};
// Општина Filzmoos: вестите се читаат во живо (RSS), настаните од opstina.json што го освежува GitHub
const OB='https://www.filzmoos.salzburg.at',HOME={lat:47.434,lon:13.5225},local=()=>crow(loc,HOME)<30;
let news=null,ob=null,nst=0;
const safe=u=>String(u).startsWith(OB+'/')?u:OB+'/';
const loadNews=async()=>{if(Date.now()-nst<6e5)return;nst=Date.now();const c=new AbortController(),w=setTimeout(()=>c.abort(),20000);
 await Promise.allSettled([(async()=>{const d=new DOMParser().parseFromString(await(await fetch(OB+'/system/web/rss.ashx?typ=NEWS&sprache=1',{signal:c.signal})).text(),'text/xml');
  const g=(i,k)=>i.getElementsByTagName(k)[0]?.textContent||'';const L=[...d.getElementsByTagName('item')].map(i=>({n:g(i,'title').trim(),u:g(i,'link'),d:new Date(g(i,'pubDate')),x:new DOMParser().parseFromString(g(i,'description').replace(/<h4[\s\S]*?<\/h4>/g,''),'text/html').body.textContent.replace(/\s+/g,' ').trim()})).filter(z=>z.n&&z.u&&!isNaN(z.d)).sort((a,b)=>b.d-a.d);if(L.length)news=L})(),
  (async()=>{const j=await(await fetch('opstina.json?t='+Math.floor(Date.now()/6e5),{signal:c.signal})).json();if(Array.isArray(j.nastani))ob=j})()]);clearTimeout(w);paint()};
const gt=u=>`https://translate.google.com/translate?sl=de&tl=${lg}&u=${encodeURIComponent(safe(u))}`;
const item=(n,u,sub,x2)=>`<div class="pl"><strong><a href="${esc(safe(u))}" target="_blank" rel="noopener">${esc(n)}</a></strong><span class="s">${sub}</span>${x2?`<span class="nt">${esc(x2)}</span>`:''}</div>`;
const roads=()=>!news||!local()?[]:news.filter(z=>/gesperrt|sperre/i.test(z.n+' '+z.x)&&!/aufgehoben|wieder (offen|frei|geöffnet)/i.test(z.n+' '+z.x)&&Date.now()-z.d<14*DAY);
// Базени и спа: p = базен, s = сауна/спа, ex = исклучоци, end = до кога важат часовите
const NY='2026-12-31',N1='2027-01-01',A=(a,b)=>[[a*60,b*60]];
const POOL=[
{n:'Freizeitpark Filzmoos',lat:47.43429,lon:13.51701,tel:'+43 6453 20044',u:'https://www.filzmoos.at/de/aktivitaeten/freizeitpark-filzmoos-1.html',p:'Mo-Su 11:00-20:30',s:'Mo-Su 14:00-20:30',end:'2027-03-28',
 k:{mk:'Внатрешен базен на 30° и детски базен',en:'Indoor pool at 30° and a kids’ pool',sk:'Krytý bazén s 30° a detský bazén'},a:{mk:'Фински сауни, био-сауна, парна бања, инфрацрвена кабина',en:'Finnish saunas, bio sauna, steam bath, infrared cabin',sk:'Fínske sauny, biosauna, parný kúpeľ, infrakabína'}},
{n:'Neubergerhof Day Spa',lat:47.45333,lon:13.4743,tel:'+43 6453 8381',u:'https://www.neubergerhof.at/en/wellness-holiday-filzmoos/day-spa.html',s:'Mo-Su 08:00-19:00',
 a:{mk:'Пакет 18+, сауни од 11:00. Задолжителна резервација',en:'18+ package, saunas from 11:00. Booking required',sk:'Balík 18+, sauny od 11:00. Nutná rezervácia'}},
{n:'Therme Amadé, Altenmarkt',lat:47.38153,lon:13.40777,tel:'+43 6452 20888',u:'https://www.thermeamade.at/',p:'Mo-Su 09:00-22:00',s:'Mo-Su 09:00-22:00',ex:{[NY]:[A(9,19),A(9,19)],[N1]:[A(10,22),A(10,22)]},
 k:{mk:'3 лизгалки, базен со бранови и детски базен',en:'3 slides, a wave pool and a kids’ pool',sk:'3 tobogany, bazén s vlnami a detský bazén'},a:{mk:'5 тематски сауни, хамам и солени базени',en:'5 themed saunas, a hammam and brine pools',sk:'5 tematických sáun, hamam a soľné bazény'}},
{n:'Dachstein-Bad, Ramsau',lat:47.42016,lon:13.65356,tel:'+43 3687 81870',u:'https://www.rvb.at/de/dachstein-bad-fitness/oeffnungszeiten.html',p:'Mo-Su 09:00-20:00',s:'Mo-Su 14:00-20:00',end:'2027-03-14',ex:{[NY]:[A(9,14),[]],[N1]:[A(14,20),A(14,20)]},
 k:{mk:'Плиток детски базен и пловечки полигон AquaTrack',en:'Paddling pool and the AquaTrack floating course',sk:'Detský bazénik a plávajúca dráha AquaTrack'},a:{mk:'Сауни, билна био-сауна и простор за одмор',en:'Saunas, herbal bio sauna and relaxation area',sk:'Sauny, bylinková biosauna a oddychová zóna'}},
{n:'Erlebnisbad Schladming',lat:47.39584,lon:13.69381,tel:'+43 3687 23271',u:'https://www.erlebnisbad-schladming.at/kontakt-und-oeffnungszeiten/',p:'Mo-Su 09:00-21:00',s:'Mo-Su 13:00-21:00',end:'2027-03-29',ex:{[NY]:[A(9,17),A(13,17)]},
 k:{mk:'Лизгалка од 66 м, брза река и зона за најмали',en:'66 m slide, lazy river and a toddler zone',sk:'66 m tobogan, divoká rieka a zóna pre najmenších'},a:{mk:'Финска и панорамска сауна (панорамската од 17:00)',en:'Finnish and panorama sauna (panorama from 17:00)',sk:'Fínska a panoramatická sauna (panoramatická od 17:00)'}},
{n:'Wasserwelt Amadé, Wagrain',lat:47.33207,lon:13.30464,tel:'+43 6413 7430',u:'https://www.wagrain24.at/oeffnungszeiten-erlebnisbad/',p:'Mo-Su 13:00-20:00',s:'Mo-Su 13:00-20:00',end:'2027-04-04',ex:{[NY]:[A(10,16),[]]},
 k:{mk:'Внатрешен базен, семејна сауна пон, сре, пет и саб',en:'Indoor pool, family sauna Mon, Wed, Fri and Sat',sk:'Krytý bazén, rodinná sauna po, st, pi a so'},a:{mk:'Вторник, четврток и недела само за 15+, без костими',en:'Tue, Thu and Sun are 15+ only and textile-free',sk:'Ut, št a ne len pre 15+, bez plaviek'}},
{n:'Alpentherme Gastein, Bad Hofgastein',lat:47.16916,lon:13.10438,tel:'+43 6432 8293300',u:'https://www.alpentherme.com/en/service/opening-times',p:'Su-We 09:00-21:00; Th-Sa 09:00-22:00',s:'Su-We 09:00-21:00; Th-Sa 09:00-22:00',ex:Object.fromEntries([5,6,7,8,9].map(d=>['2027-04-0'+d,[A(9,d>7?22:21),[]]])),
 k:{mk:'Family World внатре. Надворешните детски базени не работат зиме',en:'Indoor Family World. Outdoor kids’ pools are closed in winter',sk:'Vnútorný Family World. Vonkajšie detské bazény sú v zime zatvorené'},a:{mk:'Сауна од 16 години, без костими',en:'Sauna from age 16, textile-free',sk:'Sauna od 16 rokov, bez plaviek'}},
{n:'Felsentherme, Bad Gastein',lat:47.11103,lon:13.13338,tel:'',u:'https://www.felsentherme.com/',p:'Mo-Su 09:00-21:00',s:'Mo-Su 10:00-20:45',ex:{[NY]:[A(9,18),A(10,17.75)]},
 k:{mk:'Лизгалка од 70 м и базен за најмали',en:'70 m slide and a toddler pool',sk:'70 m tobogan a bazén pre najmenších'},a:{mk:'Панорамски сауни од 16 години',en:'Panorama saunas from age 16',sk:'Panoramatické sauny od 16 rokov'}}];
let baths=null,bst='';
const loadBaths=async()=>{const my=++bseq,ck='bazeni1:'+loc.lat.toFixed(3)+','+loc.lon.toFixed(3),c=get(ck,null);
 const near=POOL.map((z,i)=>({i,lat:z.lat,lon:z.lon})).filter(z=>crow(loc,z)<70);
 const join=(d,m)=>{baths={own:near.map((z,k)=>({...POOL[z.i],...d[k]})),more:m}};
 if(c&&Date.now()-c.t<DAY&&c.d.length===near.length){join(c.d,c.m);bst='';return paint()}
 bst='wait';paint();const d=await drive(near);if(my!==bseq)return;join(d,[]);paint();
 let m=[],ok=true;try{const a=`(around:40000,${loc.lat.toFixed(4)},${loc.lon.toFixed(4)})`,q=`[out:json][timeout:25];(nwr${a}[leisure=water_park][name];nwr${a}[amenity=public_bath][name];nwr${a}[leisure=sports_centre][sport=swimming][name];);out center tags;`;
  for(const e of(await J('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})},35000)).elements){const g=e.tags,z={n:g.name,lat:e.lat??e.center?.lat,lon:e.lon??e.center?.lon,h:g.opening_hours||'',tel:g.phone||g['contact:phone']||'',u:/^https:\/\//.test(g.website||'')?g.website:''};
   if(z.lat==null||/private|customers/.test(g.access||'')||/freibad|strandbad|natur|see\b/i.test(z.n)||!(/therme|hallenbad|aqua|badehaus/i.test(z.n)||g.indoor==='yes'||g['bath:type']==='thermal'))continue;
   if(POOL.some(p=>crow(p,z)<.5)||m.some(p=>crow(p,z)<.5))continue;m.push(z)}
  m.sort((p,q)=>crow(loc,p)-crow(loc,q));m=m.slice(0,5);const dm=await drive(m);m=m.map((z,i)=>({...z,...dm[i]})).sort((p,q)=>p.min-q.min)}catch(e){ok=false}
 if(my!==bseq)return;join(d,m);bst=ok||near.length?'':'err';if(ok&&!d.some(z=>z.est))put(ck,{t:Date.now(),d,m});paint()};
const query=async r=>{const a=`(around:${r},${loc.lat.toFixed(4)},${loc.lon.toFixed(4)})`,q=`[out:json][timeout:25];(nwr${a}[shop~"^(supermarket|convenience)$"];nwr${a}[amenity~"^(doctors|clinic|hospital|pharmacy|fuel)$"];);out center tags;`;
 const el=(await J('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})},35000)).elements,out=[];
 for(const e of el){const g=e.tags||{},k=g.shop?'shop':{doctors:'doc',clinic:'doc',hospital:'hosp',pharmacy:'ph',fuel:'fuel'}[g.amenity],lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon,n=g.name||g.brand||g.operator;
  if(!k||lat==null||(!n&&k!=='fuel'))continue;const sp=g['healthcare:speciality'];if(k==='doc'&&sp&&!/general/.test(sp))continue;if(k==='hosp'&&g.emergency!=='yes')continue;
  out.push({k,n:n||L.en.fuel,lat,lon,h:g.opening_hours||'',tel:g.phone||g['contact:phone']||'',conv:g.shop==='convenience'})}
 return out};
const load=async()=>{const my=++seq,ck='okolu3:'+loc.lat.toFixed(3)+','+loc.lon.toFixed(3),c=get(ck,null);if(c&&Date.now()-c.t<DAY){poi=c.p;pst='';return paint()}
 pst='wait';paint();
 try{let p=await query(5000);const few=k=>p.filter(z=>z.k===k).length<3;if(few('shop')||few('doc')||few('ph')||few('fuel')||!p.some(z=>z.k==='hosp'))p=await query(25000);
  for(const f of FIX)if(crow(loc,f)<30){const i=p.findIndex(z=>z.k===f.k&&crow(z,f)<.3&&(f.k!=='shop'||z.n===f.n));i<0?p.push({...f}):p[i]={...p[i],...f}}
  p.forEach(z=>z.c=crow(loc,z));p.sort((a,b)=>a.c-b.c);const uniq=[];for(const z of p)if(!uniq.some(u=>u.k===z.k&&crow(u,z)<.12&&(u.n===z.n||z.k==='hosp')))uniq.push(z);
  p=['shop','doc','hosp','ph','fuel'].flatMap(k=>uniq.filter(z=>z.k===k).slice(0,k==='hosp'?4:18));
  const d=await drive(p);p.forEach((z,i)=>Object.assign(z,d[i]));p.sort((a,b)=>a.min-b.min);if(my!==seq)return;
  poi=p;pst='';if(!d.some(z=>z.est))put(ck,{t:Date.now(),p})}
 catch(e){if(my!==seq)return;if(c){poi=c.p;pst=''}else pst='err'}paint()};

const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes()),dd=d=>d.getDate()+'.'+(d.getMonth()+1)+'.';
const rel=(d,b)=>{const n=Math.round((day0(d)-day0(b))/DAY);return n===0?'':n===1?x('tom')+' ':x('days')[d.getDay()]+' '};

const line=(z,s)=>s.s==='?'?(z.k==='hosp'?'<span></span>':`<span class="s">${x('unk')}</span>`):s.s==='open'?`<span class="yes">${x('open')}${s.all?' · '+x('allday'):` ${x('till')} ${rel(s.till,when())}${hm(s.till)}`}</span>`:`<span class="nope">${x('closed')}${s.hol?' · '+x('hol'):''}${s.from?` · ${x('opens')} ${rel(s.from,when())}${hm(s.from)}`:''}</span>`;
const row=({z,s})=>{const tel=z.tel.split(/[;,]/)[0].replace(/[^\d+]/g,'');return`<div class="pl"><div><strong>${esc(z.n)}</strong>${line(z,s)}<span class="s">${z.k==='hosp'&&s.s==='?'?'':' · '}${z.est?'~':''}${Math.max(1,Math.round(z.min))} ${x('min')} · ${z.km<10?z.km.toFixed(1):Math.round(z.km)} ${x('km')}</span>${z.note?`<span class="nt">${esc(z.note)}</span>`:''}</div><div class="k">${tel?`<a href="tel:${esc(tel)}">${x('call')}</a>`:''}${z.u?`<a href="${esc(z.u)}" target="_blank" rel="noopener">${x('web')}</a>`:''}<a href="https://www.google.com/maps/dir/?api=1&destination=${z.lat},${z.lon}&travelmode=driving" target="_blank" rel="noopener" class="go" aria-label="Google Maps: ${esc(z.n)}">Go to</a></div></div>`};
const rated=k=>poi.filter(z=>z.k===k).map(z=>{const h=parse(z.h);if(h&&z.ex)h.ex=z.ex;return{z,s:status(h,when(),k)}});
// Прво отворени, потоа без потврдено време, на крај затворени; во секоја група најблиските
const pick=(k,o,u,c)=>{const a=rated(k),g=q=>a.filter(({s})=>s.s===q);return[...g('open').slice(0,o),...g('?').slice(0,u),...g('closed').slice(0,g('open').length?Math.min(c,2):c)]};
const block=(h,rows)=>`<h2>${h}</h2>${rows.length?rows.map(row).join(''):`<p class="s">${x('none')}</p>`}`;
const timer=()=>{const d=when();return`<div class="tm"><label class="s" for="tm">${x('when')}</label><input id="tm" type="datetime-local" value="${iso(d)}T${hm(d)}"><button id="tnow" ${t?'':'aria-pressed="true"'}>${x('now')}</button></div>`};
const wait=()=>pst==='err'?`<p>${x('err')} <button class="btn" id="again">${x('retry')}</button></p>`:`<p class="s">${x('wait')}</p>`;
const doctor=()=>{const at=loc.cc==='AT',d=duty(when());let h='';
 if(at){h+=`<div class="em"><a href="tel:144"><b>144</b>${x('e144')}</a><a href="tel:141"><b>141</b>${x('e141')}</a><a href="tel:1450"><b>1450</b>${x('e1450')}</a></div>`;
  h+=`<p class="note">${loc.state!=='Salzburg'?x('other'):d.on?`<strong>${x('on')}</strong> ${x('on2')}`:d.night?x('night'):x('from')(d.from)}</p>`;const sb=local()&&SUB[iso(when())],zn=local()&&news?.find(z=>/ordination|arzt/i.test(z.n)&&Date.now()-z.d<10*DAY);if(sb)h+=`<p class="note">${x('dut')}: <strong>${esc(sb)}</strong></p>`;if(zn)h+=`<p class="note"><a href="${esc(safe(zn.u))}" target="_blank" rel="noopener">${x('special')}: ${esc(zn.n)}, ${dd(zn.d)}</a></p>`}
 else h+=`<div class="em"><a href="tel:112"><b>112</b>${x('e144')}</a></div><p class="note">${x('abroad')}</p>`;
 if(!poi)return h+wait();
 return h+block(x('doc'),pick('doc',4,3,4))+block(x('ph'),pick('ph',3,1,3))+(at?`<p><a href="tel:1455">${x('phduty')}</a></p>`:'')+block(x('hosp'),poi.filter(z=>z.k==='hosp').slice(0,2).map(z=>({z,s:status(parse(z.h),when(),'hosp')})))+`<p class="s ft">${x('osm')}</p>`};
const shops=()=>{if(!poi)return wait();const a=rated('shop'),open=a.filter(q=>q.s.s==='open'),big=open.filter(q=>!q.z.conv),fu=rated('fuel').filter(q=>q.s.s==='open').slice(0,4);
 const fuel=fu.length?fu.map(row).join(''):`<p class="s">${x('nofuel')}</p>`;
 if(big.length)return block(x('shops'),pick('shop',6,2,2))+`<h2>${x('fuel')}</h2>`+fuel+`<p class="s ft">${x('osm')}</p>`;
 return`<p class="note"><strong>${x('allshut')}</strong></p>`+[...fu,...open].sort((p,q)=>p.z.min-q.z.min).map(row).join('')+(fu.length||open.length?'':fuel)+block(x('shops'),a.filter(q=>q.s.s==='closed').slice(0,5).concat(a.filter(q=>q.s.s==='?').slice(0,2)))+`<p class="s ft">${x('osm')}</p>`};
const pools=()=>{if(!baths)return bst==='err'?wait2():`<p class="s">${x('wait')}</p>`;
 const list=(f,i,note)=>baths.own.filter(z=>z[f]).map(z=>{const h=parse(z[f]);h.end=z.end;if(z.ex)h.ex=Object.fromEntries(Object.entries(z.ex).map(([d,v])=>[d,v[i]]));return{z:{...z,note:z[note]?.[lg]},s:status(h,when(),'pool')}}).sort((a,b)=>(b.s.s==='open')-(a.s.s==='open')||a.z.min-b.z.min).slice(0,6);
 const k=list('p',0,'k'),a=list('s',1,'a'),m=baths.more.map(z=>({z,s:status(parse(z.h),when(),'pool')}));
 return(k.length?block(x('kids'),k)+block(x('spa'),a):'')+(m.length?block(x('more'),m):'')+(k.length||m.length?'':bst==='err'?wait2():`<p class="s">${x(bst==='wait'?'wait':'none')}</p>`)+(k.length?`<p class="s ft">${x('pnote')}</p>`:`<p class="s ft">${x('osm')}</p>`)};
const wait2=()=>`<p>${x('err')} <button class="btn" id="again2">${x('retry')}</button></p>`;
const village=()=>{let h=`<h2>${x('waste')}</h2>`+trash();if(!local())return h;const now=iso(new Date());
 if(news)h+=`<h2>${x('news')}</h2>`+news.slice(0,6).map(z=>item(z.n,z.u,`${dd(z.d)}${z.d.getFullYear()} · <a href="${gt(z.u)}" target="_blank" rel="noopener">${x('tr')}</a>`,z.x)).join('')+`<p><a href="${OB}/Buergerservice/Aktuelles/News" target="_blank" rel="noopener">${x('allnews')}</a></p>`;
 const ev=(ob?.nastani||[]).filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.do)&&e.do>=now).slice(0,12);
 if(ev.length)h+=`<h2>${x('events')}</h2>`+ev.map(e=>{const d=D(e.do),run=e.od!==e.do;return item(e.n,e.u,esc(`${run?x('untill')+' ':''}${x('days')[d.getDay()]} ${dd(d)}${e.h?' · '+e.h:''}${e.m?' · '+e.m:''}`))}).join('');
 if(ob?.tabla?.length)h+=`<h2>${x('board')}</h2>`+ob.tabla.map(e=>item(e.n,e.u,`<a href="${gt(e.u)}" target="_blank" rel="noopener">${x('tr')}</a>`)).join('');
 return h+(news||ob?`<p class="s ft">${x('osrc')}</p>`:'')};
const D=s=>{const[y,m,d]=s.split('-');return new Date(+y,m-1,+d)};
const trash=()=>{const now=iso(new Date()),n=s=>Math.round((D(s)-day0(new Date()))/DAY),big=(k,s)=>{const d=D(s);return`<div class="tr"><span class="s">${x(k)}</span><strong>${x('days')[d.getDay()]} ${dd(d)}</strong><span>${x('ind')(n(s))}</span></div>`};
 if(loc.zip==='5532'||loc.city==='Filzmoos'){const nx=k=>PLAN[k].filter(s=>s>=now),r=nx('rest');
  return(r.length?`<div class="first">${big('rest',r[0])}<p class="s">${x('out')}</p></div>${nx('bio')[0]?big('bio',nx('bio')[0]):''}${nx('yellow')[0]?big('yellow',nx('yellow')[0]):''}<h2>${x('next')} · Restmüll</h2><ul>${r.slice(1,4).map(s=>`<li>${x('days')[D(s).getDay()]} ${dd(D(s))}</li>`).join('')}</ul>`:`<p>${x('nodate')}</p>`)+`<p class="ft"><a href="https://www.filzmoos.salzburg.at/Muellabfuhrkalender" target="_blank" rel="noopener">${x('src')}</a></p>`}
 const key='gjubre:'+(loc.zip||loc.city),o=get(key,null),city=esc(loc.city||loc.label);let h='';
 if(o&&/^\d{4}-\d\d-\d\d$/.test(o.d)&&+o.w>0){const L2=[];for(let d=D(o.d);L2.length<5;d=plus(d,7*o.w))if(iso(d)>=now)L2.push(iso(d));h=`<div class="first">${big('rest',L2[0])}<p class="s">${x('yours')}</p></div><ul>${L2.slice(1).map(s=>`<li>${x('days')[D(s).getDay()]} ${dd(D(s))}</li>`).join('')}</ul>`}else h=`<p>${x('own')(city)}</p>`;
 return h+`<form id="own"><label class="s" for="od">${x('date')}</label><input id="od" type="date" value="${esc(o?.d||'')}" required><label class="s" for="ow">${x('every')}</label><select id="ow">${[1,2,3,4,6,8].map(w=>`<option ${w===+(o?.w||2)?'selected':''}>${w}</option>`).join('')}</select><button class="btn">${x('save')}</button></form><p class="ft"><a href="https://www.google.com/search?q=${encodeURIComponent('Müllabfuhr Termine Restmüll '+(loc.city||loc.label))}" target="_blank" rel="noopener">${x('look')}</a></p>`};

const paint=()=>{const f=document.activeElement?.id;if(f==='tm'||f==='q'&&panel&&$('q'))if(!paint.force)return void(paint.late=true);
 $('tabs').innerHTML=x('tabs').map((n,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}">${n}</button>`).join('');
 $('lbtn').querySelector('span').textContent=loc.label;$('lbtn').setAttribute('aria-expanded',panel);$('lbtn').setAttribute('aria-label',x('loc')+': '+loc.label);
 const q=$('q')?.value||'';$('lpan').hidden=!panel;
 $('lpan').innerHTML=!panel?'':`<form id="lf"><input id="q" type="search" placeholder="${x('addr')}" aria-label="${x('addr')}" value="${esc(q)}" autocomplete="street-address"><button class="btn">${x('find')}</button></form><p id="lm">${esc(msg)}</p>${res.map((r,i)=>`<button class="hit" data-hit="${i}">${esc(r.label)}<span class="s"> ${esc([r.zip,r.state,r.cc].filter(Boolean).join(' · '))}</span></button>`).join('')}<div class="k"><button class="btn" id="gps">${x('gps')}</button><button class="btn" id="ldef">${x('def')}</button></div><p class="s">${x('priv')}</p>`;
 $('ski').hidden=tab!==0;$('ok').hidden=tab===0||tab===5;$('lista').hidden=tab!==5;document.body.classList.toggle('other',tab!==0);
 const rd=roads();$('road').hidden=!rd.length;$('road').innerHTML=rd.slice(0,2).map(z=>`<strong>${x('road')} · ${dd(z.d)}</strong> <a href="${esc(safe(z.u))}" target="_blank" rel="noopener">${esc(z.x||z.n)}</a>`).join('<br>')+(rd.length?`<br><span>${x('roadn')}</span>`:'');
 if(tab===5)$('ok').innerHTML='';else if(tab)$('ok').innerHTML=`<h1>${x('heads')[tab]}</h1>`+(tab===4?village():timer()+(tab===1?doctor():tab===2?shops():pools()));
 if(f&&$(f)&&f!=='tm')$(f).focus({preventScroll:true})};
const force=()=>{paint.force=true;paint();paint.force=false};
const go=i=>{tab=i;panel=false;force();onTab(tab);if((i===1||i===2)&&!poi&&pst!=='wait')load();if(i===3&&!baths&&bst!=='wait')loadBaths();loadNews()};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab)go(+b.dataset.tab);else if(b.id==='lbtn'){panel=!panel;msg='';res=[];force()}
 else if(b.dataset.hit)setLoc(res[+b.dataset.hit]);else if(b.id==='ldef')setLoc(DEF);else if(b.id==='again')load();else if(b.id==='again2')loadBaths();
 else if(b.id==='tnow'){t=null;force()}
 else if(b.id==='gps'){msg=x('wait');force();if(!navigator.geolocation){msg=x('gpserr');return force()}
  navigator.geolocation.getCurrentPosition(async p=>{const c={lat:p.coords.latitude,lon:p.coords.longitude};let l={...c,label:x('gps'),city:'',zip:'',state:'',cc:''};
   try{const j=await J(`https://photon.komoot.io/reverse?lang=de&lat=${c.lat.toFixed(5)}&lon=${c.lon.toFixed(5)}`);if(j.features[0]){const q=place(j.features[0]);l={...q,...c,label:q.city||q.label}}}catch(z){}setLoc(l)},()=>{msg=x('gpserr');force()},{timeout:15000,maximumAge:3e5})}});
document.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id==='own'){put('gjubre:'+(loc.zip||loc.city),{d:$('od').value,w:+$('ow').value});return force()}
 if(e.target.id!=='lf')return;const q=$('q').value.trim();if(!q)return;msg=x('wait');res=[];force();
 try{const j=await J(`https://photon.komoot.io/api/?limit=5&lang=de&lat=${loc.lat.toFixed(2)}&lon=${loc.lon.toFixed(2)}&q=${encodeURIComponent(q)}`);const seen=new Set();res=j.features.map(place).filter(r=>{const k=r.label+r.zip;return!seen.has(k)&&seen.add(k)});msg=res.length?'':x('nores')}catch(z){msg=x('err')}force()});
document.addEventListener('change',e=>{if(e.target.id==='tm'){const d=new Date(e.target.value);t=isNaN(d)?null:d;force()}});
document.addEventListener('focusout',()=>setTimeout(()=>{if(paint.late){paint.late=false;paint()}},0));
setInterval(()=>{if(tab>0&&tab<4&&!t)paint()},60000);
return{init(o){lg=o.lang;onLoc=o.onLoc;onTab=o.onTab;force();loadNews();setInterval(loadNews,9e5);if(loc.lat!==DEF.lat||loc.lon!==DEF.lon)onLoc(loc)},lang(l){lg=l;force()},drive,isDef:()=>loc.lat===DEF.lat&&loc.lon===DEF.lon};
})();
if(typeof module!=='undefined')module.exports=Okolu;
