/* porta do site: áudios e textos ficam criptografados (AES-GCM). a chave é digitada uma vez e fica só neste aparelho */
{const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const rede=window.fetch.bind(window),GUARDA='ec-key';let abre;const pronto=new Promise(r=>abre=r);
 const decifra=async(k,buf)=>crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},k,buf.slice(12));
 const importa=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 const cofre=rede('cofre.json').then(r=>r.json());
 const confere=async raw=>{const c=await cofre,k=await importa(raw);await decifra(k,un(c.prova).buffer);return k};
 // o app continua pedindo dados.json e a/*.mp3: aqui o pedido vira o arquivo fechado, aberto na memória
 window.fetch=(u,o)=>typeof u==='string'&&/^(dados\.json|a\/)/.test(u)?pronto.then(async k=>{// cada chave tem o seu endereço: áudio guardado com a chave antiga não abre com a nova
   const r=await rede(u+'.bin?k='+encodeURIComponent((await cofre).prova.slice(0,12)),o);if(!r.ok)return r;
   return new Response(await decifra(k,await r.arrayBuffer()),{headers:{'content-type':u.endsWith('.mp3')?'audio/mpeg':'application/json'}})}):rede(u,o);
 const tela=()=>{const f=document.createElement('form');f.className='porta';f.innerHTML='<h2>your key</h2><p>you write it only once.</p><input type="text" name="user" value="english course" autocomplete="username" hidden><input id="chave" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="your key"><label><input type="checkbox"> show</label><button>open</button><p role="status"></p>';
   document.body.append(f);const i=f.querySelector('#chave'),s=f.querySelector('[role=status]');f.querySelector('[type=checkbox]').onchange=e=>{i.type=e.target.checked?'text':'password'};
   f.onsubmit=async e=>{e.preventDefault();const t=i.value.toLowerCase().trim().split(/[^a-z]+/).filter(Boolean).join(' ');if(!t)return;s.textContent='one moment';
     try{const c=await cofre,m=await crypto.subtle.importKey('raw',new TextEncoder().encode(t),'PBKDF2',false,['deriveBits']);
       const raw=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(c.sal),iterations:c.voltas},m,256),k=await confere(raw);
       try{localStorage.setItem(GUARDA,b64(raw))}catch(e){}f.remove();abre(k)}
     catch(e){s.textContent=e instanceof TypeError?'no connection. try again':'this key is not right. try again'}}};
 (async()=>{let g=null;try{g=localStorage.getItem(GUARDA)}catch(e){}
   if(g)try{return abre(await confere(un(g)))}catch(e){if(e instanceof TypeError)return abre(await importa(un(g)))}tela()})();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
