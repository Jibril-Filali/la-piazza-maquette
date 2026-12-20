/* Les boissons en 3D : la section reste à l'écran pendant qu'on défile, la boisson tourne et change.
   Les quatre objets (canette, gourde, bouteille, verre) sont dessinés en code avec three.js :
   aucun modèle téléchargé, donc pas de droits à céder ni de crédit à afficher. Les étiquettes
   sont génériques, sans marque. À remplacer par des photos ou des modèles des vrais produits
   quand Stefano aura donné sa carte des boissons. */
(()=>{
const zone=document.getElementById('boissons3d'); if(!zone||!window.THREE) return;
const T=THREE, TAU=Math.PI*2, calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BOISSONS=[
  {cle:'boissons:Soda',nom:'Soda',mot:'Fraîche',ligne:'Bien fraîche, en canette',texte:'Le soda qui va avec la pizza. Servi frais, sur place ou à emporter.',fond:'#9b1a1a',obj:'canette',c1:'#c62c22',c2:'#fdf6ea'},
  {cle:'boissons:Capri-Sun',nom:'Capri-Sun',mot:'Gourde',ligne:'La gourde avec sa paille',texte:'Le jus de fruits des enfants, et des grands. Il est aussi dans le menu Bambino.',fond:'#d8701c',obj:'gourde',c1:'#f6a531',c2:'#2b0a08'},
  {cle:'boissons:Eau minérale',nom:'Eau minérale',mot:'Source',ligne:'En bouteille',texte:"Pour tout le repas, à partager à table ou à emporter avec votre commande.",fond:'#1f6680',obj:'bouteille',c1:'#bfe3ef',c2:'#1f6680'},
  {cle:"boissons:Sirop à l'eau",nom:"Sirop à l'eau",mot:'Sirop',ligne:'Le sirop de votre choix',texte:"Allongé d'eau bien fraîche, avec des glaçons. Demandez les parfums du jour.",fond:'#2f7a4e',obj:'verre',c1:'#d8283f',c2:'#fdf6ea'}
];
const $=s=>zone.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$('.b3-points').innerHTML=BOISSONS.map((b,i)=>`<button type="button" data-i="${i}" aria-label="${esc(b.nom)}"></button>`).join('');

/* --- rendu --- */
const toile=$('canvas'), R=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true});
R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.05;
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene(), C=new T.PerspectiveCamera(30,1,.1,50); C.position.set(0,0,9.2);
// un petit studio pour les reflets : quelques panneaux lumineux, cuits une fois en carte d'environnement
{const pm=new T.PMREMGenerator(R), st=new T.Scene(), m=c=>new T.MeshBasicMaterial({color:c,side:T.BackSide});
 st.add(new T.Mesh(new T.SphereGeometry(10,24,12),m(0x3a2a24)));
 [[0,6,0,8,1,0xffffff],[6,1,3,1,5,0xfff1dc],[-6,0,2,1,5,0xffe2c4],[0,-2,-7,6,3,0x9a7a66]].forEach(([x,y,z,w,h,c])=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);st.add(p)});
 S.environment=pm.fromScene(st,.04).texture; pm.dispose();}
S.add(new T.HemisphereLight(0xfff4e6,0x2b0a08,.5));
const soleil=new T.DirectionalLight(0xffffff,1.6); soleil.position.set(3,5,6); S.add(soleil);

/* étiquettes dessinées sur un canvas */
function etiquette(b,larg,haut,dessin){
  const c=document.createElement('canvas'); c.width=larg; c.height=haut; const x=c.getContext('2d');
  dessin(x,larg,haut,b); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;
}
const titre=(x,txt,cx,cy,taille,coul)=>{x.fillStyle=coul;x.textAlign='center';x.textBaseline='middle';x.font=`${taille}px "Gajraj One","Arial Black",sans-serif`;x.fillText(txt,cx,cy)};
const plume=(x,txt,cx,cy,taille,coul)=>{x.fillStyle=coul;x.textAlign='center';x.textBaseline='middle';x.font=`500 ${taille}px "WindSong",cursive`;x.fillText(txt,cx,cy)};
const metal=new T.MeshStandardMaterial({color:0xd9d4cc,metalness:1,roughness:.28});

