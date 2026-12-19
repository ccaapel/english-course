/* atalhos usados por todos os arquivos */
const $=i=>document.getElementById(i),au=$('au'),body=document.body,root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){if(oculto&&RASTRO.test(k))return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// modo oculto: nada do que ele faz é gravado. a trava fica aqui e no save() do banco
const RASTRO=/^ec-(progress|at|mistakes|days|missions|last)$/;let oculto=store.get('ec-modo','game')==='ghost';
