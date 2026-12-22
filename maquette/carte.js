(()=>{
const $=i=>document.getElementById(i), esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const plats=MENU.flatMap(([,l])=>l);
$('carte').innerHTML=MENU.map(([t,l])=>`<section style="padding:0"><${$('carte').dataset.h||'h2'} class="cat">${esc(t)}</${$('carte').dataset.h||'h2'}>${l.map(p=>`<div class="ligne"><button class="plat" type="button" aria-pressed="false" data-i="${plats.indexOf(p)}"><span class="l">${esc(p[0])}${p[4]?`<i>${esc(p[4])}</i>`:''}</span><em>${esc(p[1])}</em><span class="p"><span>${prix(p[2])}</span></span></button><button type="button" class="rond-btn" data-ajout="pizza:${esc(p[0])}" aria-label="Commander ${esc(p[0])}">${Panier.ICO.plus}</button></div>`).join('')}</section>`).join('');
const btns=[...document.querySelectorAll('.plat')], racine=document.documentElement, fiche=$('fiche');
/* deux tarifs sur la carte du restaurant : à emporter (celui de la commande en ligne) et sur place */
const INFO=window.PIZZA||{surPlace:{},allergenes:{},noms:{},enSalle:{}}, aTable=p=>INFO.surPlace[p[0]];
const tarif=document.querySelector('.tarif');
if(tarif){
  const note=document.querySelector('.tarif-note'), anime=window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ecrire=(b,place)=>{const p=plats[+b.dataset.i],v=place?aTable(p):p[2],e=b.querySelector('.p');e.firstChild.textContent=v==null?'À emporter':prix(v);e.classList.toggle('seul',v==null)};
  tarif.addEventListener('click',ev=>{const c=ev.target.closest('button[data-tarif]');if(!c||c.getAttribute('aria-pressed')==='true')return;
    const place=c.dataset.tarif==='place';tarif.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===c));tarif.classList.toggle('place',place);
    if(note)note.textContent=place?'Prix à table. La commande en ligne reste au prix à emporter.':'Prix à emporter, celui de la commande en ligne.';
    if(!anime)return btns.forEach(b=>ecrire(b,place));
    const vus=btns.filter(b=>{const r=b.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});
    btns.forEach(b=>{if(!vus.includes(b))ecrire(b,place)});
    vus.forEach((b,k)=>{const e=b.querySelector('.p').firstChild;gsap.timeline({delay:k*.028}).to(e,{yPercent:-70,opacity:0,duration:.16,ease:'power2.in',onComplete:()=>ecrire(b,place)}).fromTo(e,{yPercent:70,opacity:0},{yPercent:0,opacity:1,duration:.32,ease:'back.out(2)'})});
  });
}
const petit=matchMedia('(max-width:900px)'), calme=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* scène 3D */
let S=null; try{S=Pizza3D.scene($('scene'))}catch{racine.classList.add('sans3d')}
let choix=-1, actuelle=null, sortantes=[], coupe=false, tour=0, vtour=0, incl=0, drag=null, sx=0, sy=0, W=1,H=1, visible=true, demande=0, jeton=0, reveil=0;
const doux=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
function taille(){if(!S)return;const c=$('scene');W=c.clientWidth;H=c.clientHeight;S.r.setSize(W,H,false);S.cam.aspect=W/H;S.cam.updateProjectionMatrix();bouger()}

/* Vraie photo du restaurant (photos.js) ou illustration : la légende et le bouton des parts suivent.
   Une pizza « entière » n'a pas de parts à séparer : calzone, ou photo montrée telle quelle. */
