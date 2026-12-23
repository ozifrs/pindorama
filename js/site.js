/* Pindorama as a website of its own: sharing the link and saving the picture. Loaded before the other files. */
(function(){
'use strict';
if(window.claude)return;
const T=(en,pt)=>window.P&&P.lang==='en'?en:pt,touch=matchMedia('(pointer:coarse)').matches;
/* on a phone, the system's own sheet, which offers "Save image"; elsewhere, a download */
async function save({filename,data}){
  const f=new File([data],filename,{type:data.type||'image/png'});
  if(touch&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
async function link(){
  const url=location.href;try{if(touch&&navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);P.UI.toast(T('Link copied','Link copiado'))}catch(e){if(e.name!=='AbortError')P.UI.toast(url)}}
/* what was changed in the last moment is kept too when the page is closed */
const keep=()=>{try{const s=P.debug.state();if(s)localStorage.setItem('pindorama-2',JSON.stringify(s))}catch(e){}};
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()});
/* the map asks for these by the names they have inside Claude */
window.claude={use:async n=>n==='downloads'?{save}:null};
customElements.define('claude-share',class extends HTMLElement{connectedCallback(){if(this.firstChild)return;const b=document.createElement('button');b.type='button';b.className='pb b2';b.innerHTML=P.UI.u('share')+' '+T('Share the link','Enviar o link');b.onclick=link;this.append(b)}});
})();
