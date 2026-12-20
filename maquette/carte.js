(()=>{
const $=i=>document.getElementById(i), esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const plats=MENU.flatMap(([,l])=>l);
$('carte').innerHTML=MENU.map(([t,l])=>`<section style="padding:0"><${$('carte').dataset.h||'h2'} class="cat">${esc(t)}</${$('carte').dataset.h||'h2'}>${l.map(p=>`<div class="ligne"><button class="plat" type="button" aria-pressed="false" data-i="${plats.indexOf(p)}"><span class="l">${esc(p[0])}${p[4]?`<i>${esc(p[4])}</i>`:''}</span><em>${esc(p[1])}</em><span class="p">${prix(p[2])}</span></button><button type="button" class="rond-btn" data-ajout="pizza:${esc(p[0])}" aria-label="Commander ${esc(p[0])}">${Panier.ICO.plus}</button></div>`).join('')}</section>`).join('');
const btns=[...document.querySelectorAll('.plat')], racine=document.documentElement, fiche=$('fiche');
const petit=matchMedia('(max-width:900px)'), calme=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* scène 3D */
let S=null; try{S=Pizza3D.scene($('scene'))}catch{racine.classList.add('sans3d')}
let choix=-1, actuelle=null, sortantes=[], coupe=false, tour=0, vtour=0, incl=0, drag=null, sx=0, sy=0, W=1,H=1, visible=true, demande=0, jeton=0, reveil=0;
const doux=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
function taille(){if(!S)return;const c=$('scene');W=c.clientWidth;H=c.clientHeight;S.r.setSize(W,H,false);S.cam.aspect=W/H;S.cam.updateProjectionMatrix();bouger()}

async function montrer(nom,base){
  if(!S) return; const j=++jeton;
  if(actuelle&&actuelle.userData.nom===nom){vtour+=calme?0:5;return bouger()}
  let g; try{g=await Pizza3D.pizza(nom,{base})}catch{return}
  if(j!==jeton) return;
  if(actuelle){actuelle.userData.sort=0;sortantes.push(actuelle)}
  const p=new THREE.Group(); p.add(g); if(Pizza3D.sol)p.add(Pizza3D.sol()); p.userData={nom,g,ent:calme?1:0,ecart:calme?0:1}; S.s.add(p); actuelle=p; bouger();
}
/* place de la pizza : grande et coupée par le bord en haut de l'affiche, puis posée à droite de la carte */
function place(){
  const h=2*6*Math.tan(14*Math.PI/180)/2,w=h*W/H, ouv=racine.classList.contains('ouverte');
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
    p.position.set(L.x+sx*.05,L.y+bob+y,0); p.scale.setScalar(Math.max(.001,L.e*e*(p.userData.g.userData.taille||1)*(1-.17*Math.min(1,p.userData.ecart)))); p.rotation.set(L.i+sy*.12+incl,0,-sx*.1);
    const d=p.userData.ecart; p.userData.g.rotation.y=tour+(p.userData.sens||0);
    p.userData.g.children.forEach(q=>{const u=q.userData;if(p.userData.g.children.length<2||u.dx===undefined)return;const r=d*(.16+.9*Math.max(0,d-1)),z=d>0?(u.i%2?.1:.02)*Math.min(1,d)*(calme?1:1+.35*Math.sin(t/700+u.i*1.7)):0;q.position.set(u.dx*r,z,u.dz*r)});if(p.userData.g.userData.maj)p.userData.g.userData.maj(dt)};
  if(actuelle){const u=actuelle.userData;u.ent=doux(u.ent,1,5.5,dt);u.ecart=doux(u.ecart,coupe?1:0,u.ent>.8?6:3,dt);u.sens=(1-u.ent)*-3.4;pose(actuelle,.25+.75*u.ent,(1-u.ent)*-2.2)}
  sortantes=sortantes.filter(p=>{const u=p.userData;u.sort+=dt*(calme?99:2.6);u.ecart+=dt*3.2;u.sens=(u.sens||0)+dt*2;if(u.sort>=1){S.s.remove(p);p.traverse(o=>o.geometry&&o.geometry.dispose());return false}pose(p,1-u.sort*u.sort,u.sort*u.sort*1.1);return true});
  S.r.render(S.s,S.cam);
  const bas=innerHeight-document.querySelector('.affiche').getBoundingClientRect().bottom; fiche.style.bottom=petit.matches?'':Math.max(0,bas)+26+'px'; const la=c.q>.85&&bas<H*.45; fiche.classList.toggle('vue',!petit.matches&&la); $('prise').style.pointerEvents=petit.matches||la?'auto':'none';
  if(visible&&!document.hidden&&(!calme||t<reveil)) demande=requestAnimationFrame(dessiner);
}
function bouger(){reveil=performance.now()+400;if(S&&!demande&&visible) demande=requestAnimationFrame(dessiner)}

function choisir(i,ouvrir){
  if(i!==choix){choix=i;btns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));const p=plats[i];$('nom').textContent=p[0];$('recette').textContent=p[1];$('ajouter').dataset.ajout='pizza:'+p[0];
    $('couper').hidden=/^calz/.test(p[3]); if(/^calz/.test(p[3]))separer(false); montrer(p[3],/^cr[èe]me/i.test(p[1])?'creme':'tomate')}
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
const lacher=()=>{if(drag&&drag.d<5&&choix>=0&&!/^calz/.test(plats[choix][3]))separer(!coupe);drag=null;pr.classList.remove('tenue')};
pr.addEventListener('pointerup',lacher);pr.addEventListener('pointercancel',()=>{drag=null;pr.classList.remove('tenue')});
if(!calme) addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){sx=e.clientX/innerWidth*2-1;sy=e.clientY/innerHeight*2-1}},{passive:true});
addEventListener('scroll',bouger,{passive:true}); addEventListener('resize',()=>{if(!petit.matches&&racine.classList.contains('ouverte'))racine.classList.remove('ouverte');L=null;taille()});
document.addEventListener('visibilitychange',bouger);
new IntersectionObserver(([e])=>{visible=e.isIntersecting||racine.classList.contains('ouverte');if(!visible){fiche.classList.remove('vue');$('prise').style.pointerEvents='none'}bouger()}).observe($('scene'));
taille(); choisir(plats.findIndex(p=>p[0]==='Italienne'));
})();