function canette(b){
  const g=new T.Group();
  const tex=etiquette(b,1024,512,(x,w,h)=>{
    x.fillStyle=b.c1;x.fillRect(0,0,w,h);
    x.fillStyle=b.c2;for(let i=0;i<4;i++){x.fillRect(0,h*.1+i*16,w,6)} x.fillRect(0,h*.86,w,10);
    for(const k of [0,.5]){plume(x,'La Piazza',w*(k+.25),h*.3,70,b.c2);titre(x,'SODA',w*(k+.25),h*.58,150,b.c2);x.font='600 34px "Hanken Grotesk",sans-serif';x.fillText('33 cl · bien frais',w*(k+.25),h*.78)}
  });
  tex.wrapS=T.RepeatWrapping;tex.offset.x=.25;
  const corps=new T.Mesh(new T.CylinderGeometry(.62,.62,1.9,64,1,true),new T.MeshStandardMaterial({map:tex,metalness:.55,roughness:.32}));
  g.add(corps);
  const bas=new T.LatheGeometry([[0,-1.13],[.46,-1.13],[.56,-1.09],[.62,-.95]].map(([r,y])=>new T.Vector2(r,y)),64);
  const haut=new T.LatheGeometry([[.62,.95],[.6,1.02],[.5,1.12],[.5,1.17],[.46,1.17],[.44,1.13],[0,1.13]].map(([r,y])=>new T.Vector2(r,y)),64);
  g.add(new T.Mesh(bas,metal),new T.Mesh(haut,metal));
  const anneau=new T.Mesh(new T.TorusGeometry(.13,.025,8,24),metal); anneau.rotation.x=Math.PI/2; anneau.position.set(.12,1.15,0); g.add(anneau);
  return g;
}
function gourde(b){
  const g=new T.Group(), W=1.6, H=2.2;
  const devant=etiquette(b,512,704,(x,w,h)=>{
    const d=x.createLinearGradient(0,0,0,h);d.addColorStop(0,'#ffd36a');d.addColorStop(1,b.c1);x.fillStyle=d;x.fillRect(0,0,w,h);
    x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<9;i++){x.beginPath();x.arc(60+i*55,h*.2+Math.sin(i)*40,18+i%3*8,0,TAU);x.fill()}
    x.fillStyle='#fdf6ea';x.beginPath();x.ellipse(w/2,h*.55,w*.4,h*.2,0,0,TAU);x.fill();
    plume(x,'La Piazza',w/2,h*.45,64,b.c2);titre(x,'JUS',w/2,h*.58,120,'#d8701c');
    x.fillStyle=b.c2;x.font='600 30px "Hanken Grotesk",sans-serif';x.fillText('orange · multifruit',w/2,h*.69);
    x.fillStyle='rgba(43,10,8,.18)';x.fillRect(0,0,w,26);x.fillRect(0,h-26,w,26);
  });
  const geo=(sens)=>{const p=new T.PlaneGeometry(W,H,32,40),a=p.attributes.position;
    for(let i=0;i<a.count;i++){const u=a.getX(i)/(W/2),v=a.getY(i)/(H/2);a.setZ(i,sens*.32*Math.pow(Math.max(0,1-u*u),.6)*Math.pow(Math.max(0,1-Math.pow(Math.abs(v),3)),.7))}
    p.computeVertexNormals();return p};
  const mat=new T.MeshStandardMaterial({map:devant,metalness:.35,roughness:.35});
  const dos=new T.MeshStandardMaterial({color:b.c1,metalness:.35,roughness:.4,side:T.BackSide});
  g.add(new T.Mesh(geo(1),mat),new T.Mesh(geo(-1),dos));
  const soudure=new T.Mesh(new T.BoxGeometry(W,.12,.04),new T.MeshStandardMaterial({color:0xd8b27a,metalness:.5,roughness:.5}));soudure.position.y=H/2-.02;g.add(soudure);
  const paille=new T.Mesh(new T.CylinderGeometry(.035,.035,1.4,12),new T.MeshStandardMaterial({color:0xfdf6ea,roughness:.4}));paille.position.set(.38,1.35,.05);paille.rotation.z=-.35;g.add(paille);
  return g;
}
function bouteille(b){
  const g=new T.Group();
  const prof=[[0,-1.25],[.5,-1.25],[.58,-1.17],[.6,-1],[.6,.35],[.52,.62],[.3,.92],[.22,1.05],[.22,1.2],[0,1.2]].map(([r,y])=>new T.Vector2(r,y));
  const verre=new T.MeshPhysicalMaterial({color:0xd9f0f7,metalness:0,roughness:.06,transmission:.92,thickness:.6,ior:1.4,transparent:true,opacity:.95});
  g.add(new T.Mesh(new T.LatheGeometry(prof,64),verre));
  const eau=new T.Mesh(new T.LatheGeometry(prof.slice(0,6).map(v=>new T.Vector2(v.x*.94,v.y*.98)),64),new T.MeshPhysicalMaterial({color:0x9fd3e6,roughness:.1,transmission:.7,transparent:true,opacity:.55}));g.add(eau);
  const tex=etiquette(b,1024,320,(x,w,h)=>{x.fillStyle='#fdf6ea';x.fillRect(0,0,w,h);x.fillStyle=b.c2;x.fillRect(0,0,w,14);x.fillRect(0,h-14,w,14);
    for(const k of [0,.5]){plume(x,'La Piazza',w*(k+.25),h*.33,56,b.c2);titre(x,'EAU',w*(k+.25),h*.66,110,b.c2)}});
  tex.wrapS=T.RepeatWrapping;tex.offset.x=.25;
  const bande=new T.Mesh(new T.CylinderGeometry(.615,.615,.9,64,1,true),new T.MeshStandardMaterial({map:tex,roughness:.6}));bande.position.y=-.35;g.add(bande);
  const bouchon=new T.Mesh(new T.CylinderGeometry(.25,.25,.22,32),new T.MeshStandardMaterial({color:0x1f6680,roughness:.5}));bouchon.position.y=1.3;g.add(bouchon);
  return g;
}
function verre(b){
  const g=new T.Group();
  const prof=[[0,-1.05],[.5,-1.05],[.55,-1],[.68,1.05],[.64,1.05],[.51,-.92],[0,-.92]].map(([r,y])=>new T.Vector2(r,y));
  g.add(new T.Mesh(new T.LatheGeometry(prof,64),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.04,transmission:.95,thickness:.3,ior:1.45,transparent:true,opacity:.9})));
  const liq=[[0,-.9],[.5,-.9],[.62,.6],[0,.6]].map(([r,y])=>new T.Vector2(r,y));
  g.add(new T.Mesh(new T.LatheGeometry(liq,64),new T.MeshStandardMaterial({color:b.c1,roughness:.18,metalness:0,emissive:b.c1,emissiveIntensity:.18})));
  const glace=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.2,transmission:.8,transparent:true,opacity:.7});
  [[.15,.45,.1,.4],[-.2,.38,-.1,-.3],[.02,.5,-.22,.9]].forEach(([x,y,z,r])=>{const c=new T.Mesh(new T.BoxGeometry(.34,.3,.34),glace);c.position.set(x,y,z);c.rotation.set(r,r*1.3,0);g.add(c)});
  const paille=new T.Mesh(new T.CylinderGeometry(.04,.04,2.2,12),new T.MeshStandardMaterial({color:0xfdf6ea,roughness:.4}));paille.position.set(.25,.75,0);paille.rotation.z=-.28;g.add(paille);
  const citron=new T.Mesh(new T.CylinderGeometry(.32,.32,.05,32),new T.MeshStandardMaterial({color:0xf3d34a,roughness:.5}));citron.position.set(-.55,1.02,0);citron.rotation.set(Math.PI/2,0,.3);g.add(citron);
  return g;
}
const FAB={canette,gourde,bouteille,verre};

