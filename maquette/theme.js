/* Thème clair ou sombre, et les deux boutons ronds fixés en bas à droite (thème et appel),
   comme sur mojf.fr. Chargé dans le <head> de chaque page pour que le thème s'applique avant
   l'affichage, sans flash. Le choix est gardé dans le navigateur ('piazza-theme'). Sans choix,
   on suit le réglage de l'appareil. */
(()=>{
const CLE='piazza-theme', racine=document.documentElement;
const voulu=()=>{try{const v=localStorage.getItem(CLE);if(v==='sombre'||v==='clair')return v}catch{}return matchMedia('(prefers-color-scheme: dark)').matches?'sombre':'clair'};
const appliquer=t=>{racine.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='sombre'?'#140c0a':'#b02323'};
appliquer(voulu());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{try{if(localStorage.getItem(CLE))return}catch{}appliquer(voulu());majBouton()});
const LUNE='<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>';
const SOLEIL='<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>';
let bt=null;
function majBouton(){if(!bt)return;const s=racine.dataset.theme==='sombre';
  bt.querySelector('svg').innerHTML=s?SOLEIL:LUNE;bt.querySelector('.rond-nom span').textContent=s?'Thème clair':'Thème sombre';
  bt.setAttribute('aria-label',s?'Passer en thème clair':'Passer en thème sombre');bt.setAttribute('aria-pressed',s?'true':'false')}
function poser(){
  const z=document.createElement('div');z.className='ronds';
  z.innerHTML=`<button class="rond rond-theme" type="button"><span class="rond-nom" aria-hidden="true"><span></span></span><span class="rond-ico" aria-hidden="true"><svg viewBox="0 0 24 24"></svg></span></button>
  <a class="rond rond-appel" href="tel:+33981326197" aria-label="Appeler La Piazza au 09 81 32 61 97"><span class="rond-nom" aria-hidden="true"><span>09 81 32 61 97</span></span><span class="rond-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></span></a>`;
  document.body.appendChild(z); bt=z.querySelector('.rond-theme'); majBouton();
  bt.addEventListener('click',()=>{const t=racine.dataset.theme==='sombre'?'clair':'sombre';
    racine.classList.add('theme-bascule');appliquer(t);try{localStorage.setItem(CLE,t)}catch{}majBouton();
    setTimeout(()=>racine.classList.remove('theme-bascule'),500)});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',poser); else poser();
})();