const vraie=p=>Pizza3D.vraie(p[0]), entiere=p=>{const v=vraie(p);return /^calz/.test(p[3])||!!(v&&!v.dessus)};
function majPhoto(p){
  const v=vraie(p), e=entiere(p), mot=v?'Photo prise au restaurant.':"Photo d'illustration.", q=x=>document.querySelector(x);
  $('couper').hidden=e; if(e&&coupe)separer(false);
  if(q('.legende'))q('.legende').textContent=mot+(v&&!v.dessus?'':' Faites glisser la pizza pour la tourner.');
  if(q('.pzf-couper'))q('.pzf-couper').hidden=e; if(q('.pzf-photo'))q('.pzf-photo').textContent=mot;
}
// plat : la ligne de la carte. Si la pizza a sa vraie photo, elle remplace l'illustration ; si le fichier manque, on garde la 3D
async function montrer(nom,base,plat){
  if(!S) return; const j=++jeton, ph=plat&&vraie(plat), illu=nom; if(ph) nom='photo:'+plat[0];
  if(actuelle&&actuelle.userData.nom===nom){vtour+=calme?0:5;return bouger()}
  let g; try{g=await Pizza3D.pizza(nom,{base,photo:ph})}
  catch{if(!ph)return; delete window.PHOTOS.pizzas[plat[0]]; if(plats[choix]===plat)majPhoto(plat); try{g=await Pizza3D.pizza(nom=illu,{base})}catch{return}}
  if(j!==jeton) return;
  if(actuelle){actuelle.userData.sort=0;sortantes.push(actuelle)}
  const p=new THREE.Group(); p.add(g); if(Pizza3D.sol)p.add(Pizza3D.sol()); p.userData={nom,g,ent:calme?1:0,ecart:calme?0:1}; S.s.add(p); actuelle=p; bouger();
}
/* place de la pizza : grande et coupée par le bord en haut de l'affiche, puis posée à droite de la carte */
function place(){
  const h=2*6*Math.tan(14*Math.PI/180)/2,w=h*W/H, ouv=racine.classList.contains('ouverte');
  // fiche (mise en page de Noah) : au milieu de la partie gauche sur ordinateur, en haut sur téléphone
  if(fp){ if(petit.matches){const e=Math.min(.8*w,.35*h);return{x:0,y:h*.5,e,i:.85,q:1}} const g=1-(pzCote.offsetWidth||0)/W, e=Math.min(w*g*.72,h*.66);return{x:-w*(1-g),y:h*.04,e,i:.9,q:1} }
  if(petit.matches){ if(ouv){const e=Math.min(.86*w,.62*h);return{x:0,y:h*.42,e,i:.75}} const e=w*.74;return{x:w*.48,y:h-e*.42,e,i:1.15}}
  const haut=$('carte').getBoundingClientRect().top, p=Math.max(0,Math.min(1,1-(haut-H*.35)/(H*.5))), q=p*p*(3-2*p);
  const e1=Math.min(w*.36,h*.6), e0=Math.min(w*.44,h*.95), mix=(a,b)=>a+(b-a)*q;
  return{x:mix(w-e0*.62,w*.58),y:mix(h-e0*.6,h*.3),e:mix(e0,e1),i:mix(1.2,.78),q};
}
let L=null, avant=0;
function dessiner(t){
  demande=0; const dt=Math.min(.05,(t-avant)/1000||.016); avant=t;
  const c=place(); if(!L||calme) L={...c}; else for(const k of ['x','y','e','i']) L[k]=doux(L[k],c[k],7,dt);
  if(!drag){vtour=doux(vtour,calme?0:.16,2.2,dt)} tour+=vtour*dt; incl=drag?incl:doux(incl,0,2.5,dt);
  const pose=(p,e,y)=>{const bob=calme?0:Math.sin(t/1400)*.025;
    const ph=p.userData.g.userData.photo;        // une vraie photo se tient droite, face à l'objectif, et ne tourne pas
    p.position.set(L.x+sx*.05,L.y+bob+y,0); p.scale.setScalar(Math.max(.001,L.e*e*(p.userData.g.userData.taille||1)*(1-.17*Math.min(1,p.userData.ecart)))); p.rotation.set(ph?Math.PI/2+sy*.05:L.i+sy*.12+incl,0,ph?-sx*.04:-sx*.1);
    const d=p.userData.ecart; p.userData.g.rotation.y=ph?(p.userData.sens||0)*.3:tour+(p.userData.sens||0);
    p.userData.g.children.forEach(q=>{const u=q.userData;if(p.userData.g.children.length<2||u.dx===undefined)return;const r=d*(.16+.9*Math.max(0,d-1)),z=d>0?(u.i%2?.1:.02)*Math.min(1,d)*(calme?1:1+.35*Math.sin(t/700+u.i*1.7)):0;q.position.set(u.dx*r,z,u.dz*r)});if(p.userData.g.userData.maj)p.userData.g.userData.maj(dt)};
  if(actuelle){const u=actuelle.userData;u.ent=doux(u.ent,1,5.5,dt);u.ecart=doux(u.ecart,coupe?1:0,u.ent>.8?6:3,dt);u.sens=(1-u.ent)*-3.4;pose(actuelle,.25+.75*u.ent,(1-u.ent)*-2.2)}
  sortantes=sortantes.filter(p=>{const u=p.userData;u.sort+=dt*(calme?99:2.6);u.ecart+=dt*3.2;u.sens=(u.sens||0)+dt*2;if(u.sort>=1){S.s.remove(p);p.traverse(o=>o.geometry&&o.geometry.dispose());return false}pose(p,1-u.sort*u.sort,u.sort*u.sort*1.1);return true});
  S.r.render(S.s,S.cam);
  const bas=innerHeight-document.querySelector('.affiche').getBoundingClientRect().bottom; fiche.style.bottom=petit.matches?'':Math.max(0,bas)+26+'px'; const la=c.q>.85&&bas<H*.45; fiche.classList.toggle('vue',!petit.matches&&la&&!fp); $('prise').style.pointerEvents=!fp&&(petit.matches||la)?'auto':'none';
  if(visible&&!document.hidden&&(!calme||t<reveil)) demande=requestAnimationFrame(dessiner);
}
function bouger(){reveil=performance.now()+400;if(S&&!demande&&visible) demande=requestAnimationFrame(dessiner)}

