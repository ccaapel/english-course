/* ---------- trilho: um gesto leva a qualquer situation ----------
   encostar no número da lesson mostra as situations; subir o dedo escolhe; soltar toca.
   quem prefere toque: número, depois título. tocar duas vezes no número abre a próxima que falta */
let rb=0,de=null,les=0,fila=-1,preso=false;
const doLes=(b,n)=>S.filter(s=>s.b===b&&s.l===n);
function rail(){if(preso||!S)return;if(de!==sit){de=sit;rb=sit.b}
  $('rail').innerHTML='<button type="button" class="bk" aria-label="change to english '+(3-rb)+'"><small>english</small>'+rb+'</button>'+D.lessons.filter(l=>l.b===rb).map(l=>{const q=doLes(rb,l.n),p=q.reduce((a,s)=>a+bits(s.id),0)/q.length/4;
    return '<button type="button" data-l="'+l.n+'" aria-label="lesson '+l.n+', '+esc(l.c)+'" class="'+(l.n===sit.l&&rb===sit.b?'cur ':'')+(l.n===les&&!$('peek').hidden?'sel':'')+'" style="--p:'+p+'">'+l.n+'</button>'}).join('');lista()}
function peek(n){if(n===les&&!$('peek').hidden)return;les=n;fila=-1;const l=D.lessons.find(l=>l.b===rb&&l.n===n);
  $('peek').innerHTML='<p><b>Lesson '+n+'</b> '+esc(l.c)+'</p>'+doLes(rb,n).map(s=>'<button type="button" data-go="'+s.id+'" class="'+(s===sit?'here':'')+'" style="--k:'+s.h+';--p:'+bits(s.id)+'"><i></i>'+esc(s.t)+'</button>').join('');
  $('peek').hidden=false;marca()}
function marca(){for(const b of $('rail').children)b.classList.toggle('sel',+b.dataset.l===les&&!$('peek').hidden)}
function unpeek(){if($('peek').hidden)return;$('peek').hidden=true;les=0;fila=-1;marca()}
function vai(id){unpeek();$('q').value='';$('q').blur();open(S.findIndex(s=>s.id===id),{play:true})}
{const r=$('rail'),p=$('peek');let antes=0,ax=0,ay=0,espera=null;
 // ax, ay: onde o dedo estava quando a lesson foi escolhida. Se dali ele sobe, mesmo na diagonal, a lesson fica; só muda se ele parar em outro número
 const escolhe=(x,y)=>{clearTimeout(espera);ax=x;ay=y;const n=num(x);if(n!==les){antes=0;peek(n)}};
 const num=x=>{const bs=[...r.querySelectorAll('[data-l]')];return +(bs.find(b=>x<b.getBoundingClientRect().right)||bs.at(-1)).dataset.l};
 r.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.target.closest('.bk')||!S)return;e.preventDefault();closeGuide();preso=true;ax=e.clientX;ay=e.clientY;antes=$('peek').hidden?0:les;r.setPointerCapture(e.pointerId);peek(num(e.clientX))});
 r.addEventListener('pointermove',e=>{if(!preso||!e.isPrimary)return;clearTimeout(espera);const bs=[...p.querySelectorAll('button')];
   if(e.clientY>r.getBoundingClientRect().top-4){fila=-1;const x=e.clientX,y=e.clientY,sobe=ay-y;if(num(x)===les)ay=Math.max(ay,y);else if(sobe>2&&sobe>Math.abs(x-ax)*.14)espera=setTimeout(()=>{if(preso)escolhe(x,y)},350);else escolhe(x,y)}
   else{const y=e.clientY,k=bs.findIndex(b=>{const c=b.getBoundingClientRect();return y>=c.top-3&&y<=c.bottom+3});if(k>=0&&k!==fila){fila=k;load(S.find(s=>s.id===bs[k].dataset.go)).catch(()=>{})}else if(k<0&&y<bs[0].getBoundingClientRect().top-30)fila=-1}
   bs.forEach((b,k)=>b.classList.toggle('sel',k===fila))});
 r.addEventListener('pointerup',e=>{if(!preso||!e.isPrimary)return;preso=false;clearTimeout(espera);const q=doLes(rb,les);if(fila>=0)return vai(q[fila].id);if(antes===les)vai((q.find(s=>bits(s.id)<4&&s!==sit)||q[0]).id)});
 r.addEventListener('pointercancel',()=>{preso=false;clearTimeout(espera);unpeek()});
 r.addEventListener('click',e=>{if(e.target.closest('.bk')){rb=3-rb;unpeek();return rail()}const b=e.target.closest('[data-l]');if(b&&e.detail===0){peek(+b.dataset.l);p.querySelector('button').focus()}});
 p.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)vai(b.dataset.go)});
 addEventListener('pointerdown',e=>{if(!e.target.closest('#rail,#peek'))unpeek()});
 addEventListener('keydown',e=>{if(e.key==='Escape')unpeek()})}

/* computador: as lessons do livro ficam abertas ao lado (a mesma medida do estilo.css). um clique abre qualquer situation */
const LARGO=matchMedia('(min-width:900px) and (min-height:480px)'),LI=document.createElement('aside');let lb=0,dono=null;
LI.className='lista';LI.setAttribute('aria-label','lessons');LI.innerHTML='<nav></nav><div class="rola"></div>';document.querySelector('.app').prepend(LI);
function lista(){if(!S||!sit||!LARGO.matches)return;const novo=dono!==sit;if(novo){dono=sit;lb=sit.b}
  LI.firstChild.innerHTML=[1,2].map(b=>'<button type="button" data-b="'+b+'" aria-pressed="'+(b===lb)+'">english '+b+'</button>').join('');
  const r=LI.lastChild,y=r.scrollTop;
  r.innerHTML=D.lessons.filter(l=>l.b===lb).map(l=>'<div class="les'+(l.b===sit.b&&l.n===sit.l?' cur':'')+'"><b>'+l.n+'</b><div><p>'+esc(l.c)+'</p><div>'+doLes(lb,l.n).map(s=>'<button type="button" class="sit'+(s===sit?' here':'')+(bits(s.id)===4?' full':'')+'" data-go="'+s.id+'" style="--k:'+s.h+';--p:'+bits(s.id)+'"><i></i>'+esc(s.t)+'</button>').join('')+'</div></div></div>').join('');
  r.scrollTop=y;const c=novo&&r.querySelector('.here');if(c){const a=c.getBoundingClientRect(),q=r.getBoundingClientRect();if(a.top<q.top||a.bottom>q.bottom)r.scrollTop+=a.top-q.top-q.height/2}}
LI.onclick=e=>{const b=e.target.closest('[data-b]'),g=e.target.closest('[data-go]');if(b){lb=+b.dataset.b;lista();LI.lastChild.scrollTop=0}if(g)vai(g.dataset.go)};
LARGO.addEventListener('change',()=>{dono=null;lista()});
