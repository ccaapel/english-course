/* ---------- desenho do anel, luz e palavras ---------- */
// só vermelho, laranja, amarelo e verde: nada entre 185 e 360, onde moram o azul e o violeta
const par2=h=>h<120?h+60:h-60,par3=h=>h<75?Math.min(175,h+115):h<120?h-58:h-112;
function tons(el,h){h=+h;el.style.setProperty('--h',h);el.style.setProperty('--h2',par2(h).toFixed(1));el.style.setProperty('--h3',par3(h).toFixed(1))}
// família de formas: 96 pontos em todas, então uma vira a outra. O CSS usa como --f-cheia, --f-oval...
const FORMA={cheia:t=>1/Math.pow(Math.abs(Math.cos(t))**4+Math.abs(Math.sin(t))**4,.25)*.94,oval:t=>.86+.14*Math.cos(2*t+1.57),losango:t=>.81+.19*Math.cos(4*t),trevo:t=>.88+.3*Math.cos(4*t+Math.PI),sol:t=>.94+.06*Math.cos(12*t)};
for(const n in FORMA)root.style.setProperty('--f-'+n,'polygon('+Array.from({length:96},(_,i)=>{const t=i/48*Math.PI,m=50*FORMA[n](t);return (50+m*Math.cos(t)).toFixed(1)+'% '+(50+m*Math.sin(t)).toFixed(1)+'%'})+')');
const volta3=h=>{const b=par2(h),m=(h+b)/2;return [[0,h],[.25,m],[.5,b],[.75,m],[1,h]]};
const cv=$('cv'),g=cv.getContext('2d');let lvl=0,ph=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const brilho=document.querySelector('.glow');let corAtual='',luz=0,luzAlvo=0,giro=0,falha=0,falhaAte=0,falhas=[],arco=0;
function drawRing(now,dt,t,on){
  let target=on?(+sit.env[Math.floor(t/.06)]||0)/9:turn?.28+.14*Math.sin(now/160):busy?.4:.06+.04*Math.sin(now/900);
  lvl+=(target-lvl)*Math.min(1,dt/70);let dh=((sit.h-hue+540)%360)-180;if(Math.abs(dh)>.3)hue=(hue+dh*Math.min(1,dt/380)+360)%360;
  const h=hue.toFixed(1);if(h!==corAtual)tons(root,corAtual=h);
  // a luz de baixo só muda transform e opacity: é o que o iPhone anima sem repintar a tela
  luz+=((luzAlvo-luz)*Math.min(1,dt/90));luzAlvo*=Math.exp(-dt/420);falha+=((now<falhaAte?1:0)-falha)*Math.min(1,dt/110);giro*=Math.exp(-dt/260);
  brilho.style.opacity=Math.max(.16,Math.min(1,.6+lvl*.4+luz*.4)).toFixed(3);brilho.style.transform='scaleY('+Math.max(.7,1+lvl*.22+luz*.45).toFixed(3)+')';
  if(!still)ph+=dt*(.0006+lvl*.0035+(busy?.004:0)+giro);
  g.clearRect(0,0,400,400);const R=112+luz*11,cg=g.createConicGradient?g.createConicGradient(ph*1.4,200,200):null;
  const col=(d,l=.76,c=.17)=>'oklch('+Math.min(l,.63+.0024*(hue+d))+' '+Math.max(c,.24-.0016*(hue+d))+' '+((hue+d+360)%360).toFixed(1)+')';
  if(cg){volta3(hue).forEach(([p,h])=>cg.addColorStop(p,col(h-hue)))}
  g.lineJoin='round';
  for(let k=0;k<3;k++){g.beginPath();for(let a=0;a<=96;a++){const th=a/96*6.2832,w=Math.sin(th*3+ph*5+k*2)*.5+Math.sin(th*5-ph*7+k)*.32+Math.sin(th*2+ph*3)*.3,r=R+w*(3+lvl*21)*(1-k*.22)+lvl*9-k*2;
      g.lineTo(200+Math.cos(th)*r,200+Math.sin(th)*r)}g.closePath();g.strokeStyle=cg||col(0);
    if(!k){g.globalAlpha=.07+lvl*.07;for(const w of [64,44,28]){g.lineWidth=w;g.stroke()}}
    g.globalAlpha=[1,.5,.3][k];g.lineWidth=[13,5,3][k];g.stroke()}
  g.globalAlpha=1;
  // palavra que faltou: o anel abre no lugar dela (a frase dá a volta no anel, começando no alto) e fecha de novo
  if(falha>.02){g.globalCompositeOperation='destination-out';g.lineCap='round';g.strokeStyle='#000';for(const a of falhas){g.lineWidth=30*falha;g.beginPath();g.moveTo(200+Math.cos(a)*78,200+Math.sin(a)*78);g.lineTo(200+Math.cos(a)*150,200+Math.sin(a)*150);g.stroke()}g.globalCompositeOperation='source-over'}
  arco+=((turn?1:0)-arco)*Math.min(1,dt/120);
  if(turn){g.globalAlpha=arco;const p=1-Math.min(1,(now-turn.t0)/turn.d);g.beginPath();g.arc(200,200,152,-1.5708,-1.5708+6.2832*p);g.strokeStyle='#F1F2F6';g.lineWidth=5;g.lineCap='round';g.stroke();g.globalAlpha=1}
}
addEventListener('pointerdown',e=>{const r=document.createElement('span');r.className='tap';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';(document.querySelector('dialog[open]')||body).append(r);setTimeout(()=>r.remove(),600)});

/* ---------- reação da luz ---------- */
const anima=(el,q,o)=>still||!el?null:el.animate(q,{duration:420,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards',...o});
const MOLA='cubic-bezier(.34,1.45,.64,1)';
function onda(n=1,ate=4){if(still)return;const r=cv.getBoundingClientRect();
  for(let k=0;k<n;k++){const o=document.createElement('span');o.className='onda';o.style.left=r.x+r.width/2+'px';o.style.top=r.y+r.height/2+'px';body.append(o);
    anima(o,[{opacity:.95,transform:'scale(1)'},{opacity:0,transform:'scale('+ate+')'}],{duration:900,delay:k*170}).onfinish=()=>o.remove()}}
// acerto: a luz sobe e solta uma onda. erro: a luz baixa, o anel encolhe e abre onde a palavra faltou
function acerto(n=1){luzAlvo=1.5;giro=.012;falhaAte=0;onda(n,n>1?6:4);anima(cv,[{scale:1},{scale:1.13,offset:.3},{scale:1}],{duration:620})}
function erro(gaps,total){luzAlvo=-1.3;falhas=gaps.map(x=>-1.5708+(x+.5)/total*6.2832);falhaAte=performance.now()+1500;anima(cv,[{scale:1},{scale:.88,offset:.25},{scale:1}],{duration:1100})}

/* ---------- título: cada assunto entra de um jeito ---------- */
const TEMA={viagem:/^(town|airport|car|cab|directions|leaving|parking|hallway|visit)\b/i,tempo:/^(time|hours|evening|waiting|afternoon|open|part-time)\b/i,folha:/^(autumn|cleaning)\b/i,neve:/^winter\b/i,
  festa:/^(football|rivals|dog|barbecue|snacks|thanksgiving|club|athlete|conceited|halloween|embarrassing|science|lunch|meal|coffee|compliment|kitchen)\b/i,
  medida:/^(fit|clothing|clothes|black|change|prices|paying)\b/i,sobe:/^(mountain|spring|summertime|elevator|park|professor)\b/i};
function vestir(){const h=$('h1'),ws=[...h.children],ts=sit.t.split(' ');let tema='gente',k=-1;
  for(const n in TEMA){k=ts.findIndex(w=>TEMA[n].test(w));if(k>=0){tema=n;break}}
  if(k<0)k=ts.reduce((m,w,i)=>w.length>=ts[m].length?i:m,0);
  h.dataset.tema=tema;ws[k]?.classList.add('chave');fitted='';fit()}

/* ---------- passagens: nada é trocado sem sair de algum lugar ---------- */
let viva=false,sentido=0,marcado=false,dedo=0,nova=false;
// as palavras do título grande viajam até o cabeçalho, e de lá voltam
function voar(sobe){document.querySelector('.voo')?.remove();if(still)return;
  const h=$('h1'),b=$('wt'),no=b.firstChild,lim=b.getBoundingClientRect().right,v=document.createElement('div'),fs=parseFloat(h.style.fontSize)||80;let p=0;
  v.className='voo';v.dataset.tema=h.dataset.tema;v.style.fontSize=fs+'px';v.setAttribute('aria-hidden','true');const pares=[];
  [...h.children].forEach(w=>{const a=w.getBoundingClientRect(),n=w.textContent.length,r=document.createRange();r.setStart(no,Math.min(p,no.length));r.setEnd(no,Math.min(p+n,no.length));p+=n+1;
    const c=r.getBoundingClientRect(),e=w.cloneNode(true),k=c.height/a.height;e.style.left=a.x+'px';e.style.top=a.y+'px';v.append(e);
    pares.push([e,'translate('+(c.x-a.x)+'px,'+(c.y-a.y)+'px) scale('+c.width/a.width+','+k+')',c.right>lim+2])});
  body.append(v);let ult;
  pares.forEach(([e,t,fora],i)=>{const lon={transform:'none',opacity:1},alto={transform:t,opacity:fora?0:1};ult=anima(e,sobe?[lon,alto]:[alto,lon],{duration:520,delay:i*28,fill:'both',easing:'cubic-bezier(.5,0,.1,1)'})});
  if(!sobe)anima(h,[{opacity:0},{opacity:0}],{duration:520+pares.length*28});
  ult.onfinish=()=>v.remove()}
function passagem(){if(marcado)return;marcado=true;queueMicrotask(()=>{marcado=false;const v=body.classList.contains('live');
  if(v!==viva||nova&&v){if(v)voar(true);else if(!nova)voar(false);else document.querySelector('.voo')?.remove()}viva=v;nova=false})}
function fantasma(el,dx){document.querySelectorAll('.ghost').forEach(x=>x.remove());if(still)return;const c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.classList.add('ghost');c.setAttribute('aria-hidden','true');c.inert=true;c.style.translate='';$('stage').append(c);
  anima(c,[{opacity:1,translate:dedo+'px 0'},{opacity:0,translate:dx+'px 0'}],{duration:340,easing:'cubic-bezier(.4,0,.7,.4)',fill:'both'}).onfinish=()=>c.remove()}

// as funções de app.js continuam iguais; aqui só se vê o antes e o depois de cada uma
addEventListener('DOMContentLoaded',()=>{
  const reel=$('reel'),hero=$('hero'),envolve=(nome,antes,depois)=>{const f=window[nome];if(typeof f!=='function')return;window[nome]=function(...a){const x=antes?.(...a),r=f.apply(this,a);depois?.(x,...a);return r}};
  envolve('open',i=>{if(!sit)return null;const n=S.length,d=((i-cur)%n+n)%n;sentido=d===0?0:d<=n/2?1:-1;fantasma(body.classList.contains('live')?reel:hero,-sentido*130);return sit},antiga=>{
    nova=true;vestir();$('h1').style.setProperty('--dir',sentido);
    reel.style.transition='none';reel.offsetWidth;reel.style.transition='';
    [$('learn'),$('gram')].forEach((e,i)=>anima(e,[{opacity:0,transform:'translateX('+sentido*46+'px)'},{opacity:1,transform:'none'}],{duration:520,delay:230+i*70}));
    if(antiga){giro=sentido*.022;anima($('ring'),[{translate:'0'},{translate:-sentido*30+'px',offset:.3},{translate:'0'}],{duration:760,easing:'ease-in-out'});anima(brilho,[{translate:'0'},{translate:-sentido*12+'% 0',offset:.35},{translate:'0'}],{duration:1000,easing:'ease-in-out'})}
    passagem()});
  for(const n of ['start','setMode','teacher'])envolve(n,null,passagem);
  // a linha cresce e encolhe por transform; as vizinhas deslizam junto
  let topos=[],linha=-1,de=null;
  envolve('paint',null,()=>{const its=[...reel.children],n=its.map(e=>e.offsetTop);
    if(de===sit&&linha!==li&&!still&&body.classList.contains('live'))its.forEach((e,j)=>{if(Math.abs(j-li)>6)return;const d=topos[j]-n[j];if(d)anima(e,[{translate:'0 '+d+'px'},{translate:'0 0'}],{duration:600});
      if(j===li||j===linha)anima(e.querySelector('button'),[{scale:j===li?.66:1.5},{scale:1}],{duration:600})});
    topos=n;linha=li;de=sit});
  // a etapa que entra nasce da forma da etapa que saiu
  const forma=b=>getComputedStyle(b,'::before').clipPath;
  envolve('steps',()=>[...$('steps').children].map(b=>[b.getBoundingClientRect().x,b.classList.contains('on'),b.classList.contains('on')&&!still?forma(b):'']),a=>[...$('steps').children].forEach((b,i)=>{if(!a[i])return;const d=a[i][0]-b.getBoundingClientRect().x,on=b.classList.contains('on');
    if(Math.abs(d)>1)anima(b,[{translate:d+'px'},{translate:'0'}],{easing:MOLA});if(on&&!a[i][1]){anima(b,[{scale:'.72 1'},{scale:'1 1'}],{easing:MOLA});anima(b.querySelector('span'),[{opacity:0},{opacity:1}],{delay:120});
      const de=a.find(x=>x[1])?.[2];if(de)anima(b,[{clipPath:de,rotate:'-90deg'},{clipPath:forma(b),rotate:'0deg'}],{duration:500,pseudoElement:'::before'})}}));
  envolve('icon',()=>$('ico').innerHTML,a=>{if(a&&a!==$('ico').innerHTML)anima($('ico'),[{opacity:0,transform:'scale(.45)'},{opacity:1,transform:'none'}],{duration:340,easing:MOLA})});
  envolve('say',()=>$('say').textContent,a=>{if(a!==$('say').textContent)anima($('say'),[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300})});
  envolve('check',null,()=>{const m=missed[li];if(!m)return;if(!m.gaps.length)return acerto();erro(m.gaps,sit.f[li].w.length);
    reel.children[li].querySelectorAll('.gap').forEach((w,i)=>anima(w,[{opacity:1},{opacity:.35},{opacity:1}],{duration:420,delay:200+i*60,iterations:2}))});
  envolve('finish',null,()=>{if(st==='done')acerto(3);else{luzAlvo=.8;giro=.01}});
});

// o dedo arrasta a cena, e ela sai de onde o dedo soltou
{const s=$('stage');let a=null;const poe=d=>{$('hero').style.translate=$('reel').style.translate=d?d+'px 0':''};
 const solta=()=>{if(a===null)return;a=null;const d=dedo;setTimeout(()=>{dedo=0;poe(0);if(d&&!document.querySelector('.ghost'))for(const e of [$('hero'),$('reel')])anima(e,[{translate:d+'px 0'},{translate:'0 0'}],{easing:MOLA})})};
 s.addEventListener('pointerdown',e=>{a=[e.clientX,e.clientY];dedo=0});
 s.addEventListener('pointermove',e=>{if(!a||still)return;const d=e.clientX-a[0],v=e.clientY-a[1];if(dedo||Math.abs(d)>10&&Math.abs(d)>Math.abs(v)*1.6){dedo=d*.6;poe(dedo)}});
 s.addEventListener('pointerup',solta);s.addEventListener('pointercancel',solta);s.addEventListener('pointerleave',solta)}