function choisir(i,ouvrir){
  if(i!==choix){choix=i;btns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));const p=plats[i];$('nom').textContent=p[0];$('recette').textContent=p[1];$('ajouter').dataset.ajout='pizza:'+p[0];
    majPhoto(p); montrer(p[3],/^cr[èe]me/i.test(p[1])?'creme':'tomate',p)}
  if(ouvrir&&petit.matches) feuille(true);
}
function separer(x){coupe=x;$('couper').setAttribute('aria-pressed',x);$('couper').textContent=x?'Rassembler les parts':'Séparer les parts';bouger()}
let retour=null;
function feuille(x){if(x)retour=document.activeElement;racine.classList.toggle('ouverte',x);L=null;taille();if(x)$('fermer').focus({preventScroll:true});else if(retour)retour.focus({preventScroll:true})}
let att;
btns.forEach(b=>{const i=+b.dataset.i;
  b.addEventListener('click',()=>choisir(i,true));
  b.addEventListener('focus',()=>{if(!petit.matches)choisir(i)});
});
/* survol : seulement quand la souris bouge vraiment, pas quand la page défile dessous */
let ux=-1,uy=-1,sur=null;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||petit.matches||(e.clientX===ux&&e.clientY===uy))return;ux=e.clientX;uy=e.clientY;
  const b=e.target.closest?e.target.closest('.plat'):null;if(b===sur)return;sur=b;clearTimeout(att);if(b)att=setTimeout(()=>choisir(+b.dataset.i),110)},{passive:true});
