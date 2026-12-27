// Заедничка листа. Податоците се во Firebase Firestore: listi/<шифра>/stavki/<ставка>.
// firebaseConfig не е таен. Шифрата не е во кодот: се внесува на уредот, а ја проверуваат правилата (firestore.rules).
const Lista=(()=>{
const CFG={apiKey:'AIzaSyBPWdn8yGIRa0r0Y0UI5-ESsxJjMtlVIT0',authDomain:'filzmoos.firebaseapp.com',projectId:'filzmoos',storageBucket:'filzmoos.firebasestorage.app',messagingSenderId:'110785292809',appId:'1:110785292809:web:894cc4ddc4ac281aa166d8'};
const SDK='https://www.gstatic.com/firebasejs/13.5.1/',MAX=200,NAME=40,LIM=300;
const L={
mk:{h:'Листа',kupi:'Да се купи',napravi:'Да се направи',what:'Што треба?',who:'Име (по желба)',add:'Додај',part:'Дел',load:'Ја вчитувам листата…',empty:'Нема ништо.',del:'Избриши',undo:'Врати',gone:'Избришано',done:'Заврши',undone:'Врати како незавршено',as:'Додаваш како',chg:'Смени',by:'додаде',sending:'се испраќа…',saving:'Се зачувува…',
 off:'Нема врска со листата. Промените ќе се испратат кога ќе се врати врската, ако страницата остане отворена.',fail:'Листата не се вчита. Провери го интернетот и пробај пак.',retry:'Пробај пак',addfail:'Ставката не се зачува. Текстот е сè уште тука, пробај пак.',slow:'Нема врска. Текстот не е изгубен и ќе се испрати кога ќе се врати врската.',actfail:'Промената не се зачува. Пробај пак.',
 code:'Заедничка шифра',codeh:'Внеси ја шифрата за да ја видиш листата. Се памети на овој уред.',open:'Отвори',bad:'Шифрата не е точна или листата уште не е отворена.',other:'Одјави се од листата на овој уред',warn:'Секој со шифрата може да чита, додава и брише. Не внесувај лозинки и лични податоци.'},
en:{h:'List',kupi:'To buy',napravi:'To do',what:'What is needed?',who:'Name (optional)',add:'Add',part:'Section',load:'Loading the list…',empty:'Nothing here.',del:'Delete',undo:'Undo',gone:'Deleted',done:'Mark as done',undone:'Mark as not done',as:'Adding as',chg:'Change',by:'added by',sending:'sending…',saving:'Saving…',
 off:'No connection to the list. Changes will be sent when it returns, as long as this page stays open.',fail:'The list did not load. Check your internet and try again.',retry:'Try again',addfail:'The item was not saved. Your text is still here, try again.',slow:'No connection. Your text is not lost and will be sent when the connection returns.',actfail:'The change was not saved. Try again.',
 code:'Shared code',codeh:'Enter the code to see the list. It is remembered on this device.',open:'Open',bad:'The code is wrong or the list is not open yet.',other:'Sign out of the list on this device',warn:'Anyone with the code can read, add and delete. Do not enter passwords or personal data.'},
sk:{h:'Zoznam',kupi:'Kúpiť',napravi:'Urobiť',what:'Čo treba?',who:'Meno (nepovinné)',add:'Pridať',part:'Časť',load:'Načítavam zoznam…',empty:'Nič tu nie je.',del:'Vymazať',undo:'Vrátiť',gone:'Vymazané',done:'Označiť ako hotové',undone:'Označiť ako nehotové',as:'Pridávate ako',chg:'Zmeniť',by:'pridal/a',sending:'odosiela sa…',saving:'Ukladám…',
 off:'Bez spojenia so zoznamom. Zmeny sa odošlú po obnovení spojenia, ak stránka zostane otvorená.',fail:'Zoznam sa nenačítal. Skontrolujte internet a skúste to znova.',retry:'Skúsiť znova',addfail:'Položka sa neuložila. Text je stále tu, skúste to znova.',slow:'Bez spojenia. Text sa nestratil a odošle sa po obnovení spojenia.',actfail:'Zmena sa neuložila. Skúste to znova.',
 code:'Spoločný kód',codeh:'Zadajte kód, aby ste videli zoznam. Zapamätá sa v tomto zariadení.',open:'Otvoriť',bad:'Kód nie je správny alebo zoznam ešte nie je otvorený.',other:'Odhlásiť zoznam v tomto zariadení',warn:'Každý s kódom môže čítať, pridávať a mazať. Nezadávajte heslá ani osobné údaje.'},
de:{h:'Liste',kupi:'Einkaufen',napravi:'Zu erledigen',what:'Was wird gebraucht?',who:'Name (freiwillig)',add:'Hinzufügen',part:'Bereich',load:'Liste wird geladen…',empty:'Nichts vorhanden.',del:'Löschen',undo:'Zurückholen',gone:'Gelöscht',done:'Als erledigt markieren',undone:'Als offen markieren',as:'Sie schreiben als',chg:'Ändern',by:'hinzugefügt von',sending:'wird gesendet…',saving:'Wird gespeichert…',
 off:'Keine Verbindung zur Liste. Änderungen werden gesendet, sobald sie wieder da ist, solange diese Seite offen bleibt.',fail:'Die Liste wurde nicht geladen. Prüfen Sie das Internet und versuchen Sie es erneut.',retry:'Erneut versuchen',addfail:'Der Eintrag wurde nicht gespeichert. Der Text ist noch da, versuchen Sie es erneut.',slow:'Keine Verbindung. Der Text ist nicht verloren und wird gesendet, sobald sie wieder da ist.',actfail:'Die Änderung wurde nicht gespeichert. Versuchen Sie es erneut.',
 code:'Gemeinsamer Code',codeh:'Geben Sie den Code ein, um die Liste zu sehen. Er wird auf diesem Gerät gespeichert.',open:'Öffnen',bad:'Der Code ist falsch oder die Liste ist noch nicht eröffnet.',other:'Auf diesem Gerät von der Liste abmelden',warn:'Jeder mit dem Code kann lesen, hinzufügen und löschen. Keine Passwörter oder persönlichen Daten eingeben.'},
nl:{h:'Lijst',kupi:'Te kopen',napravi:'Te doen',what:'Wat is er nodig?',who:'Naam (optioneel)',add:'Toevoegen',part:'Onderdeel',load:'Lijst wordt geladen…',empty:'Nog niets.',del:'Verwijderen',undo:'Terugzetten',gone:'Verwijderd',done:'Markeren als klaar',undone:'Markeren als niet klaar',as:'Je voegt toe als',chg:'Wijzigen',by:'toegevoegd door',sending:'wordt verzonden…',saving:'Opslaan…',
 off:'Geen verbinding met de lijst. Wijzigingen worden verzonden zodra die terug is, zolang deze pagina open blijft.',fail:'De lijst is niet geladen. Controleer je internet en probeer het opnieuw.',retry:'Opnieuw proberen',addfail:'Het item is niet opgeslagen. Je tekst staat er nog, probeer het opnieuw.',slow:'Geen verbinding. Je tekst is niet verloren en wordt verzonden zodra de verbinding terug is.',actfail:'De wijziging is niet opgeslagen. Probeer het opnieuw.',
 code:'Gedeelde code',codeh:'Vul de code in om de lijst te zien. Die wordt op dit apparaat onthouden.',open:'Openen',bad:'De code klopt niet of de lijst is nog niet geopend.',other:'Afmelden van de lijst op dit apparaat',warn:'Iedereen met de code kan lezen, toevoegen en verwijderen. Vul geen wachtwoorden of persoonlijke gegevens in.'}};
const get=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},put=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
// Елементи се прават без innerHTML, па внесеното секогаш е обичен текст
const el=(t,p={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...c.filter(z=>z!=null));return e};
let lg='mk',root,ui=null,fs=null,db=null,code=get('lista-sifra'),st=code?'load':'code',items=[],cached=false,stop=null,gone=null,goneT=0,watch=0,shown=false,note='',err='',job=null,gen=0;
const x=k=>L[lg][k];
// Името се памети посебно за секоја шифра. Клучот е краток отпечаток, за шифрата да не остане на уредот по одјавување.
let edit=true;
const nkey=()=>{let h=2166136261;for(const c of new TextEncoder().encode(code))h=Math.imul(h^c,16777619);return'lista-ime-'+(h>>>0).toString(36)};
const setName=v=>put(nkey(),v.trim().slice(0,NAME));
const useName=()=>{const old=get('lista-ime');if(old){if(!get(nkey()))setName(old);put('lista-ime','')}ui.who.value=get(nkey());edit=!ui.who.value};
const sdk=async()=>{if(db)return;const[a,f]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-firestore.js')]);fs=f;db=f.getFirestore(a.initializeApp(CFG,'lista'))};
const col=()=>fs.collection(db,'listi',code,'stavki');
const denied=e=>e?.code==='permission-denied';
const lock=bad=>{gen++;stop?.();stop=null;clearTimeout(watch);items=[];gone=null;job=null;code='';put('lista-sifra','');st='code';err=bad?x('bad'):'';paint()};
const connect=async()=>{const my=++gen;stop?.();stop=null;st='load';err='';paint();clearTimeout(watch);watch=setTimeout(()=>{if(my===gen&&st==='load'){st='fail';paint()}},15000);
 try{await sdk();if(my!==gen)return;
  stop=fs.onSnapshot(fs.query(col(),fs.orderBy('kreirano','desc'),fs.limit(LIM)),{includeMetadataChanges:true},s=>{if(my!==gen)return;cached=s.metadata.fromCache;
   if(cached&&st!=='ok')return;clearTimeout(watch);if(st!=='ok'){st='ok';useName()}put('lista-sifra',code);
   items=s.docs.map(d=>{const v=d.data({serverTimestamps:'estimate'});return{id:d.id,tekst:String(v.tekst??''),del:v.del==='napravi'?'napravi':'kupi',ime:String(v.ime??''),gotovo:v.gotovo===true,k:v.kreirano?.toMillis?.()||0,wait:d.metadata.hasPendingWrites}});paint()},
   e=>{if(my!==gen)return;clearTimeout(watch);if(denied(e))return lock(true);st='fail';paint()})}
 catch(e){if(my===gen){clearTimeout(watch);st='fail';paint()}}};
const newDoc=v=>{const r=fs.doc(col());return fs.setDoc(r,{tekst:v.tekst,del:v.del,ime:v.ime,gotovo:v.gotovo,kreirano:fs.serverTimestamp()})};
const act=p=>p.catch(()=>{note=x('actfail');paint()});
const add=async()=>{const t=ui.txt.value.trim().slice(0,MAX);if(!t||job||st!=='ok')return;const me={},ime=ui.who.value.trim().slice(0,NAME);setName(ime);edit=!ime;job=me;note=x('saving');paint();
 const slow=setTimeout(()=>{if(job===me){note=x('slow');paint()}},6000);
 try{await newDoc({tekst:t,del:ui.sec.value,ime,gotovo:false});if(job===me){if(ui.txt.value.trim().slice(0,MAX)===t)ui.txt.value='';put('lista-tekst',ui.txt.value);note=''}}
 catch(e){if(job===me)note=x('addfail')}finally{clearTimeout(slow);if(job===me){job=null;paint();}}};
const line=z=>{const b=el('input',{type:'checkbox',checked:z.gotovo,id:'l-'+z.id});b.setAttribute('aria-label',x(z.gotovo?'undone':'done')+': '+z.tekst);b.onchange=()=>{note='';act(fs.updateDoc(fs.doc(col(),z.id),{gotovo:b.checked}))};
 const meta=[z.ime?x('by')+' '+z.ime:'',z.wait?x('sending'):''].filter(Boolean).join(' · ');
 const d=el('button',{className:'ld',type:'button',title:x('del')},'×');d.setAttribute('aria-label',x('del')+': '+z.tekst);d.onclick=()=>{note='';gone=z;clearTimeout(goneT);goneT=setTimeout(()=>{gone=null;paint()},30000);act(fs.deleteDoc(fs.doc(col(),z.id)));paint();ui.undo.focus({preventScroll:true})};
 return el('div',{className:'li'+(z.gotovo?' ok':'')},el('label',{},b,el('span',{},el('span',{className:'lt'},z.tekst),meta?el('span',{className:'s'},meta):null)),d)};
const build=()=>{const f=(id,e)=>(e.id=id,e);ui={h:el('h1'),warn:el('p',{className:'s'}),
 cf:el('form'),cl:el('label',{htmlFor:'lcode'}),ci:f('lcode',el('input',{type:'password',autocomplete:'off',maxLength:100})),cb:el('button',{className:'btn'}),ch:el('p',{className:'s'}),ce:el('p',{className:'lerr',role:'alert'}),
 off:el('p',{className:'note lerr'}),af:el('form',{className:'la'}),tl:el('label',{htmlFor:'ltxt',className:'s'}),txt:f('ltxt',el('input',{type:'text',maxLength:MAX,autocomplete:'off',value:get('lista-tekst')})),sl:el('label',{htmlFor:'lsec',className:'s'}),sec:f('lsec',el('select',{},el('option',{value:'kupi'}),el('option',{value:'napravi'}))),wl:el('label',{htmlFor:'lwho',className:'s'}),who:f('lwho',el('input',{type:'text',maxLength:NAME,autocomplete:'given-name'})),wb:el('div'),me:el('p',{className:'lme'}),mt:el('span'),mc:el('button',{type:'button'}),ab:el('button',{className:'btn add'}),
 note:el('p',{className:'s',role:'status'}),un:el('div',{className:'lu'}),ut:el('span'),undo:el('button',{className:'btn',type:'button'}),msg:el('p'),rt:el('button',{className:'btn',type:'button'}),body:el('div'),out:el('button',{className:'lo',type:'button'})};
 if(get('lista-del')==='napravi')ui.sec.value='napravi';
 ui.cf.append(ui.ch,ui.cl,el('div',{className:'lr'},ui.ci,ui.cb),ui.ce);
 ui.af.append(ui.tl,ui.txt,ui.l2=el('div',{className:'l2'},el('div',{},ui.sl,ui.sec),ui.wb),ui.me,ui.ab,ui.note);ui.wb.append(ui.wl,ui.who);ui.me.append(ui.mt,ui.mc);ui.un.append(ui.ut,ui.undo);
 root.append(ui.h,ui.warn,ui.cf,ui.off,ui.af,ui.un,ui.msg,ui.rt,ui.body,ui.out);
 ui.txt.oninput=()=>put('lista-tekst',ui.txt.value);ui.sec.onchange=()=>put('lista-del',ui.sec.value);ui.who.oninput=()=>setName(ui.who.value);ui.mc.onclick=()=>{edit=true;paint();ui.who.focus({preventScroll:true})};
 ui.cf.onsubmit=e=>{e.preventDefault();const c=ui.ci.value.trim();if(!c)return;if(/[/]|^\.{1,2}$|^__.*__$/.test(c)){err=x('bad');return paint()}code=c;ui.ci.value='';connect()};
 ui.af.onsubmit=e=>{e.preventDefault();add()};ui.rt.onclick=()=>connect();ui.out.onclick=()=>lock(false);
 ui.undo.onclick=()=>{const z=gone;if(!z)return;gone=null;clearTimeout(goneT);note='';act(newDoc(z));paint()}};
const paint=()=>{if(!ui)return;const u=ui,ok=st==='ok',T=(e,k)=>e.textContent=x(k);
 T(u.h,'h');T(u.warn,'warn');T(u.ch,'codeh');T(u.cl,'code');T(u.cb,'open');u.ce.textContent=err;u.ce.hidden=!err;u.cf.hidden=st!=='code';
 u.af.hidden=!ok;T(u.tl,'what');T(u.sl,'part');T(u.wl,'who');u.sec.options[0].textContent=x('kupi');u.sec.options[1].textContent=x('napravi');u.wb.hidden=!edit;u.l2.style.gridTemplateColumns=edit?'':'1fr';u.me.hidden=edit;u.mt.textContent=x('as')+' '+u.who.value.trim();T(u.mc,'chg');T(u.ab,'add');u.ab.disabled=!!job;u.note.textContent=note;u.note.hidden=!note;
 T(u.off,'off');u.off.hidden=!(ok&&(cached||!navigator.onLine));
 u.un.hidden=!(ok&&gone);u.ut.textContent=gone?x('gone')+': '+gone.tekst:'';T(u.undo,'undo');
 u.msg.hidden=ok||st==='code';T(u.msg,st==='fail'?'fail':'load');u.rt.hidden=st!=='fail';T(u.rt,'retry');T(u.out,'other');u.out.hidden=st==='code';
 const f=document.activeElement?.id;
 u.body.replaceChildren(...(!ok?[]:['kupi','napravi'].flatMap(k=>{const a=items.filter(z=>z.del===k).sort((p,q)=>p.gotovo-q.gotovo||q.k-p.k);return[el('h2',{},x(k)),...(a.length?a.map(line):[el('p',{className:'s'},x('empty'))])]})));
 if(f?.startsWith('l-'))document.getElementById(f)?.focus({preventScroll:true})};
for(const e of['online','offline'])addEventListener(e,()=>{if(shown)paint()});
return{init(o){lg=o.lang;root=document.getElementById('lista');build();paint()},lang(l){lg=l;if(st==='code'&&err)err=x('bad');if(!job)note='';paint()},show(){shown=true;if(code&&st!=='ok'&&!stop)connect()}};
})();
