/* ---------- a marca de cada situation: 11 formas de voz e conversa, que mudam a cada etapa (0 a 4) ----------
   desenho do Atlas, 18/12/2026, no lugar da flor. n: etapas feitas; A e B: as duas cores; K: a cor do fundo, nos furos.
   um toque no botão .forma troca todas; com o áudio tocando, a do botão se mexe com a voz */
const K='var(--furo)';
const MARCAS={
// telefone de disco: a cada etapa o disco enche e o fone sobe, até sair do gancho
phone:(n,A,B)=>`<path fill="${A}" d="M7.500 11.500H16.500L21.700 20.600A1.700 1.700 0 0120.200 23H3.800A1.700 1.700 0 012.300 20.600Z"/><circle cx="12" cy="17.200" r="${[1.5,2.2,2.9,3.600,4.200][n]}" fill="${n?B:K}"/>`+(n>1?`<circle cx="12" cy="17.200" r="${[0,0,.9,1.200,1.500][n]}" fill="${K}"/>`:'')+`<path fill="${A}" transform="translate(0 ${[1,.5,0,-.5,-.4][n]}) rotate(${n>3?-13:0} 12 7)" d="M1.500 8.500V7.200C1.500 3.700 6.500 2.600 12 2.600S22.500 3.700 22.500 7.200V8.500A1.200 1.200 0 0121.300 9.700H17.700A1.200 1.200 0 0116.500 8.500V7H7.500V8.500A1.200 1.200 0 016.300 9.700H2.700A1.200 1.200 0 011.500 8.500Z"/>`,
mouth:(n,A,B)=>{const h=[5,6.5,8,9.5,11][n],r=[.7,1.8,3.2,4.6,5.8][n];return `<path fill="${A}" fill-rule="evenodd" d="M1 12C4 ${12-h} 8 ${11-h} 12 ${13-h}C16 ${11-h} 20 ${12-h} 23 12C19 ${13+h} 5 ${13+h} 1 12ZM5 12a7 ${r} 0 1 0 14 0a7 ${r} 0 1 0 -14 0Z"/>`+(n>2?`<ellipse cx="12" cy="${(11+r*.72).toFixed(1)}" rx="4" ry="${(r*.38).toFixed(1)}" fill="${B}"/>`:'')},
squeeze:(n,A,B)=>{const w=8+3.5*n,x=12-w/2;let s='';for(let i=0;i<n;i++){const a=x+4+i*3.5;s+=`<path fill="${i%2?A:B}" d="M${a} 7L${a+1.75} 4 ${a+3.5} 7V17L${a+1.75} 20 ${a} 17Z"/>`}return `<rect x="${x}" y="3" width="3.6" height="18" rx="1.6" fill="${A}"/>${s}<rect x="${x+w-3.6}" y="3" width="3.6" height="18" rx="1.6" fill="${A}"/>`},
duet:(n,A,B)=>{const x=-6+1.5*n,p='M-8 2H5C8 2 9 4.5 9 7L11.3 11.5 9 12.5V14L7.8 15 9 16V18.5H5V22H-8Z';return `<path fill="${A}" transform="translate(${x})" d="${p}"/><path fill="${B}" transform="matrix(-1 0 0 1 ${24-x} 0)" d="${p}"/>`},
count:(n,A,B)=>`<path fill="${A}" d="M4 12H20V17A6 6 0 0 1 14 23H10A6 6 0 0 1 4 17Z"/>`+[3,1,2,5].map((y,i)=>`<rect x="${4+4.2*i}" y="${i<n?y:9}" width="3.4" height="${i<n?14-y:6}" rx="1.7" fill="${i<n&&i%2?B:A}"/>`).join(''),
cassette:(n,A,B)=>{const f=x=>+x.toFixed(1),o=(x,r)=>`M${f(x-r)} 12a${f(r)} ${f(r)} 0 1 0 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2*r)} 0Z`;return `<path fill="${A}" fill-rule="evenodd" d="M4 4H20A3 3 0 0 1 23 7V17A3 3 0 0 1 20 20H4A3 3 0 0 1 1 17V7A3 3 0 0 1 4 4Z${o(7.5,5-.8*n)}${o(16.5,1.8+.8*n)}"/>`+(n?`<circle cx="16.5" cy="12" r="${f(.8*n)}" fill="${B}"/>`:'')},
horn:(n,A,B)=>{const r=2+2*n,c=13+.5*n;return `<rect x="2" y="17" width="13" height="6" rx="1.5" fill="${A}"/><path fill="${A}" d="M6 18L${c-r*.6} ${11-r*.6} ${c+r*.6} ${11+r*.6} 9 18Z"/><ellipse cx="${c}" cy="11" rx="${r}" ry="${r*.8}" transform="rotate(45 ${c} 11)" fill="${B}"/>`},
plate:(n,A,B)=>`<rect x="1" y="1" width="22" height="22" rx="3" fill="${n==4?B:A}"/><path fill="none" stroke="${K}" stroke-width="2.2" d="${['','M12 1V23','M12 1V23M1 12H23','M1 1L23 23M23 1L1 23','M12 1L23 12 12 23 1 12ZM12 1V23M1 12H23'][n]}"/>`,
tin:(n,A,B)=>{const s=[13,9,5,1,-4][n];return `<path fill="none" stroke="${B}" stroke-width="2.6" d="M5 10Q12 ${10+s*1.3} 19 10"/><rect x="0" y="5" width="7.5" height="11" rx="1.5" fill="${A}" transform="rotate(${-20+5*n} 4 10)"/><rect x="16.5" y="5" width="7.5" height="11" rx="1.5" fill="${A}" transform="rotate(${20-5*n} 20 10)"/>`},
semaphore:(n,A,B)=>{const a=[[195,165],[225,45],[270,90],[45,90],[315,0]][n];return `<circle cx="12" cy="${n==4?7.5:6}" r="2.8" fill="${A}"/><path d="M9 10h6v13H9z" fill="${A}"/>`.replace('cy="7.5"','cy="6"')+a.map((g,i)=>`<g transform="rotate(${g} 12 12)" fill="${i?B:A}"><path d="M10.8 4h2.4v8h-2.4zM${i?10.8:7.2} 1h6v6h-6z"/></g>`).join('')},
tempo:(n,A,B)=>`<path fill="${A}" d="M9 1H15L21 20A2 2 0 0 1 19 23H5A2 2 0 0 1 3 20Z"/><g transform="rotate(${-36+18*n} 12 19)"><path fill="${K}" d="M10.8 2h2.4v17h-2.4z"/><circle cx="12" cy="7" r="3" fill="${B}" stroke="${K}" stroke-width="1.2"/></g>`};
const NOMES=Object.keys(MARCAS);let ma=store.get('ec-marca','phone');if(!MARCAS[ma])ma=NOMES[0];
const desenha=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+MARCAS[ma](n,'var(--m1)','var(--m2)')+'</svg>';
// listas são redesenhadas inteiras por app.js e trilho.js: aqui só se preenche o que nasceu vazio
const veste=(i,n=+getComputedStyle(i).getPropertyValue('--p')||0)=>{i.dataset.n=n;i.innerHTML=desenha(n)};
const ALVO='.sit>i,.peek button>i';
new MutationObserver(()=>{for(const i of document.querySelectorAll(ALVO))if(!i.firstChild)veste(i);for(const i of document.querySelectorAll('.forma i'))if(!i.firstChild)pintaForma()}).observe(body,{childList:true,subtree:true});
let boca=-1;
function pintaForma(n=4){boca=n;for(const b of document.querySelectorAll('.forma')){b.setAttribute('aria-label','icon: '+ma+'. change');b.firstChild.innerHTML=desenha(n)}}
// a forma fala junto: a força da voz vira etapa. parada, fica completa
function falaForma(on){const n=on?Math.min(4,Math.round(lvl*5)):4;if(n!==boca&&!still)pintaForma(n)}
pintaForma();
addEventListener('click',e=>{const b=e.target.closest('.forma');if(!b)return;
  ma=NOMES[(NOMES.indexOf(ma)+1)%NOMES.length];store.set('ec-marca',ma);pintaForma();luzAlvo=1;giro=.01;
  anima(b.firstChild,[{scale:'.3',rotate:'-40deg'},{scale:'1',rotate:'0deg'}],{duration:450,easing:MOLA});
  // a onda sai do botão: quem está perto muda primeiro
  const o=b.getBoundingClientRect(),raiz=document.querySelector('#map[open]')||document;
  for(const i of document.querySelectorAll(ALVO)){const r=i.getBoundingClientRect(),perto=r.width&&r.bottom>0&&r.top<innerHeight&&raiz.contains(i);if(!perto||still){veste(i);continue}
    setTimeout(()=>{if(!i.isConnected)return;veste(i);anima(i,[{scale:'.2'},{scale:'1'}],{duration:420,easing:MOLA})},Math.hypot(r.x-o.x,r.y-o.y)*.35)}});