addEventListener('scroll',()=>{clearTimeout(att);sur=null},{passive:true});
$('couper').addEventListener('click',()=>separer(!coupe));
$('fermer').addEventListener('click',()=>feuille(false));
$('ajouter').addEventListener('click',()=>{if(racine.classList.contains('ouverte'))feuille(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(racine.classList.contains('ouverte'))feuille(false)}});
const pr=$('prise');
pr.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,d:0};pr.setPointerCapture(e.pointerId);pr.classList.add('tenue')});
pr.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;tour+=dx*.008;vtour=dx*.35;incl=Math.max(-.6,Math.min(.5,incl+dy*.005));drag.d+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;bouger()});
const lacher=()=>{if(drag&&drag.d<5&&choix>=0&&!entiere(plats[choix]))separer(!coupe);drag=null;pr.classList.remove('tenue')};
pr.addEventListener('pointerup',lacher);pr.addEventListener('pointercancel',()=>{drag=null;pr.classList.remove('tenue')});
if(!calme) addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){sx=e.clientX/innerWidth*2-1;sy=e.clientY/innerHeight*2-1}},{passive:true});
addEventListener('scroll',bouger,{passive:true}); addEventListener('resize',()=>{if(!petit.matches&&racine.classList.contains('ouverte'))racine.classList.remove('ouverte');L=null;taille()});
document.addEventListener('visibilitychange',bouger);
new IntersectionObserver(([e])=>{visible=e.isIntersecting||racine.classList.contains('ouverte')||fp;if(!visible){fiche.classList.remove('vue');$('prise').style.pointerEvents='none'}bouger()}).observe($('scene'));

/* ---------- la fiche d'une pizza : la pizza à gauche, la recette et les allergènes à droite ---------- */
let fp=false;
const catDe=i=>{let n=0;for(const[t,l]of MENU){if(i<n+l.length)return t;n+=l.length}return''};
// allergènes : les numéros imprimés sur la carte du restaurant, plus l'œuf quand la recette en contient et que la carte l'oublie
const allergenes=p=>{const n=new Set(INFO.allergenes[p[0]]||[1,7]);if(/œuf/i.test(p[1]))n.add(3);return [...n].sort((a,b)=>a-b).map(k=>INFO.noms[k]||('n° '+k))};
const VIANDE=/jambon|viande|merguez|poulet|andouillette|chorizo|lardons|saumon|thon|anchois|parme/i;
const pf=document.createElement('div');pf.className='pz-fiche';pf.hidden=true;pf.setAttribute('role','dialog');pf.setAttribute('aria-modal','true');pf.setAttribute('aria-labelledby','pzf-titre');
pf.innerHTML=`<p class="pzf-fond" aria-hidden="true"></p><button class="pzf-fermer" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>Toute la carte</button>
  <div class="pzf-nav"><button type="button" class="pzf-prec"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg><span></span></button><button type="button" class="pzf-couper" aria-pressed="false">Séparer les parts</button><button type="button" class="pzf-suiv"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button></div>
  <div class="pzf-cote"><article class="pzf-panneau" tabindex="-1"><div class="pzf-espace" aria-hidden="true"></div><div class="pzf-contenu"></div></article>
  <div class="pzf-barre"><span class="pzf-prix"></span><button class="pzf-commande" type="button">Je commande</button></div></div>`;
document.body.append(pf);
const pzp=pf.querySelector('.pzf-panneau'),pzc=pf.querySelector('.pzf-contenu'),pzCote=pf.querySelector('.pzf-cote'),pzFond=pf.querySelector('.pzf-fond');
// le grand nom remplit la largeur de la partie gauche (en haut sur téléphone), plus petit s'il est long
function ajusterNomP(){const s=pzFond.firstChild;if(!s)return;const large=petit.matches?innerWidth*.92:(innerWidth-pzCote.offsetWidth)*.86,max=petit.matches?84:Math.min(150,innerHeight*.155);
  pzFond.style.fontSize='100px';pzFond.style.fontSize=Math.min(max,100*large/(s.offsetWidth||1)).toFixed(1)+'px'}
