const MODES=['listen','repeat','write','talk'];
let D,S,cur=0,sit,mode='listen',li=0,st='idle',role='b',run=0,stopAt=null,onEnd=null,timer=null,turn=null,hue=88,missed={},using=false,own='',sample=null,db=null,busy=null;
let P=oculto?{}:store.get('ec-progress',{}),M=oculto?[]:store.get('ec-mistakes',[]),A=oculto?{}:store.get('ec-at',{}),Y=oculto?{}:store.get('ec-days',{}); // Y: treino por dia. A: A: {id:{at: último treino, r: revisões feitas}}
const blobs={};

/* ---------- dados ---------- */
const lesson=s=>D.lessons.find(l=>l.b===s.b&&l.n===s.l);
const bits=id=>{const m=P[id]||0;return [1,2,4,8].filter(b=>m&b).length};
function load(s){return blobs[s.id]||(blobs[s.id]=fetch('a/'+s.id+'.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{delete blobs[s.id];throw e}))}

/* ---------- uma situation ---------- */
function halt(){run++;MIC.para();clearTimeout(timer);timer=null;turn=null;stopAt=null;onEnd=null;au.pause()}
const quem=q=>sit.c[q]||q;
function open(i,opt={}){
  halt();own='';cur=(i+S.length)%S.length;sit=S[cur];missed={};using=false;li=0;closeGuide();
  $('wt').textContent=sit.t;$('wl').textContent='English '+sit.b+' · Lesson '+sit.l+' · '+sit.n+' of '+doLes(sit.b,sit.l).length;
  let k=0;$('h1').innerHTML=sit.t.split(' ').map(w=>'<span>'+[...w].map(c=>'<i style="--i:'+(k++)+'">'+esc(c)+'</i>').join('')+'</span>').join(' ');$('h1').setAttribute('aria-label',sit.t);
  const L=lesson(sit);$('learn').textContent=L.c;$('gram').textContent=L.g.split('; ').slice(0,2).join(' · ');fit();
  const qs=[...new Set(sit.f.map(f=>f.q))];role=qs[1]||qs[0];
  $('reel').innerHTML=sit.f.map((f,j)=>{const t=!j||sit.f[j-1].q!==f.q;return '<li class="'+(t?'turn':'')+'"><button type="button" data-j="'+j+'">'+(t&&qs.length>1?'<small data-q="'+f.q+'">'+esc(quem(f.q))+'</small><br>':'')+f.w.map((w,x)=>'<span class="w" data-x="'+x+'">'+esc(w[0])+'</span>').join(' ')+'</button></li>'}).join('');
  au.removeAttribute('src');som();
  load(S[(cur+1)%S.length]).catch(()=>{});
  store.set('ec-last',sit.id);if(location.hash!=='#'+sit.id)history.replaceState(null,'','#'+sit.id);
  setMode(opt.mode||'listen');if(opt.play)start();
}
let wait=null;
// baixa o áudio da situation aberta. sem rede, volta ao play: o próximo toque no anel tenta de novo
function som(){const s=sit;load(s).then(u=>{if(sit!==s||au.getAttribute('src'))return;au.src=u;au.defaultPlaybackRate=au.playbackRate=vel();if(wait){const f=wait;wait=null;f()}})
  .catch(()=>{if(sit!==s)return;if(wait){wait=null;halt();st='idle';body.classList.remove('live');label()}say('no connection. tap the ring')})}
addEventListener('online',()=>{if(sit&&!au.getAttribute('src')&&st==='idle'){say(mode);som()}});
let fitted='';
function fit(){const h=$('h1'),box=$('stage'),k=[sit.id,box.clientWidth,box.clientHeight,document.fonts?.status].join();if(k===fitted)return;fitted=k;h.classList.add('fit');
  // tela larga: o título enche o palco; busca binária, 8 medidas
  if(LARGO.matches){const extra=$('learn').offsetHeight+$('gram').offsetHeight+parseFloat(getComputedStyle($('learn')).marginTop)+4,cabe=s=>{h.style.fontSize=s+'px';return ![...h.children].some(w=>w.offsetWidth>box.clientWidth)&&h.offsetWidth<=box.clientWidth&&h.offsetHeight+extra<=box.clientHeight*.94};
    let a=30,b=Math.floor(Math.min(box.clientHeight*.8,box.clientWidth*.31));while(a<b){const m=Math.ceil((a+b)/2);if(cabe(m))a=m;else b=m-1}h.style.fontSize=a+'px';h.classList.remove('fit');return}
  let s=Math.min(132,box.clientWidth*.31);const room=box.clientHeight*.86;h.style.fontSize=s+'px';
  while(s>30&&([...h.children].some(w=>w.offsetWidth>box.clientWidth)||h.offsetHeight+$('learn').offsetHeight+$('gram').offsetHeight+22>room)){s-=3;h.style.fontSize=s+'px'}h.classList.remove('fit')}
function setMode(m){halt();gravaDia();feito.clear();if(mode==='write')$('q').value='';wait=null;mode=m;st='idle';li=0;missed={};using=false;body.classList.remove('live');body.dataset.mode=m;steps();paint();label();hint()}
function steps(){rail();const m=P[sit.id]||0;$('steps').innerHTML=MODES.map((k,i)=>'<button type="button" data-m="'+k+'" aria-label="'+k+'" aria-pressed="'+(k===mode)+'" class="'+(k===mode?'on ':'')+(m&(1<<i)?'done':'')+'">'+svg(k)+'<span>'+k+'</span></button>').join('')}
function icon(k){$('ico').innerHTML=ICO[k]}
function say(t){$('say').textContent=t}
function label(){icon(st==='idle'?'play':st==='done'?'next':'pause');$('ring').setAttribute('aria-label',st==='idle'?mode:st==='done'?'next situation':'pause');if(st==='idle')say(mode)}
function hint(){$('q').placeholder=fixing?'write it right':mode==='write'&&st!=='idle'&&st!=='done'?'write what you hear':using?'your answer':'write, ask or find'}

/* ---------- falas na tela ---------- */
function paint(){const items=[...$('reel').children];
  items.forEach((el,j)=>{el.classList.toggle('cur',j===li);
    const secret=(mode==='write'&&!(j in missed)&&keys().includes(j)&&(j>=li||st==='idle'))||(mode==='talk'&&sit.f[j].q===role&&j>=li&&!(st==='echo'&&j===li));
    el.querySelectorAll('.w').forEach((w,x)=>{w.className='w';const m=missed[j];
      if(m){w.classList.add(m.gaps.includes(x)?(m.open?'miss':'gap'):'ok')}else if(secret&&st!=='done')w.classList.add('gap');
      else if(j<li||st==='done')w.classList.add('on')})});
  const c=items[li];if(c){const h=$('stage').clientHeight;$('reel').style.transform='translateY('+Math.round(h*.46-c.offsetTop-c.offsetHeight/2)+'px)'}}
if(window.visualViewport)visualViewport.onresize=()=>{document.querySelector('.app').style.height=visualViewport.height<innerHeight-80?visualViewport.height+'px':'';body.classList.toggle('kb',visualViewport.height<innerHeight-80)};
new ResizeObserver(()=>{if(sit){fit();paint()}}).observe($('stage'));

/* ---------- áudio ---------- */
function seg(a,b,then){const r=run;stopAt=b;onEnd=()=>{if(r===run)then()};
  const go=()=>{au.currentTime=a;au.play().catch(()=>{if(r===run){halt();st='idle';label();say('tap the ring')}})};
  if(au.src&&au.readyState)go();else if(au.src)au.addEventListener('loadedmetadata',()=>{if(r===run)go()},{once:true});else{const antes=$('say').textContent;say('loading');wait=()=>{if(r===run){say(antes);seg(a,b,then)}};som()}}
function myTurn(f,then){const r=run,d=Math.max(1.6,(f.e-f.s)*1.2/(vel())+.7);st='turn';say('your turn');turn={t0:performance.now(),d:d*1000};
  timer=setTimeout(()=>{if(r!==run)return;turn=null;then()},d*1000)}
/* só o essencial: escreve as 2 falas que mostram o ponto da lesson, curtas o bastante para guardar de cabeça */
let ks=null;
function keys(){if(ks?.s===sit)return ks.k;const ps=(lesson(sit).p||[]).map(p=>new RegExp(p.has));
  const nota=f=>{const n=f.w.length,t=clean(f.w.map(w=>w[0]).join(' '));return 3*Math.min(2,ps.filter(p=>p.test(t)).length)+(n>=4&&n<=10?3:n===3?1:n>10?-1:-4)-(/\d.*\d/.test(t)?3:0)};
  ks={s:sit,k:sit.f.map((f,j)=>[nota(f),j]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,2).map(a=>a[1]).sort((a,b)=>a-b)};return ks.k}
function start(from=0){halt();closeGuide();using=false;own='';li=from;if(mode==='write')li=keys().find(j=>j>=from)??keys()[0];st='play';body.classList.add('live');missed={};label();hint();paint();say(mode);
  ({listen,repeat,write:dictate,talk})[mode]()}
// falas já feitas no passo atual: o passo só conta quando todas passaram, também se ele começou pelo meio
const feito=new Set();const completo=()=>(mode==='write'?keys():sit.f.map((_,j)=>j)).every(j=>feito.has(j));
// primeiro passo que falta numa situation começada
const falta=id=>{const m=P[id]||0;return m&&m<15?MODES.find((_,i)=>!(m&1<<i)):'listen'};
function listen(){seg(Math.max(0,sit.f[li].s-.02),sit.f[sit.f.length-1].e,finish)}
function repeat(){const f=sit.f[li];st='play';label();say('listen');paint();
  // shadowing: ouve a fala e depois fala junto com ela, por cima da voz. Falar sozinho fica no talk
  seg(f.s,f.e,()=>{st='turn';say('say it together');later(()=>seg(f.s,f.e,()=>later(()=>{feito.add(li);if(++li<sit.f.length)repeat();else{li--;finish()}},350)),450)})}
function dictate(){const f=sit.f[li];mexeu=performance.now();st='play';label();paint();say((keys().indexOf(li)+1)+' of '+keys().length);hint();seg(f.s,f.e,()=>{st='write';label();icon('repeat');$('ring').setAttribute('aria-label','hear it again')})}
function talk(){const f=sit.f[li],mine=f.q===role;paint();
  const nx=()=>later(()=>{feito.add(li);if(++li<sit.f.length)talk();else{li--;finish()}},250);
  if(!mine){st='play';label();say(li?'listen':'you are '+(/^[A-Z]/.test(quem(role))?'':'the ')+quem(role));seg(f.s,f.e,nx)}
  else myTurn(f,()=>{st='echo';paint();say('like this');seg(f.s,f.e,nx)})}
function later(f,ms){const r=run;timer=setTimeout(()=>{if(r===run)f()},ms)}
function finish(){const i=MODES.indexOf(mode);feito.add(li);if(completo())mark(sit.id,1<<i);feito.clear();gravaDia();
  if(i<3){const n=MODES[i+1];halt();if(mode==='write')$('q').value='';st='between';icon('next');say('next: '+n);turn={t0:performance.now(),d:1000};prox=n;go=()=>{mode=n;body.dataset.mode=n;steps();start()};later(go,1000)}
  else{halt();st='done';using=true;label();paint();say('now you');hint();steps();useIt()}}

/* ---------- o anel conduz ---------- */
let toque=0;
$('ring').onclick=e=>{if(e.detail){const t=performance.now();if(t-toque<350)return;toque=t} // toque duplo vale um
  if(st==='idle')return start();
  if(st==='done')return open(cur+1);
  if(st==='write'){const f=sit.f[li];return seg(f.s,f.e,()=>{})}
  if(st==='paused')return resume();
  if(st==='between')return go();
  pause()};
let go=()=>{},prox='repeat';
// abriu o mapa ou saiu do app: nada toca nem começa sozinho
function sossega(){if(st==='play'||st==='turn'||st==='echo')pause();else if(st==='between')setMode(prox);else if(st==='write')halt()}
function pause(t='paused'){halt();gravaDia();st='paused';icon('play');$('ring').setAttribute('aria-label','go on');say(t)}
function resume(){const keep=missed;start(li);missed=keep;paint()}
$('steps').onclick=e=>{const b=e.target.closest('button');if(b){setMode(b.dataset.m);start();if(b.dataset.m==='write')$('q').focus({preventScroll:true})}};
$('reel').onclick=e=>{const b=e.target.closest('button');if(!b||swiped)return;const j=+b.dataset.j;
  // o nome é pequeno: vale o toque até 12 px em volta dele
  const q=mode==='talk'&&b.querySelector('small')?.getBoundingClientRect();if(q&&e.detail&&e.clientX<=q.right+12&&Math.abs(e.clientY-q.y-q.height/2)<=22){role=sit.f[j].q;return start()}
  if(mode==='write'){if(j===li&&st==='write')$('ring').click();return}
  if(mode==='listen'){halt();li=j;st='play';label();paint();return seg(sit.f[j].s,sit.f[j].e,()=>{feito.add(j);pause('listen')})}
  start(j)};
$('prev').onclick=()=>open(cur-1);$('next').onclick=()=>open(cur+1);
/* arrastar troca de situation: o gesto começa no palco e acaba onde o dedo soltar. Todo toque novo apaga o anterior */
let swipe=null,swiped=false;
addEventListener('pointerdown',e=>{swiped=false;swipe=e.isPrimary&&$('stage').contains(e.target)?{id:e.pointerId,x:e.clientX,y:e.clientY}:null},true);
addEventListener('pointerup',e=>{const s=swipe;swipe=null;if(!s||s.id!==e.pointerId||!$('stage').contains(e.target))return;const d=e.clientX-s.x,v=e.clientY-s.y;if(Math.abs(d)>56&&Math.abs(d)>Math.abs(v)*1.6){swiped=true;open(cur+(d<0?1:-1))}});
for(const n of ['pointercancel','blur'])addEventListener(n,()=>{swipe=null});
document.addEventListener('touchstart',()=>{},{passive:true}); // sem isto o iPhone não mostra o :active dos botões
$('eye').onclick=e=>{const on=body.classList.toggle('noeyes');e.currentTarget.classList.toggle('on',on);e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.innerHTML=svg(on?'eyeoff':'eye',22)};
addEventListener('keydown',e=>{if(/INPUT|BUTTON/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;if(e.code==='Space'){e.preventDefault();$('ring').click()}if(e.key==='ArrowRight')open(cur+1);if(e.key==='ArrowLeft')open(cur-1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){sossega();gravaDia()}});

// microfone: o áudio para antes, para ele não escrever o que o app fala
$('mic').onclick=()=>{if(dictating()){if(st==='play'){halt();st='write';icon('repeat')}}else if(st!=='idle'&&st!=='done')sossega();MIC.liga($('q'),$('mic'),say)};

/* ---------- relógio: palavras no tempo do áudio, fim de cada trecho ---------- */
let last=0;
function frame(now){requestAnimationFrame(frame);if(!sit)return;conta(now-last);const dt=Math.min(50,now-last);last=now;
  const t=au.currentTime,on=!au.paused;drawRing(now,dt,t,on);falaForma(on);
  if(on){
    if(mode==='listen'&&stopAt>sit.f[li].e+.2){let j=li;while(j<sit.f.length-1&&t>=sit.f[j+1].s-.05)j++;if(j!==li){for(;li<j;li++)feito.add(li);paint()}}
    if(mode!=='write'){const f=sit.f[li],el=$('reel').children[li];f.w.forEach((w,x)=>{const c=el.querySelectorAll('.w')[x].classList;if(c.contains('gap'))return;const n=t>=w[1]-.03&&t<w[2]+.04;c.toggle('on',t>=w[1]-.03);c.toggle('now',n)})}
    if(stopAt!==null&&(t>=stopAt-.01||au.ended)){au.pause();stopAt=null;const f=onEnd;onEnd=null;document.querySelectorAll('.w.now').forEach(w=>w.classList.remove('now'));f&&f()}}
}
au.onended=()=>{if(stopAt!==null){stopAt=null;const f=onEnd;onEnd=null;f&&f()}};
requestAnimationFrame(frame);

/* ---------- mapa: tudo a 2 toques ---------- */
const suggest=()=>rank({S,P,A,M,here:sit})[0];
function drawMap(){const bad=new Set(M.filter(isOpen).map(m=>m.go[0])),todas=rank({S,P,A,M,here:sit});
  const pe='<button type="button" class="forma"><i></i></button><button type="button" class="modo"></button></p>',topo=b=>{if(oculto)return '<p class="sum"><span>nothing is saved</span>'+pe;const q=S.filter(s=>s.b===b),full=q.filter(s=>bits(s.id)===4).length,fix=q.filter(s=>bad.has(s.id)).length,o=todas.find(o=>o.s.b===b)||{s:q.find(s=>!P[s.id]&&s!==sit)||q.find(s=>s!==sit),why:'start here',mode:'listen'},{s:n,why,mode:md}=o;
    return '<button class="next" data-go="'+n.id+'" data-mode="'+md+'" style="--k:'+n.h+'"><span><small>'+esc(why)+'</small><b>'+esc(n.t)+'</b><small>English '+n.b+' · Lesson '+n.l+' · '+esc(lesson(n).c)+'</small></span>'+svg('arrow',26)+'</button><p class="sum"><span>'+full+' of '+q.length+' finished'+(fix?' · '+fix+' to fix':'')+'</span>'+pe};
  $('maps').innerHTML=[1,2].map(b=>'<section id="b'+b+'" aria-label="english '+b+'">'+topo(b)+'<div class="book">'+D.lessons.filter(l=>l.b===b).map(l=>'<div class="les'+(l.b===sit.b&&l.n===sit.l?' cur':'')+'"><b>'+l.n+'</b><div><p>'+esc(l.c)+'</p><div>'+S.filter(s=>s.b===b&&s.l===l.n).map(s=>'<button class="sit'+(s===sit?' here':'')+(bits(s.id)===4?' full':'')+(bad.has(s.id)?' fix':'')+'" data-go="'+s.id+'" style="--k:'+s.h+';--p:'+bits(s.id)+'"><i></i>'+esc(s.t)+'</button>').join('')+'</div></div></div>').join('')+'</div>'+CALL.rodape()+'</section>').join('')+'<section id="b3" aria-label="missions">'+MI.lista()+'</section>';$('mtab').classList.toggle('volta',MI.vencidas()>0);$('mtab').hidden=oculto;CALL.pintaModo();tab(mb)}
// um livro por vez: english 1 mostra só as 10 lessons dele
let mb=1;function tab(b){mb=b;for(const n of [1,2,3])$('b'+n).hidden=n!==b;document.querySelectorAll('.maptop [data-b]').forEach(x=>{x.classList.toggle('on',+x.dataset.b===b);x.setAttribute('aria-pressed',+x.dataset.b===b)});$('maps').scrollTop=0}
$('where').onclick=()=>{sossega();mb=sit.b;drawMap();$('map').showModal();if(sit.l>3)$('maps').querySelector('.les.cur').scrollIntoView({block:'center'})};
$('mapx').onclick=()=>$('map').close();
document.querySelector('.maptop').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)tab(+b.dataset.b)});
$('maps').onclick=e=>{const b=e.target.closest('[data-go]');if(b){$('map').close();open(S.findIndex(s=>s.id===b.dataset.go),{play:true,mode:b.dataset.mode})}};

/* ---------- progresso ---------- */
let chain=Promise.resolve();const save=(p,v)=>{if(db&&!oculto)chain=chain.then(()=>db.doc(p).set(v)).catch(()=>{})};
const put=id=>save('progress/'+id,{id,m:P[id],...A[id]});
// at é o último treino. revisão conta (r+1) quando a situation está completa, a data venceu e ele fez mais que ouvir
function mark(id,bit){if(oculto)return steps();const old=P[id]||0,v=old|bit,a=A[id]||{r:0},now=Date.now();
  if(v!==old||bit>1){const due=old===15&&(!a.at||dayOf(now)-dayOf(a.at)>=dueIn(a));P[id]=v;A[id]={at:now,r:(a.r||0)+(due?1:0)};store.set('ec-progress',P);store.set('ec-at',A);put(id)}steps()}
/* treino por dia: days/AAAA-MM-DD = {id, s: segundos, w: falas escritas, w1: certas de primeira}. O texto dele não é guardado */
let resto=0,mexeu=0,sujo=false;
const hoje=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0'),id=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());return Y[id]||(Y[id]={id,s:0,w:0,w1:0})};
function conta(ms,passo=st){if(!['play','turn','echo','write','ouve','fala','cena'].includes(passo)||passo==='write'&&performance.now()-mexeu>6e4)return; // write parado há 1 min não conta
  resto+=Math.min(1000,ms);if(resto>=1000){resto-=1000;const h=hoje();h.s++;sujo=true;if(h.s%5===0)store.set('ec-days',Y)}}
function escreveu(certa){const h=hoje();h.w++;if(certa)h.w1++;sujo=true}
function gravaDia(){if(!sujo)return;sujo=false;store.set('ec-days',Y);const h=hoje();save('days/'+h.id,{...h})}
for(const n of ['pointerdown','keydown','input'])addEventListener(n,()=>{mexeu=performance.now()},true);
async function syncDias(){const q=await db.collection('days').get(),la={};if(oculto)return;q.docs.forEach(x=>{const v=x.data();if(v?.id)la[v.id]=v});
  for(const id of new Set([...Object.keys(Y),...Object.keys(la)])){const a=Y[id]||{},o=la[id]||{},v={id};for(const k of ['s','w','w1'])v[k]=Math.max(a[k]||0,o[k]||0);
    Y[id]=v;if(['s','w','w1'].some(k=>v[k]!==o[k]))save('days/'+id,{...v})}store.set('ec-days',Y)}
function keep(m){store.set('ec-mistakes',M);save('mistakes/'+m.id,m)}
// o mesmo erro outra vez não vira linha nova: volta a contar como recente
function slip(m){const o=M.find(x=>isOpen(x)&&x.better&&same(x.better,m.better));if(o)Object.assign(o,{t:m.t,why:m.why,last:Date.now(),again:0},m.go.length?{go:m.go,k:m.k||''}:{});else{M.push(m);M=M.slice(-200)}keep(o||m);return o||m}
async function sync(){const d=await claude.use('db');if(!d)return;
  const [a,b]=await Promise.all([d.collection('progress').get(),d.collection('mistakes').get()]);if(oculto)return;const seen={},ms={};
  a.docs.forEach(x=>{const v=x.data();seen[v.id]=v});const z=seen._reset?.at||0;delete seen._reset;if(z>store.get('ec-reset',0)){P={};A={};M=[];Y={};MI.poe({});store.set('ec-days',Y);store.set('ec-reset',z)}b.docs.forEach(x=>{const v=x.data();if(Array.isArray(v.go))ms[v.id]={...v}});db=d;
  for(const id of new Set([...Object.keys(P),...Object.keys(seen)])){const o=seen[id]||{},l=A[id]||{},v=(P[id]||0)|(o.m||0),at=Math.max(o.at||0,l.at||0)||Date.now(),r=Math.max(o.r||0,l.r||0);
    P[id]=v;A[id]={at,r};if(v!==o.m||at!==o.at||r!==(o.r||0))put(id)}
  const when=m=>Math.max(m.last||0,m.again||0,m.done||0);M.forEach(m=>{const o=ms[m.id];if(!o||when(m)>when(o)){ms[m.id]=m;save('mistakes/'+m.id,m)}});M=Object.values(ms).sort((x,y)=>x.id-y.id);
  store.set('ec-progress',P);store.set('ec-at',A);store.set('ec-mistakes',M);if(sit)steps();syncDias().catch(()=>{});MI.junta().catch(()=>{});if(sit&&run===inicio&&st==='idle')setMode(falta(sit.id))}

document.querySelectorAll('[data-i]').forEach(b=>{b.innerHTML=svg(b.dataset.i,+b.dataset.s||22)});

/* ---------- começo ---------- */
let inicio=-1,abriu;const pronto1=new Promise(r=>abriu=r); // enquanto run não muda, ele ainda não tocou em nada
fetch('dados.json').then(r=>r.json()).then(d=>{D=d;S=d.sits;const id=/^#(e\d[\d-]+)/.exec(location.hash)?.[1]||store.get('ec-last','e1-1-1');let i=S.findIndex(s=>s.id===id);if(i<0)i=0;hue=S[i].h;open(i,{mode:falta(S[i].id)});inicio=run;abriu();body.classList.replace('wait','boot');setTimeout(()=>body.classList.remove('boot'),1900);
  document.fonts?.ready.then(()=>{fit();paint()});
  if(window.claude?.use){sync().catch(()=>{});claude.use('sample').then(s=>sample=s).catch(()=>{});
    claude.use('dictation').then(x=>{if(x)MIC.claude(x)}).catch(()=>{})}
}).catch(()=>{body.classList.remove('wait');say('no connection. open again')});
addEventListener('hashchange',()=>{const i=S?S.findIndex(s=>'#'+s.id===location.hash):-1;if(i>=0&&i!==cur)open(i)});
