// Две оцени: «нова» (ставките се множат; по неа се рангира) и «ChatGPT» (збир на поени, за споредба). Чисти функции, без DOM.
const Modeli=(()=>{
const E=Math.exp,mx=Math.max,pow=Math.pow;
// Мокар термометар (Stull 2011) од температура и влажност: дали врнежот е дожд или снег
const wet=(T,H)=>T*Math.atan(.151977*Math.sqrt(H+8.313659))+Math.atan(T+H)-Math.atan(H-1.676331)+.00391838*pow(H,1.5)*Math.atan(.023101*H)-4.686035;
const soft=T=>E(-pow(mx(0,T+1)/4,2));
const cold=T=>E(-pow(mx(0,-8-T)/12,2));
// Нова оцена: крива за секоја ставка (0–1) и степен во производот
const N={w:{snow:.40,wind:.22,vis:.20,temp:.10,sun:.08},
 wind:v=>E(-Math.LN2*pow(v/50,3)),fresh:s=>(1-E(-s/6))*E(-pow(mx(0,s-15)/25,2)),vis:d=>1-E(-pow(d/1.2,1.3)),temp:T=>T>-4?E(-pow(mx(0,T+2)/7,2)):cold(T),sun:x=>.4+.6*(1-E(-3*x)),rain:r=>E(-r/1.2),trip:t=>E(-pow(t/240,1.5))};
// ChatGPT: кривите и поените од неговата порака. Каде што даде само принцип (снег, гужва, сонце), дополнувањето е наше.
const G={wind:v=>E(-pow(v/35,2)),fresh:s=>1-E(-s/8),vis:d=>1-E(-pow(d/2,2)),temp:T=>E(-pow(mx(0,T+2)/5,2))*cold(T),rain:r=>E(-pow(r/1.5,2)),trip:t=>E(-pow(t/45,2)),crowd:[.9,.7,.45,.25],
 all:{snow:25,wind:20,vis:15,temp:10,lift:10,crowd:8,trip:7,sun:5},ski:{snow:35,wind:20,vis:15,temp:10,lift:15,crowd:5},sunny:{sun:25,vis:20,snow:20,wind:15,temp:10,lift:5,trip:5}};
const BW=[.4,.35,.25];
// Непознат податок не добива ни нула ни максимум: неговите поени се вадат, а другите се прерачунуваат на 100
const sum=(w,q)=>{let a=0,b=0;for(const k in w)if(q[k]!=null){a+=w[k]*q[k];b+=w[k]}return 100*a/b};
// h: часовна прогноза, d: 'YYYY-MM-DD', from: прв час (9–14), min: минути пат, crowd: 1–4
const calc=(h,d,from,min,crowd)=>{const s=h.time.indexOf(d+'T09:00');if(s<48||!h.snowfall||!h.relative_humidity_2m)return null;
 const add=(a,b,f)=>{let z=0;for(let k=a;k<b;k++)z+=f(k)||0;return z},T=k=>h.temperature_2m[k];
 const rainAt=k=>(h.precipitation[k]||0)/(1+E(-(wet(T(k),h.relative_humidity_2m[k]??90)-1)/.4));
 const f0=add(s-24,s,k=>h.snowfall[k])+.5*add(s-48,s-24,k=>h.snowfall[k]);
 // Мраз: топење или дожд, па ноќно замрзнување; новиот снег го покрива
 const melt=1-E(-add(s-36,s-12,k=>mx(0,T(k)))/12-add(s-36,s,rainAt)/3),frz=1-E(-add(s-12,s,k=>mx(0,-1-T(k)))/10),I=melt*frz*(1-N.fresh(f0));
 const nq={snow:0,wind:0,vis:0,temp:0,sun:0,rain:0},gq={snow:0,wind:0,vis:0,temp:0,sun:0};let W=0,VW=0,n=0,K=0;const bl=[],raw={t:0,g:0,rain:0,snow:f0,sun:0,vis:0,share:0};
 for(let k=s+mx(0,Math.min(5,from-9));k<s+6;k++){const b=(k-s)>>1,w=BW[b]/2,f=f0+add(s,k,i=>h.snowfall[i]),r=rainAt(k),v=h.wind_gusts_10m[k]||0,V=h.visibility?.[k],sun=(h.sunshine_duration[k]||0)/3600;
  const a={snow:(.65+.35*N.fresh(f))*E(-I*I)*soft(T(k)),wind:N.wind(v),vis:V==null?null:N.vis(V/1000),temp:N.temp(T(k)),sun:N.sun(sun),rain:N.rain(r)};
  const c={snow:(.6+.4*G.fresh(f))*E(-2*I*I)*soft(T(k))*G.rain(r),wind:G.wind(v),vis:V==null?null:G.vis(V/1000),temp:G.temp(T(k)),sun};
  K++;raw.t+=T(k);raw.g=mx(raw.g,v);raw.rain+=r;raw.sun+=sun;raw.vis+=(V||0)/1000;
  let p=0,pw=0;for(const i in N.w)if(a[i]!=null){p+=N.w[i]*Math.log(mx(.02,a[i]));pw+=N.w[i]}const q=E(p/pw)*a.rain;
  n+=w*q;W+=w;if(V!=null)VW+=w;(bl[b]??=[]).push(q);for(const i in nq)nq[i]+=w*(a[i]||0);for(const i in gq)gq[i]+=w*(c[i]||0)}
 for(const i in nq)nq[i]=i==='vis'?(VW?nq[i]/VW:null):nq[i]/W;for(const i in gq)gq[i]=i==='vis'?(VW?gq[i]/VW:null):gq[i]/W;
 nq.trip=N.trip(min);Object.assign(gq,{lift:null,crowd:G.crowd[crowd-1],trip:G.trip(min)});
 raw.t/=K;raw.share=raw.sun/K;raw.vis=VW?raw.vis/K:null;
 let bb=-1,bv=-1;bl.forEach((x,i)=>{const m=x.reduce((p,q)=>p+q,0)/x.length;if(m>bv+1e-9){bv=m;bb=i}});
 return{n:100*n/W*nq.trip,g:sum(G.all,gq),ski:sum(G.ski,gq),sunny:sum(G.sunny,gq),nq,gq,raw,best:[9+2*bb,11+2*bb]}};
return{calc,N,G}})();
if(typeof module!=='undefined')module.exports=Modeli;