addEventListener('resize',()=>{if(fp)ajusterNomP()});
// sur téléphone, le panneau qui remonte passe devant la pizza : elle s'efface avec les flèches
pzp.addEventListener('scroll',()=>racine.classList.toggle('pzf-deplie',petit.matches&&pzp.scrollTop>pf.querySelector('.pzf-espace').offsetHeight*.45),{passive:true});
function remplirP(i){
  const p=plats[i],ing=p[1].split(/,\s*/),creme=/^cr[èe]me/i.test(p[1]),calz=/^calz/.test(p[3]);
  const all=allergenes(p),vege=!VIANDE.test(p[1]),table=aTable(p),plus=INFO.enSalle[p[0]];
  const rep=[INFO.taille||'',calz?'Chausson fermé':'',creme?'Base crème':'Base tomate',vege?'Végétarienne':''].filter(Boolean);
  pzc.innerHTML=`<p class="pzf-sur">${esc(catDe(i))}</p><div class="pzf-titre"><h2 class="pzf-nom" id="pzf-titre">${esc(p[0])}</h2>${p[4]?`<p class="pzf-badge">${esc(p[4].toLowerCase())}</p>`:''}</div>
    <ul class="pzf-reperes">${rep.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
    <dl class="pzf-tarifs"><div><dt>À emporter</dt><dd>${prix(p[2])}</dd></div><div><dt>Sur place</dt><dd>${table==null?'<small>Pas sur la carte de la salle</small>':prix(table)+(plus?`<small>${esc(plus)}</small>`:'')}</dd></div></dl>
    <section class="pzf-bloc"><h3>Ce qu'il y a dessus</h3><ul class="pzf-ing">${ing.map(x=>`<li>${esc(x.charAt(0).toUpperCase()+x.slice(1))}</li>`).join('')}</ul></section>
    <section class="pzf-bloc pzf-allerg"><h3>Allergènes</h3><ul class="pzf-all">${all.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
      <p class="pzf-note">Relevés sur la carte du restaurant. Pour les traces ou une allergie sévère, demandez au restaurant.</p></section>
    <p class="pzf-source"><span class="pzf-photo">Photo d'illustration.</span> Prix, recette et allergènes relevés sur la carte du restaurant, à valider avec le pizzaiolo.</p>`;
  pf.querySelector('.pzf-prix').innerHTML=`${prix(p[2])}<small>à emporter</small>`; pf.querySelector('.pzf-commande').dataset.ajout='pizza:'+p[0];
  pzFond.innerHTML=`<span>${esc(p[0])}</span>`; ajusterNomP();
  const nm=k=>plats[(i+k+plats.length)%plats.length][0];
  pf.querySelector('.pzf-prec span').textContent=nm(-1);pf.querySelector('.pzf-suiv span').textContent=nm(1);
  pf.querySelector('.pzf-prec').setAttribute('aria-label','Pizza précédente : '+nm(-1));pf.querySelector('.pzf-suiv').setAttribute('aria-label','Pizza suivante : '+nm(1));
  majPhoto(p); majCouper();
  if(window.gsap&&!calme){gsap.fromTo(pzc.children,{y:24,opacity:0},{y:0,opacity:1,duration:.7,ease:'expo.out',stagger:.05,delay:fp?.05:.4,overwrite:true});
    gsap.fromTo(pzc.querySelectorAll('.pzf-ing li'),{x:18,opacity:0},{x:0,opacity:1,duration:.5,ease:'power3.out',stagger:.04,delay:fp?.25:.7})}
}
function majCouper(){const b=pf.querySelector('.pzf-couper');b.setAttribute('aria-pressed',coupe);b.textContent=coupe?'Rassembler les parts':'Séparer les parts'}
let pzRetour=null,pzPousse=false,etaitOuverte=false;
function ouvrirP(){
  if(fp||choix<0||!S) return; fp=true; pzRetour=document.activeElement; etaitOuverte=racine.classList.contains('ouverte');
  if(etaitOuverte){racine.classList.remove('ouverte')}
  pf.hidden=false; remplirP(choix); racine.classList.add('pz-ouverte'); L=null; taille(); pzp.scrollTop=0;
  if(window.gsap&&!calme){gsap.fromTo(pf,{'--voile':0},{'--voile':1,duration:.5,ease:'power2.out'});
    gsap.fromTo(pzCote,{xPercent:petit.matches?0:105,yPercent:petit.matches?105:0},{xPercent:0,yPercent:0,duration:.95,ease:'expo.out',delay:.12});
    gsap.fromTo(pf.querySelectorAll('.pzf-fermer,.pzf-nav'),{opacity:0,y:12},{opacity:1,y:0,duration:.6,delay:.5,stagger:.08,ease:'power2.out'})}
  history.pushState({pizza:plats[choix][0]},'','#pizza-'+plats[choix][3]); pzPousse=true;
  setTimeout(()=>pf.querySelector('.pzf-fermer').focus({preventScroll:true}),50); bouger();
}
function fermerP(parHist){
  if(!fp) return; fp=false;
  const fin=()=>{if(fp)return;pf.hidden=true;racine.classList.remove('pz-ouverte','pzf-deplie');L=null;taille();if(etaitOuverte&&petit.matches)racine.classList.add('ouverte')};
  if(window.gsap&&!calme){gsap.to(pzCote,{xPercent:petit.matches?0:105,yPercent:petit.matches?105:0,duration:.55,ease:'power3.in'});racine.classList.remove('pzf-deplie');gsap.to(pf,{'--voile':0,duration:.5,delay:.2,ease:'power2.in',onComplete:fin});gsap.to(pf.querySelectorAll('.pzf-fermer,.pzf-nav'),{opacity:0,duration:.3})} else fin();
  if(pzPousse&&!parHist){pzPousse=false;history.back()} else pzPousse=false;
  if(pzRetour&&pzRetour.focus) pzRetour.focus({preventScroll:true}); bouger();
}
function voisinP(d){const i=(choix+d+plats.length)%plats.length;choisir(i);remplirP(i);pzp.scrollTop=0;history.replaceState({pizza:plats[i][0]},'','#pizza-'+plats[i][3])}
addEventListener('popstate',()=>{if(fp)fermerP(true)});
pf.querySelector('.pzf-fermer').addEventListener('click',()=>fermerP());
pf.querySelector('.pzf-prec').addEventListener('click',()=>voisinP(-1));
pf.querySelector('.pzf-suiv').addEventListener('click',()=>voisinP(1));
pf.querySelector('.pzf-couper').addEventListener('click',()=>{separer(!coupe);majCouper()});
pf.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermerP()}
  else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('.pzf-panneau')){e.preventDefault();voisinP(e.key==='ArrowLeft'?-1:1)}
  else if(e.key==='Tab'){const f=[...pf.querySelectorAll('button')].filter(x=>x.offsetParent!==null),a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
pf.addEventListener('wheel',e=>{e.preventDefault();pzp.scrollTop+=e.deltaY},{passive:false});
pf.addEventListener('touchmove',e=>{if(!e.target.closest('.pzf-panneau'))e.preventDefault()},{passive:false});
{let g=null;
 pf.addEventListener('pointerdown',e=>{if(e.target.closest('button,.pzf-contenu,.pzf-barre'))return;g={x:e.clientX,y:e.clientY,d:0};drag=g;pf.setPointerCapture(e.pointerId)});
 pf.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;tour+=dx*.008;vtour=dx*.35;incl=Math.max(-.6,Math.min(.5,incl+dy*.005));g.d+=Math.abs(dx)+Math.abs(dy);g.x=e.clientX;g.y=e.clientY;bouger()});
 const fin=()=>{if(g&&g.d<5&&!entiere(plats[choix])){separer(!coupe);majCouper()}g=null;drag=null};pf.addEventListener('pointerup',fin);pf.addEventListener('pointercancel',()=>{g=null;drag=null});}
const voirP=document.createElement('button');voirP.type='button';voirP.className='voir';voirP.textContent='La fiche';$('couper').after(voirP);
voirP.addEventListener('click',ouvrirP);
$('nom').addEventListener('click',ouvrirP);
taille(); choisir(plats.findIndex(p=>p[0]==='Italienne'));
})();
