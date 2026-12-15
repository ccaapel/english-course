/* ---------- velocidade e microfone: valem no app e nas missões ---------- */
const VEL=[['slow',.8],['normal',1],['fast',1.2]];let vi=store.get('ec-speed',1);
const vel=()=>VEL[vi][1];
function pintaVel(){for(const b of document.querySelectorAll('.vel')){b.firstChild.textContent=VEL[vi][0];b.dataset.v=vi;b.setAttribute('aria-label','speed: '+VEL[vi][0])}}
for(const b of document.querySelectorAll('.vel')){b.innerHTML='<b></b><i></i>';b.onclick=()=>{vi=(vi+1)%3;store.set('ec-speed',vi);pintaVel();for(const a of [au,window.mau])if(a)a.defaultPlaybackRate=a.playbackRate=vel()}}
pintaVel();

/* a fala vira texto na caixa; ele confere e manda. No claude.ai usa o ditado de lá; no site, o do navegador */
const MIC=(()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let dict=null,r=null,alvo=null,bt=null,base='',aviso=()=>{},rel=0;
  const escreve=(t,fim)=>{if(!alvo?.isConnected)return;alvo.value=(base+t).trimStart();if(fim){base=alvo.value.trim()+' ';alvo.dispatchEvent(new Event('input'))}};
  const acende=on=>{bt?.classList.toggle('on',on);bt?.setAttribute('aria-pressed',on)};
  function para(){clearTimeout(rel);if(r){const x=r;r=null;x.onresult=x.onerror=x.onend=null;try{x.abort()}catch(e){}}if(dict&&bt?.classList.contains('on'))dict.stop();acende(false);alvo=null}
  function falhou(){const a=alvo,f=aviso;para();f('use the mic on your keyboard');a?.focus()}
  function liga(input,botao,diz){if(bt?.classList.contains('on')&&bt===botao){const x=r;if(x)x.stop();else if(dict)dict.stop();return}
    para();alvo=input;bt=botao;aviso=diz;base='';
    if(dict){acende(true);Promise.resolve(dict.start()).catch(falhou);return}
    if(!SR)return falhou();
    r=new SR();r.lang='en-US';r.interimResults=true;r.continuous=false;let ouviu=false;
    r.onstart=()=>{ouviu=true;diz('speak now')};r.onresult=e=>{let t='',fim=false;for(const x of e.results){t+=x[0].transcript;fim=x.isFinal}escreve(t,fim)};
    r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted'){para();diz('try again')}else falhou()};r.onend=()=>{r=null;acende(false)};
    acende(true);rel=setTimeout(()=>{if(!ouviu)falhou()},6000);r.onaudiostart=()=>clearTimeout(rel);
    try{r.start()}catch(e){falhou()}}
  function claude(d){dict=d;d.onPartial(({text})=>escreve(text));d.onFinal(({text})=>escreve(text,true));d.onState(({state})=>acende(state!=='idle'))}
  return {liga,para,claude}})();
