/* ---------- tela inicial: alguém do curso liga ----------
   atender, ouvir a fala e tocar na palavra que falta abre a situation. Cada situation tem as suas palavras,
   e cada abertura traz outra ligação e outra palavra. No modo oculto quem liga é desconhecido e nada é gravado */
const CALL=(()=>{
let C=store.get('ec-call',{last:[],u:{}}); // last: últimas situations que ligaram; u: {situation: quantas palavras dela já saíram}
let o=null,fase='',errou=0,escondido=0,vocab=null;
const h=document.createElement('dialog');h.id='home';h.setAttribute('aria-label','home');
h.innerHTML='<div class="halo"></div><div class="htop"><button type="button" class="modo"></button><button type="button" class="hl">Lessons</button></div><div class="hc"><button type="button" class="hb" aria-label="hear it again"></button><h2></h2><p aria-live="polite"></p></div><div class="hf"></div>';
body.append(h);const q=x=>h.querySelector(x);

/* ---------- as palavras ---------- */
const miolo=w=>w.replace(/[.,!?"]/g,''),sorte=t=>{let n=2166136261;for(const c of t)n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822507);return (n^n>>>13)>>>0};
const palavras=()=>vocab||(vocab=new Set(S.flatMap(s=>s.f.flatMap(f=>f.w.map(w=>miolo(w[0])))).filter(w=>/^[a-z][a-z']*$/.test(w)&&w.length>2)));
// soam iguais: as duas nunca aparecem juntas, porque só o som decide
const IGUAIS=['there their they\'re','your you\'re','two too','its it\'s','know no','right write','for four','buy bye by','hear here','our hour are','son sun','meet meat','week weak','see sea','eight ate','new knew','where wear we\'re','whose who\'s','one won','would wood','mail male','read red','some sum','dear deer','wait weight','than then'].map(x=>x.split(' '));
const soa=(a,b)=>a.replace(/'/g,'')===b.replace(/'/g,'')||IGUAIS.some(g=>g.includes(a)&&g.includes(b));
const longe=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(p[j]+1,n[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=n}return p[b.length]};
// todas as palavras que uma situation pode pedir, em ordem embaralhada e sempre a mesma
// fala comprida (mais de 12 palavras) vira trechos, cortados na vírgula ou no ponto. cada item: [fala, palavra, texto, início e fim do trecho]
function senhas(s){const r=[];s.f.forEach((f,j)=>{const t=[];let a=0;f.w.forEach((w,i)=>{if(i===f.w.length-1||f.w.length>12&&/[.,!?]$/.test(w[0])){t.push([a,i+1]);a=i+1}});
  for(const [a,z] of t)if(z-a>1&&z-a<13)for(let k=a;k<z;k++){const m=miolo(f.w[k][0]),b=k?m:m.toLowerCase();if(palavras().has(b))r.push([j,k,b,a,z])}});
  return r.sort((a,b)=>sorte(s.id+a)-sorte(s.id+b))}
const outras=w=>[...palavras()].filter(x=>x!==w&&!soa(x,w)).map(x=>[longe(x,w)+Math.abs(x.length-w.length)*.3,x]).sort((a,b)=>a[0]-b[0]).slice(0,7).sort(()=>Math.random()-.5).slice(0,2).map(x=>x[1]);

/* ---------- quem liga ---------- */
// no jogo, o que ele mais precisa agora; no oculto, qualquer uma. nunca quem ligou há pouco
const novas=s=>(C.u[s.id]||0)<senhas(s).length; // ainda tem palavra que nunca saiu
function quemLiga(){if(oculto){const l=S.filter(s=>!C.last.includes(s.id)&&novas(s)),f=l.length?l:S.filter(s=>!C.last.includes(s.id));return {s:f[Math.floor(Math.random()*f.length)],mode:'listen'}}
  const l=rank({S,P,A,M,here:null});for(const s of S)if(!P[s.id]&&!l.some(x=>x.s===s))l.push({s,mode:'listen'});for(const s of S)if(!l.some(x=>x.s===s))l.push({s,mode:'listen'});
  const longe4=l.filter(x=>!C.last.slice(-4).includes(x.s.id));return longe4.find(x=>novas(x.s))||longe4[0]}
const gente=n=>/^[A-Z]/.test(n)?n:n.length<2?'Someone':'The '+n;
function toca(){halt();const c=quemLiga(),s=c.s,l=senhas(s),n=C.u[s.id]||0,[j,k,w,a,z]=l[n%l.length];
  C.u[s.id]=n+1;C.last=[...C.last,s.id].slice(-10);store.set('ec-call',C);
  o={s,mode:c.mode||'listen',j,k,w,a,z,f:s.f[j],nome:oculto?'Unknown':gente(s.c[s.f[j].q]||s.f[j].q)};fase='toca';errou=0;tons(h,s.h);load(s).catch(()=>{});
  h.dataset.f=fase;q('h2').textContent=o.nome;q('p').textContent=oculto?'is calling':'is calling · '+s.t;
  q('.hf').innerHTML='<button type="button" class="nao">Not Now</button><button type="button" class="sim">Answer</button>';pintaModo()}
function atende(){fase='fala';h.dataset.f=fase;const {f,k,w,a,z}=o,cap=k===0,m=t=>cap?t[0].toUpperCase()+t.slice(1):t;
  open(S.indexOf(o.s),{mode:o.mode});
  q('h2').innerHTML=f.w.slice(a,z).map((x,i)=>{if(i+a!==k)return esc(x[0]);const c=miolo(x[0]),p=x[0].indexOf(c);return '<span class="junto">'+esc(x[0].slice(0,p))+'<span class="vao" style="--n:'+c.length+'">&nbsp;</span>'+esc(x[0].slice(p+c.length))+'</span>'}).join(' ');
  q('p').textContent=oculto?'what did they say?':'what did '+o.nome.replace(/^The/,'the').replace(/^Someone/,'they')+' say?';
  q('.hf').innerHTML=[w,...outras(w)].sort(()=>Math.random()-.5).map(x=>'<button type="button" data-w="'+esc(x)+'">'+esc(m(x))+'</button>').join('');repete()}
function repete(){if(fase==='fala'){const {f,a,z}=o;seg(Math.max(0,(a?f.w[a][1]:f.s)-.05),z<f.w.length?f.w[z-1][2]+.06:f.e,()=>{})}}
function escolhe(b){if(fase!=='fala'||b.disabled)return;
  if(b.dataset.w!==o.w){errou++;b.disabled=true;anima(q('h2'),[{translate:'0'},{translate:'-12px'},{translate:'12px'},{translate:'0'}],{duration:260});return repete()}
  fase='certo';h.dataset.f=fase;halt();const v=q('.vao'),a=b.getBoundingClientRect();v.textContent=b.textContent;v.classList.add('cheio');const c=v.getBoundingClientRect();
  anima(v,[{translate:(a.x-c.x)+'px '+(a.y-c.y)+'px',scale:'.5'},{translate:'0 0',scale:'1'}],{duration:480,easing:MOLA});setTimeout(()=>entra(c.x+c.width/2,c.y+c.height/2),still?200:750)}
function entra(x,y){if(!h.open||fase!=='certo')return;const a=anima(h,[{clipPath:`circle(150% at ${x}px ${y}px)`},{clipPath:`circle(0% at ${x}px ${y}px)`}],{duration:560,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});
  setMode(o.mode);start();const f=()=>{fase='';h.close();a?.cancel()};if(a)a.onfinish=f;else f()}
h.onclick=e=>{const b=e.target.closest('button');if(!b||b.matches('.modo'))return;
  if(b.matches('.sim'))atende();else if(b.matches('.nao')){toca();anima(q('.hc'),[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0'}],{duration:360})}
  else if(b.matches('.hb')){if(fase==='toca')atende();else repete()}
  else if(b.matches('.hl')){halt();fase='';h.close();$('where').click()}else if(b.dataset.w)escolhe(b)};
h.addEventListener('cancel',()=>{halt();fase=''}); // Esc: sai da ligação e para a fala na hora
/* ---------- o telefone vivo ----------
   o disco é um olho que segue o dedo; tocando, o fone pula; na fala, ele sobe e o fio treme com a força da voz;
   errou, o olho fecha um pouco e o fone desce; acertou, o fone dá uma volta e o disco gira */
const FONE=(()=>{const b=q('.hb');b.innerHTML='<svg viewBox="0 0 240 210" aria-hidden="true"><path class="fio"/><g class="corpo"><path class="base" d="M84 92H156Q165 92 170 100L208 178Q217 200 194 200H46Q23 200 32 178L70 100Q75 92 84 92Z"/><circle class="disco" cx="120" cy="146" r="43"/><g class="furos">'+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return '<circle cx="'+(120+31*Math.cos(a)).toFixed(1)+'" cy="'+(146+31*Math.sin(a)).toFixed(1)+'" r="6.500"/>'}).join('')+'</g><g class="olho"><circle class="iris" r="17" cx="120" cy="146"/><circle class="pupila" r="8" cx="120" cy="146"/></g></g><path class="gancho" d="M14 64V52C14 18 62 8 120 8S226 18 226 52V64Q226 76 214 76H180Q168 76 168 64V50H72V64Q72 76 60 76H26Q14 76 14 64Z"/></svg>';
  const c=x=>b.querySelector(x),corpo=c('.corpo'),gancho=c('.gancho'),fio=c('.fio'),furos=c('.furos'),olho=c('.olho'),pup=c('.pupila');
  let y=0,r=0,vy=0,vr=0,giraD=0,px=0,py=0,mx=.5,my=.5,mexe=0,abreO=1,v=0,certo=0,ant=0,pula=0,pico=0;
  h.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;mexe=performance.now()});h.addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;mexe=performance.now()});
  function quadro(t){requestAnimationFrame(quadro);if(!h.open){ant=t;return}const dt=Math.min(40,t-ant)/16.7;ant=t;
    const som=!au.paused;v+=((som?lvl:0)-v)*.35;pico=fase==='toca'?0:Math.max(pico,v);if(fase==='certo'){if(!certo)certo=t}else certo=0;
    // toque: duas rajadas e um silêncio, como telefone de verdade
    const p=t%2100,toc=fase==='toca'&&!still&&(p<620||p>820&&p<1440);
    let ay=0,ar=0;if(toc){ay=-10-9*Math.abs(Math.sin(t/38));ar=7*Math.sin(t/24)}else if(fase==='fala'){ay=-24+(errou?9:0)-v*10;ar=-9+(som?Math.sin(t/90)*v*9:0)}else if(certo){ay=-30;ar=-360}
    if(still){y=ay;r=ar%360}else{vy+=(ay-y)*.16*dt;vy*=.72**dt;y+=vy*dt;vr+=(ar-r)*(certo?.05:.2)*dt;vr*=.7**dt;r+=vr*dt}if(!certo&&r<-200){r+=360}
    gancho.setAttribute('transform','translate(0 '+(y+30).toFixed(1)+') rotate('+r.toFixed(1)+' 120 44)');
    pula+=((toc?1:0)-pula)*.25;const a=1+pula*.035*Math.sin(t/38)+v*.04;corpo.setAttribute('transform','translate(120 200) scale('+(2-a).toFixed(3)+' '+a.toFixed(3)+') translate(-120 -200)');
    giraD+=(certo?14:toc?1.2:v*7)*dt;furos.setAttribute('transform','rotate('+(still?0:giraD%360).toFixed(1)+' 120 146)');
    // o olho: segue o dedo; sem dedo, passeia. pisca a cada 4 s
    const k=b.getBoundingClientRect(),livre=t-mexe>2500,dx=livre?Math.sin(t/1300)*120:mx-k.x-k.width/2,dy=livre?Math.cos(t/1900)*50:my-k.y-k.height*.7,m=Math.hypot(dx,dy)||1,f=Math.min(8,m/14);px+=(dx/m*f-px)*.18;py+=(dy/m*f-py)*.18;if(still)px=py=0;
    pup.setAttribute('transform','translate('+px.toFixed(1)+' '+py.toFixed(1)+') scale('+(1+v*.45).toFixed(2)+')');pup.setAttribute('transform-origin','120 146');
    const pisca=!still&&t%4100<130?.08:fase==='fala'&&errou&&!som?.6:1;abreO+=(pisca-abreO)*.5;olho.setAttribute('transform','translate(120 146) scale(1 '+abreO.toFixed(2)+') translate(-120 -146)');
    // o fio: do fone ao corpo, enrolado; a voz estica as voltas
    const g=(r%360)*Math.PI/180,x0=120+(-77)*Math.cos(g)-(30)*Math.sin(g),y0=44+y+30+(-77)*Math.sin(g)+30*Math.cos(g),x1=44,y1=182;let s='';const N=56;
    for(let i=0;i<=N;i++){const z=i/N,e=Math.sin(Math.PI*z),w=(5+v*17)*Math.min(1,e*3)*Math.sin(z*Math.PI*14+(som?t/55:0));s+=(i?'L':'M')+((1-z)*x0+z*x1-e*34+w).toFixed(1)+' '+((1-z)*y0+z*y1+e*6).toFixed(1)}fio.setAttribute('d',s)}
  requestAnimationFrame(quadro);return {teste:()=>({y:Math.round(y),r:Math.round(r),v:+v.toFixed(2),pico:+pico.toFixed(2),fio:fio.getAttribute('d').length})}})();
function abre(){if(!h.open)h.showModal();toca()}

/* ---------- modo jogo ou oculto ---------- */
function pintaModo(){body.classList.toggle('oculto',oculto);for(const b of document.querySelectorAll('.modo')){b.setAttribute('role','switch');b.setAttribute('aria-checked',oculto);b.setAttribute('aria-label','ghost mode: nothing is saved');
  if(!b.firstChild)b.innerHTML='<i>'+svg('game',22)+'</i><i>'+svg('ghost',22)+'</i><b></b>';b.lastChild.textContent=oculto?'Ghost':'Game'}}
function troca(){sossega();halt();gravaDia();oculto=!oculto;store.set('ec-modo',oculto?'ghost':'game');sujo=false;resto=0;le();
  if(!oculto&&window.claude?.use)sync().catch(()=>{});
  pintaModo();setMode('listen');if(h.open)toca();if($('map').open){if(mb===3)mb=sit.b;drawMap()}}
function le(){P=oculto?{}:store.get('ec-progress',{});M=oculto?[]:store.get('ec-mistakes',[]);A=oculto?{}:store.get('ec-at',{});Y=oculto?{}:store.get('ec-days',{});MI.poe(oculto?{}:store.get('ec-missions',{}))}

/* ---------- recomeçar: apaga o progresso, com volta ---------- */
const CH=['ec-progress','ec-at','ec-mistakes','ec-days','ec-missions'],vazio=()=>!Object.keys(P).length&&!M.length;
const rodape=()=>oculto?'':'<div class="zera">'+(vazio()?store.get('ec-backup',null)?'<button type="button" data-z="volta">Undo Start Over</button>':'':'<button type="button" data-z="pede">Start Over</button>')+'</div>';
function zera(){gravaDia();store.set('ec-backup',Object.fromEntries(CH.map(k=>[k,store.get(k,null)])));const velho={P,M,Y,N:MI.tudo()},at=Date.now();
  for(const k of CH)localStorage.removeItem(k);store.set('ec-reset',at);le();sujo=false;resto=0;
  // no banco fica a data: outro aparelho apaga o que tem antes de juntar
  save('progress/_reset',{id:'_reset',at});for(const id in velho.P)save('progress/'+id,{id,m:0,at:0,r:0});for(const m of velho.M)save('mistakes/'+m.id,{id:m.id});for(const id in velho.Y)save('days/'+id,{id,s:0,w:0,w1:0});for(const id in velho.N)save('missions/'+id,{});setMode('listen')}
function desfaz(){const b=store.get('ec-backup',null);if(!b)return;for(const k of CH)if(b[k])store.set(k,b[k]);localStorage.removeItem('ec-backup');le();
  for(const id in P)put(id);for(const m of M)save('mistakes/'+m.id,m);for(const id in Y)save('days/'+id,Y[id]);for(const r of Object.values(MI.tudo()))save('missions/'+r.id,r);setMode('listen')}
addEventListener('click',e=>{if(e.target.closest('.modo'))return troca();const z=e.target.closest('[data-z]');if(!z)return;const k=z.dataset.z,c=z.closest('.zera');
  if(k==='pede')c.innerHTML='<p>Erase all your progress?</p><button type="button" data-z="fica">Keep It</button><button type="button" data-z="apaga">Erase</button>';
  else{if(k==='apaga')zera();if(k==='volta')desfaz();const y=$('maps').scrollTop,b=mb;drawMap();tab(b);$('maps').scrollTop=y}});

/* ---------- toda abertura começa por aqui ---------- */
document.addEventListener('visibilitychange',()=>{if(document.hidden)escondido=Date.now();else if(S&&!window.semInicio&&Date.now()-escondido>18e5&&(!document.querySelector('dialog[open]')||h.open&&fase==='toca'))abre()});
pronto1.then(()=>{pintaModo();if(!window.semInicio)abre()});
return {abre,senhas,outras,soa,rodape,pintaModo,teste:()=>({fase,id:o?.s.id,w:o?.w,j:o?.j,nome:o?.nome,errou,fone:FONE.teste(),aberta:h.open})}})();
