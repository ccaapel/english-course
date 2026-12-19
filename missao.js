/* ---------- missões: situations ligadas numa história ----------
   1) em cada lugar ele escreve de memória a fala que precisa dizer, depois diz em voz alta e ouve a original;
   2) com todas as falas ganhas, faz a história inteira falando. fala difícil volta no dia seguinte */
const MI=(()=>{
let N=oculto?{}:store.get('ec-missions',{}); // {id: {id, got: [situations ganhas], n: vezes completa, at, r: revisões, hard: {situation: quando}}}
let m=null,ri=0,k=0,st='idle',vez=null,seg=null,parado=false,run=0,fila=[],dica=false,erros=0,mh=0,antes=0,lvl=0,ph=0,laco=0;
const a=window.mau=new Audio(),box=$('mission'),E=i=>$('mi-'+i),espera=ms=>new Promise(r=>setTimeout(r,ms)),SOLTAS=new Set(['well','oh','yeah','yep','hmm','hey','so','say','look','ok']);
const slug=x=>x.t.replace(/\*/g,'').toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,''),cor=t=>esc(t).replace(/\*(.+?)\*/g,'<em>$1</em>'),liso=t=>esc(t.replace(/\*/g,''));
const reg=x=>{const id=slug(x),r=N[id]||{};return {id,got:(r.got||[]).filter(i=>x.s.some(s=>s.id===i)),n:r.n||0,at:r.at||0,r:r.r||0,hard:{...r.hard}}};
const grava=r=>{N[r.id]=r;store.set('ec-missions',N);save('missions/'+r.id,r)};
const antigas=r=>Object.keys(r.hard).filter(i=>dayOf(Date.now())>dayOf(r.hard[i]));
const vence=r=>r.n&&(antigas(r).length>0||dayOf(Date.now())-dayOf(r.at)>=dueIn(r));
const texto=s=>s.k.map(i=>byId(s.id).f[i].w.map(w=>w[0]).join(' ')).join(' ');

/* ---------- lista no mapa ---------- */
// ordem: fala para corrigir, missão começada, revisão vencida, e depois a que tem mais situations já ouvidas
function melhor(){const nota=x=>{const r=reg(x);return antigas(r).length&&r.n?4:!r.n&&r.got.length?3:vence(r)?2:r.n?-1:x.s.filter(s=>P[s.id]).length/x.s.length};
  return D.missions.reduce((b,x)=>nota(x)>nota(b)?x:b)}
function frase(x){const r=reg(x),q=antigas(r).length;return !r.n?r.got.length?r.got.length+' of '+x.s.length+' lines won':'new':q?q+(q>1?' lines':' line')+' to fix':vence(r)?'time to do it again':'done'}
const cartao=(x,small)=>'<button type="button" class="next" data-mi="'+D.missions.indexOf(x)+'" style="--k:'+byId(x.s[0].id).h+'"><span><small>'+esc(small)+'</small><b>'+liso(x.t)+'</b><small>'+esc(x.g)+'</small></span>'+svg('arrow',26)+'</button>';
function lista(){const p=melhor(),n=D.missions.filter(x=>reg(x).n).length;
  return cartao(p,frase(p)==='new'?'start here':frase(p))+'<p class="sum">'+n+' of '+D.missions.length+' missions finished</p><div class="mis">'+D.missions.map((x,i)=>{const r=reg(x),f=frase(x);
    return '<button type="button" data-mi="'+i+'" class="'+(r.n?'feita':'')+(r.n&&vence(r)?' volta':'')+'"><span><b>'+liso(x.t)+'</b><small>'+(f==='new'?x.s.length+' situations':f)+'</small></span><i aria-hidden="true">'+x.s.map(s=>'<u style="--k:'+byId(s.id).h+'" class="'+(r.got.includes(s.id)?'on':'')+'"></u>').join('')+'</i></button>'}).join('')+'</div>'}
// no fim de uma situation: se ele já ouviu todas as da missão, ela aparece
function convite(id){const x=(D.missions||[]).find(x=>!reg(x).n&&x.s.some(s=>s.id===id)&&x.s.every(s=>P[s.id]));
  return x?'<button type="button" class="to" data-mi="'+D.missions.indexOf(x)+'" style="--k:'+byId(x.s[0].id).h+'"><i>'+svg('play',18)+'</i><span><b>'+liso(x.t)+'</b><small>mission · you know its '+x.s.length+' situations</small></span></button>':''}

/* ---------- comparar a resposta ---------- */
// de memória vale a forma curta ou longa (my name is / my name's) e as palavras soltas (well, oh) não contam
function faltam(want,t){let g=' '+clean(t).replace(/(\d)\s*([ap])\.?m\b\.?/g,'$1 $2m').replace(/\bcannot\b/g,"can't")+' ';const ws=want.map(clean);if(same(t,want.join(' ')))return [];
  for(const w of ws){const c=w.replace(/[.,!?]/g,'');if(!c.includes("'"))continue;const x=c.endsWith("n't")?(c==="can't"?'can not':c.slice(0,-3)+' not'):c.replace(/'s$/,' is').replace(/'m$/,' am').replace(/'re$/,' are');g=g.replace(new RegExp('\\b'+x+'\\b','g'),c)}
  g=g.replace(/[a-z]+n't\b/g,c=>ws.some(w=>w.replace(/[.,!?]/g,'')===c)?c:c==="can't"?'can not':c.slice(0,-3)+' not');
  return compare(want,g).filter(i=>!SOLTAS.has(norm(want[i])))}

/* ---------- tela ---------- */
const diz=t=>E('say').textContent=t,icone=n=>{E('ico').innerHTML=ICO[n];E('ring').setAttribute('aria-label',{play:'go on',pause:'pause',repeat:'hear it again',next:'finish'}[n])};
const s=()=>m.s[k],sd=()=>byId(s().id);
function luz(h){tons(box,h);mh=h}
function caminho(){const r=reg(m),cena=st==='cena';E('path').style.gridTemplateColumns='repeat('+m.s.length+',1fr)';
  E('path').innerHTML=m.s.map((x,i)=>'<button type="button" data-p="'+i+'" style="--k:'+byId(x.id).h+'" class="'+(i===k&&!/idle|pronto|fim/.test(st)?'now':'')+((cena?i<k:r.got.includes(x.id)||st==='fim')?' ok':'')+'">'+esc(x.n)+'</button>').join('')}
const fala=(f,c='')=>{const x=sd(),q=x.f[f[0]].q,eu=q===s().me;return '<div class="ln '+(eu?'me ':'')+c+'"><small>'+(eu?'you':esc(x.c[q]||q))+'</small><p>'+f.flatMap(i=>x.f[i].w).map(w=>'<span>'+esc(w[0])+'</span>').join(' ')+'</p></div>'};
const cue=()=>'<p class="cue">'+esc(s().c)+'</p>',palco=h=>{E('stage').innerHTML=h;E('stage').scrollTop=0;return E('stage').lastElementChild};
// falas seguidas da mesma pessoa viram um trecho só
const trechos=l=>l.reduce((o,i)=>{const u=o.at(-1),f=sd().f;if(u&&u.at(-1)===i-1&&f[i].q===f[i-1].q)u.push(i);else o.push([i]);return o},[]);

/* ---------- som e tempo ---------- */
async function vivo(id){while(parado&&id===run)await espera(80);if(id!==run)throw 0}
async function toca(f,el,id){const x=sd(),u=await load(x);await vivo(id);
  if(a.dataset.id!==x.id){await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=()=>no(Error('audio'));a.src=u;a.load()});a.dataset.id=x.id;await vivo(id)}
  const ws=f.flatMap(i=>x.f[i].w),sp=el?[...el.querySelectorAll('span')]:[],fim=x.f[f.at(-1)].e+.05;a.defaultPlaybackRate=a.playbackRate=vel();a.currentTime=Math.max(0,x.f[f[0]].s-.02);
  el?.classList.remove('hide');el?.classList.add('on');seg=x;await a.play().catch(e=>{if(e.name!=='AbortError')throw e});
  while(id===run&&a.currentTime<fim&&!a.ended){sp.forEach((e,i)=>e.classList.toggle('lit',ws[i][1]<=a.currentTime+.03));await espera(30)}
  if(id!==run)throw 0;a.pause();seg=null;el?.classList.remove('on')}
async function tempo(d,id,minha){vez={t:performance.now(),d:d*1000,minha};try{while(performance.now()-vez.t<vez.d){if(id!==run)throw 0;if(parado){const p=performance.now();await vivo(id);vez.t+=performance.now()-p}await espera(40)}}finally{if(id===run)vez=null}}
const dura=f=>{const x=sd();return Math.max(2.6,(x.f[f.at(-1)].e-x.f[f[0]].s)*1.3/(vel())+1.2)};
function cala(){run++;MIC.para();a.pause();seg=null;vez=null;parado=false;return run}
function caiu(e){if(e===0)return;console.warn(e);cala();st='caiu';icone('play');diz('no sound now. tap the ring')}
// um trecho interrompido por outro não é queda: só conta o erro de quem ainda está no comando
const roda=f=>{const id=cala();return f(id).catch(e=>{if(id===run)caiu(e)})};

/* ---------- 1: ganhar a fala ---------- */
async function pega(id){const x=s(),antesDela=x.d.filter(i=>i<x.k[0]&&sd().f[i].q!==x.me),ouve=antesDela.length?trechos(antesDela).at(-1):null;
  st='ouve';dica=false;erros=0;luz(sd().h);caminho();E('foot').innerHTML='';icone('pause');palco(cue()+(ouve?fala(ouve):''));
  if(ouve){diz('listen');await tempo(.9,id);await toca(ouve,E('stage').lastElementChild,id)}
  st='write';icone('repeat');diz('what do you say?');
  E('foot').innerHTML='<form class="askin" autocomplete="off"><input id="mi-q" aria-label="write what you say" placeholder="write what you say" enterkeyhint="send" autocapitalize="sentences" autocorrect="off" spellcheck="false"><button type="button" class="mic" aria-label="speak">'+svg('mic',22)+'</button><button class="go" aria-label="send">'+svg('send',22)+'</button></form>'}
function manda(t){const x=s(),want=x.k.flatMap(i=>sd().f[i].w.map(w=>w[0])),g=faltam(want,t);E('stage').querySelector('.ln.me')?.remove();E('stage').querySelector('.hear')?.remove();E('stage').querySelector('.ln')?.classList.add('old');E('stage').insertAdjacentHTML('beforeend',fala(x.k));E('stage').scrollTop=1e5;
  const el=E('stage').lastElementChild,sp=el.querySelectorAll('span');
  if(g.length&&!erros++){cala();g.forEach(i=>{const w=want[i];sp[i].className='miss';sp[i].textContent=w[0]+'·'.repeat(Math.max(1,w.replace(/[.,!?]/g,'').length-1))});E('stage').insertAdjacentHTML('beforeend','<button type="button" class="hear">hear it</button>');E('stage').scrollTop=1e5;
    diz(g.length===1?'one word to fix':g.length+' words to fix');E('q').select();return}
  g.forEach(i=>sp[i].className='miss');const limpa=!g.length&&erros===0&&!dica;escreveu(limpa);gravaDia();E('q').blur();E('foot').innerHTML='';
  const r=reg(m);if(!r.got.includes(x.id))r.got.push(x.id);if(limpa)delete r.hard[x.id];else r.hard[x.id]=Date.now();grava(r);st='fala';caminho();
  roda(async id=>{icone('pause');diz(g.length?'look at the line':limpa?'perfect':'yes');await tempo(g.length?2:.9,id);diz('now say it');await tempo(dura(x.k),id,true);diz('like this');await toca(x.k,el,id);await tempo(.8,id);await segue(id)})}
async function segue(id){const prox=fila.shift();if(prox!==undefined){k=prox;return pega(id)}pronto()}
function pronto(){cala();st='pronto';k=0;luz(byId(m.s[0].id).h);caminho();E('foot').innerHTML='';palco('<h1>now <em>live</em> it</h1><p class="sub">You have all the lines. Say your part aloud, from start to end.</p>');icone('play');diz('start')}

/* ---------- 2: viver a cena ---------- */
async function cena(id){const tudo=reg(m).n>0;st='cena';E('foot').innerHTML='';icone('pause');
  for(;k<m.s.length;k++){const x=s();luz(sd().h);caminho();palco(cue());diz('');if(m.s[k+1])load(byId(m.s[k+1].id)).catch(()=>{});await tempo(Math.max(2.2,x.c.split(' ').length*.2),id);let ult='';
    for(const f of trechos(x.d)){const eu=sd().f[f[0]].q===x.me;
      if(!eu){const el=palco(cue()+fala(f,'hide'));diz('listen');await toca(f,null,id);ult=fala(f,'old');continue}
      // a fala que ele ganhou fica escondida. as outras ele lê na primeira vez
      const sei=tudo||f.some(i=>x.k.includes(i)),el=palco((ult||cue())+fala(f,sei?'hide':''));diz(sei?'your turn. say it':'your turn. read it');await tempo(dura(f),id,true);diz('like this');await toca(f,el,id);await tempo(.5,id);ult=''}}
  fim()}
function fim(){cala();const r=reg(m),agora=Date.now();if(r.n&&dayOf(agora)-dayOf(r.at)>=dueIn(r))r.r++;r.n++;r.at=agora;grava(r);gravaDia();st='fim';k=0;caminho();listaFim();icone('next');diz('finish')}
function listaFim(){const r=reg(m);palco('<h1>'+cor(m.e)+'</h1><p class="sub">Tap the lines that were hard. They come back tomorrow.</p><ul>'+m.s.map(x=>'<li><button type="button" data-h="'+x.id+'" aria-pressed="'+(x.id in r.hard)+'">'+esc(texto(x))+'<small>'+(x.id in r.hard?'tomorrow':'')+'</small></button></li>').join('')+'</ul>')}

/* ---------- abrir, fechar, tocar ---------- */
function abre(i){sossega();closeGuide();$('map').close();cala();ri=i;m=D.missions[i];k=0;st='idle';const r=reg(m),q=antigas(r);
  fila=r.n?m.s.flatMap((x,j)=>q.includes(x.id)?[j]:[]):m.s.flatMap((x,j)=>r.got.includes(x.id)?[]:[j]);
  luz(byId(m.s[0].id).h);E('n').textContent='mission '+(i+1)+' of '+D.missions.length;caminho();E('foot').innerHTML='';
  palco('<h1>'+cor(m.t)+'</h1><p class="sub">'+esc(m.g)+'</p><p class="cue">'+(r.n?fila.length?fila.length+(fila.length>1?' lines':' line')+' to fix. Then live it again.':'You have the lines. Live it again, with no text.':'Win '+m.s.length+' lines, one in each place. Then live it, aloud.')+'</p>');
  icone('play');diz(!r.n&&r.got.length?'go on':'start');load(byId(m.s[fila[0]??0].id)).catch(()=>{});
  if(!box.open)box.showModal();cancelAnimationFrame(laco);laco=requestAnimationFrame(quadro)}
E('ring').onclick=()=>{
  if(parado){parado=false;icone('pause');diz(antesDiz);if(seg)a.play().catch(caiu);return}
  if(st==='idle'||st==='pronto'||st==='caiu'){a.play().catch(()=>{}); // no iPhone o primeiro toque libera o som deste player
    if(st==='caiu')return volta();if(st==='pronto'||!fila.length)return roda(cena);return roda(segue)}
  if(st==='write'){const el=E('stage').querySelector('.ln:not(.me)');return roda(id=>el?toca(trechos(s().d.filter(i=>i<s().k[0]&&sd().f[i].q!==s().me)).at(-1),el,id):ajuda(id))}
  if(st==='fim')return box.close();
  pausa()};
let antesDiz='';function pausa(){if(parado||!/ouve|fala|cena/.test(st))return;parado=true;antesDiz=E('say').textContent;a.pause();icone('play');diz('paused')}
// depois de uma queda de rede: continua do mesmo lugar
function volta(){if(reg(m).got.length===m.s.length&&!fila.length)roda(cena);else roda(pega)}
async function ajuda(id){dica=true;await toca(s().k,null,id)}
E('path').onclick=e=>{const b=e.target.closest('button');if(!b)return;const era=st;k=+b.dataset.p;a.play().catch(()=>{});
  if(era==='cena')return roda(cena);fila=m.s.flatMap((x,j)=>j!==k&&!reg(m).got.includes(x.id)?[j]:[]);roda(pega)};
E('stage').onclick=e=>{if(e.target.closest('.hear')){roda(ajuda);return}const b=e.target.closest('[data-h]');if(!b)return;const r=reg(m),i=b.dataset.h;if(i in r.hard)delete r.hard[i];else r.hard[i]=Date.now();grava(r);
  const on=i in r.hard;b.setAttribute('aria-pressed',on);b.querySelector('small').textContent=on?'tomorrow':''};
E('foot').onsubmit=e=>{e.preventDefault();const t=E('q').value;if(t.trim()&&st==='write')manda(t)};
E('foot').onclick=e=>{const b=e.target.closest('.mic');if(b&&st==='write'){const on=b.classList.contains('on');if(!on)cala();MIC.liga(E('q'),b,diz)}};
E('x').onclick=()=>box.close();
box.addEventListener('close',()=>{cala();cancelAnimationFrame(laco);gravaDia();if(m){drawMap();tab(3);$('map').showModal()}});
addEventListener('click',e=>{const b=e.target.closest?.('[data-mi]');if(b)abre(+b.dataset.mi)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.open)pausa()});
// teclado do celular: a missão ocupa só a parte visível
const vv=window.visualViewport;vv?.addEventListener('resize',()=>{const kb=vv.height<innerHeight-80;box.classList.toggle('mkb',kb);box.firstElementChild.nextElementSibling.style.height=kb?vv.height+'px':'';if(kb&&box.open){scrollTo(0,0);E('stage').scrollTop=1e5}});

/* ---------- anel em partes: uma por fala ganha ---------- */
const g=E('cv').getContext('2d');let hh=88;
function quadro(now){laco=requestAnimationFrame(quadro);const dt=Math.min(60,now-antes);antes=now;if(!parado)conta(dt,st);
  const on=seg&&!a.paused;lvl+=((on?(+seg.env[Math.floor(a.currentTime/.06)]||0)/9:vez?.minha&&!parado?.3:.06)-lvl)*Math.min(1,dt/70);hh+=(((mh-hh+540)%360+360)%360-180)*Math.min(1,dt/380);if(!still)ph+=dt*(.0006+lvl*.0035);
  g.clearRect(0,0,400,400);g.lineJoin=g.lineCap='round';const cg=g.createConicGradient(ph*1.4,200,200);volta3(hh).forEach(([p,h])=>cg.addColorStop(p,'oklch('+Math.min(.78,.63+.0024*h)+' '+Math.max(.17,.24-.0016*h)+' '+h.toFixed(1)+')'));
  const R=t=>118+(Math.sin(t*3+ph*5)*.5+Math.sin(t*5-ph*7)*.32)*(3+lvl*21)+lvl*9,risco=(de,ate,cor,w,o)=>{g.globalAlpha=o;g.strokeStyle=cor;g.lineWidth=w;g.beginPath();for(let i=0;i<=96;i++){const t=de+(ate-de)*i/96;g.lineTo(200+Math.cos(t)*R(t),200+Math.sin(t)*R(t))}g.stroke()};
  if(/idle|ouve|write|fala|caiu/.test(st)&&!reg(m).n){const r=reg(m),n=m.s.length,p=6.2832/n;m.s.forEach((x,i)=>{const de=-1.5708+i*p+.13,ate=de+p-.26,tem=r.got.includes(x.id),aqui=i===k&&st!=='idle';risco(de,ate,tem?'oklch(.78 .17 '+byId(x.id).h+')':aqui?'#F1F2F6':'#4B4B4A',tem?15:aqui?7:5,1)})}
  else{for(const w of [60,40,26])risco(0,6.2832,cg,w,.07+lvl*.07);risco(0,6.2832,cg,14,1)}
  if(vez?.minha){g.globalAlpha=1;g.strokeStyle='#F1F2F6';g.lineWidth=6;g.beginPath();g.arc(200,200,160,-1.5708,-1.5708+6.2832*Math.max(.001,1-(performance.now()-vez.t)/vez.d));if(!parado)g.stroke()}g.globalAlpha=1}

/* ---------- banco: junta o que ele fez em outro aparelho ---------- */
async function junta(){const q=await db.collection('missions').get();if(oculto)return;q.docs.forEach(d=>{const o=d.data();if(!o?.id)return;const l=N[o.id];
    if(!l){N[o.id]=o;return}const novo=(o.at||0)>(l.at||0)?o:l;N[o.id]={id:o.id,got:[...new Set([...(l.got||[]),...(o.got||[])])],n:Math.max(l.n||0,o.n||0),r:Math.max(l.r||0,o.r||0),at:Math.max(l.at||0,o.at||0),hard:{...novo.hard}}});
  store.set('ec-missions',N);for(const r of Object.values(N))save('missions/'+r.id,r)}
return {lista,convite,junta,poe:v=>{N=v},tudo:()=>N,vencidas:()=>(D.missions||[]).filter(x=>vence(reg(x))).length,teste:()=>({st,k,n:m&&reg(m),fila,parado,faltam})};
})();