/* petites bulles qui montent */
const bulles=new T.Group(); S.add(bulles);
const mb=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.1,transmission:.6,transparent:true,opacity:.5});
for(let i=0;i<26;i++){const m=new T.Mesh(new T.SphereGeometry(.05+Math.random()*.09,12,8),mb);m.position.set((Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*2-1);m.userData.v=.004+Math.random()*.01;bulles.add(m)}

let objets=[], actuel=-1, tourne=0, cible=0, vu=false;
const porte=new T.Group(); S.add(porte);
async function preparer(){
  try{await Promise.all([document.fonts.load('80px "Gajraj One"'),document.fonts.load('500 60px "WindSong"'),document.fonts.load('600 30px "Hanken Grotesk"')])}catch{}
  objets=BOISSONS.map(b=>{const o=FAB[b.obj](b);o.visible=false;porte.add(o);return o});
  montrer(0,true);
}

/* --- texte et couleur --- */
const nb=BOISSONS.length;
function montrer(i,direct){
  if(i===actuel) return; const avant=actuel; actuel=i; const b=BOISSONS[i];
  zone.style.setProperty('--b3-fond',b.fond);
  $('.b3-num').textContent=`0${i+1} / 0${nb}`;
  $('.b3-nom').textContent=b.nom; $('.b3-ligne').textContent=b.ligne; $('.b3-texte').textContent=b.texte;
  $('.b3-mot').textContent=b.mot;
  const bt=$('.b3-commande'); bt.dataset.ajout=b.cle; bt.setAttribute('aria-label','Commander '+b.nom);
  zone.querySelectorAll('.b3-points button').forEach((p,k)=>p.setAttribute('aria-current',k===i?'true':'false'));
  if(!objets.length) return;
  const o=objets[i];
  if(direct||calme||!window.gsap){objets.forEach((x,k)=>{x.visible=k===i;x.scale.setScalar(1)});return}
  const a=objets[avant];
  gsap.killTweensOf([a.scale,o.scale]);
  gsap.to(a.scale,{x:.01,y:.01,z:.01,duration:.35,ease:'back.in(2)',onComplete:()=>{a.visible=false}});
  o.visible=true;o.scale.setScalar(.01);o.rotation.y=-Math.PI;
  gsap.to(o.scale,{x:1,y:1,z:1,duration:.7,delay:.25,ease:'back.out(1.8)'});
  gsap.to(o.rotation,{y:0,duration:1.1,delay:.2,ease:'expo.out'});
  gsap.fromTo(zone.querySelectorAll('.b3-texte-bloc > *'),{y:24,opacity:0},{y:0,opacity:1,stagger:.06,duration:.6,ease:'expo.out',overwrite:true});
  gsap.fromTo($('.b3-mot'),{yPercent:30,opacity:0},{yPercent:0,opacity:1,duration:.8,ease:'expo.out',overwrite:true});
}

/* --- défilement : la section est épinglée, chaque quart de défilement montre une boisson --- */
let st=null;
if(window.gsap&&window.ScrollTrigger&&!calme){
  gsap.registerPlugin(ScrollTrigger); zone.classList.add('epingle');
  st=ScrollTrigger.create({trigger:zone,start:'top top',end:()=>'+='+innerHeight*nb,pin:true,scrub:true,invalidateOnRefresh:true,
    onUpdate(s){cible=s.progress*TAU*1.5; montrer(Math.min(nb-1,Math.floor(s.progress*nb*.999)))}});
}
zone.querySelector('.b3-points').addEventListener('click',e=>{const p=e.target.closest('button');if(!p)return;const i=+p.dataset.i;
  if(st){const y=st.start+(st.end-st.start)*((i+.5)/nb);scrollTo({top:y,behavior:'smooth'})} else montrer(i)});

/* --- boucle, seulement quand la section est à l'écran --- */
const base={x:0,y:0,s:1};
function taille(){const r=toile.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);R.setSize(w,h,false);C.aspect=w/h;C.fov=w/h<.8?38:30;C.updateProjectionMatrix();
  const large=w/h>1.05; base.x=large?Math.min(2.1,1.05*w/h):0; base.y=large?-.1:.15; base.s=large?1.08:1.05; porte.scale.setScalar(base.s); bulles.position.x=base.x}
addEventListener('resize',taille); taille();
let t0=0;
function boucle(t){
  if(!vu) return; requestAnimationFrame(boucle);
  const dt=Math.min(.05,(t-t0)/1000||0); t0=t;
  tourne+=(cible-tourne)*.08;
  porte.rotation.y=tourne+(calme?0:t*.00035); porte.position.x=base.x; porte.position.y=base.y+(calme?0:Math.sin(t*.0012)*.08); porte.rotation.z=calme?0:Math.sin(t*.0009)*.05;
  if(!calme) bulles.children.forEach(m=>{m.position.y+=m.userData.v*60*dt*1.2;if(m.position.y>2.8)m.position.y=-2.8});
  R.render(S,C);
}
new IntersectionObserver(([e])=>{vu=e.isIntersecting; if(vu){taille();t0=performance.now();requestAnimationFrame(boucle)}},{rootMargin:'100px'}).observe(zone);
preparer();
})();
