/* Les boissons en 3D (accueil) : un carrousel de canettes posées en arc, celle du milieu en avant
   avec son nom en très grand dessous. On fait défiler la page pour passer d'une canette à l'autre ;
   les flèches et la barre de couleur font la même chose.
   Les canettes sont modélisées ici avec three.js (profil d'une canette 33 cl fine : fond bombé,
   bord roulé, opercule et anneau) et éclairées par un petit studio de bandes lumineuses.
   Les étiquettes sont dessinées en code avec le logo La Piazza : aucun modèle ni image téléchargés,
   donc rien à créditer. Les six parfums sont des exemples en attendant la carte des boissons de Stefano. */
(()=>{
const zone=document.getElementById('boissons3d'); if(!zone||!window.THREE) return;
const T=THREE, TAU=Math.PI*2, calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit=()=>innerWidth<700;

const PARFUMS=[
  {nom:'Cola',l1:'Cola',l2:'Italiana',gout:'Cola',dit:'Le classique, bien frais',fond:'#a3121a',encre:'#fdf6ea',lueur:'#e0242c'},
  {nom:'Aranciata',l1:'Aranciata',l2:'Rossa',gout:'Orange',dit:"Soda à l'orange",fond:'#e5561a',encre:'#fdf6ea',lueur:'#ff7a2e'},
  {nom:'Limonata',l1:'Limonata',l2:'Siciliana',gout:'Citron',dit:'Soda au citron',fond:'#e8b31f',encre:'#2b0a08',lueur:'#ffd23d'},
  {nom:'Tè pesca',l1:'Tè alla',l2:'Pesca',gout:'Pêche',dit:'Thé glacé à la pêche',fond:'#d9774a',encre:'#2b0a08',lueur:'#ff9a66'},
  {nom:'Pompelmo',l1:'Pompelmo',l2:'Rosa',gout:'Pamplemousse',dit:'Soda au pamplemousse rose',fond:'#c8365c',encre:'#fdf6ea',lueur:'#ff4f80'},
  {nom:'Acqua frizzante',l1:'Acqua',l2:'Frizzante',gout:'Pétillante',dit:'Eau pétillante',fond:'#1c5d8c',encre:'#fdf6ea',lueur:'#3aa0e8'}
];
const N=PARFUMS.length, PLACES=12;               // 12 canettes sur l'arc, chaque parfum deux fois
const $=s=>zone.querySelector(s);

/* ---------- texte, barre et flèches ---------- */
const nomEl=$('.b3-nom'), ditEl=$('.b3-dit'), numEl=$('.b3-num'), btn=$('.b3-commande');
const barre=$('.b3-barre'), curseur=$('.b3-curseur');
barre.style.setProperty('--degrade',`linear-gradient(90deg,${PARFUMS.map((p,i)=>`${p.lueur} ${Math.round(i/(N-1)*100)}%`).join(',')})`);
let affiche=-1;
function texte(i,direct){
  if(i===affiche) return; const avant=affiche; affiche=i; const p=PARFUMS[i];
  zone.style.setProperty('--b3-lueur',p.lueur);
  numEl.textContent=`0${i+1} / 0${N}`;
  btn.dataset.ajout='boissons:'+p.nom; btn.setAttribute('aria-label','Commander '+p.nom);
  barre.setAttribute('aria-valuenow',i+1); barre.setAttribute('aria-valuetext',p.nom);
  const html=`<span class="b3-l"><span>${p.l1}</span></span><span class="b3-l"><span>${p.l2}</span></span>`;
  ditEl.textContent=p.dit+' · canette 33 cl';
  if(direct||calme||!window.gsap||avant<0){nomEl.innerHTML=html;return}
  const sens=i>avant?1:-1;
  gsap.killTweensOf(nomEl.querySelectorAll('.b3-l > span'));
  gsap.to(nomEl.querySelectorAll('.b3-l > span'),{yPercent:-110*sens,duration:.28,ease:'power2.in',stagger:.04,onComplete(){
    if(affiche!==i) return; nomEl.innerHTML=html;
    gsap.fromTo(nomEl.querySelectorAll('.b3-l > span'),{yPercent:110*sens},{yPercent:0,duration:.75,ease:'expo.out',stagger:.07});
  }});
  gsap.fromTo(ditEl,{opacity:0,y:10},{opacity:1,y:0,duration:.5,delay:.2,ease:'power2.out',overwrite:true});
}

/* ---------- rendu ---------- */
const toile=$('canvas');
const R=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.15;
R.setPixelRatio(Math.min(devicePixelRatio,petit()?2:1.75));
const S=new T.Scene(), C=new T.PerspectiveCamera(24,1,.1,60);
S.fog=new T.Fog(0x0a0706,10,17);

/* Le studio : fond noir et bandes lumineuses, cuits une fois dans une carte d'environnement.
   Ce sont ces bandes qui dessinent les longs reflets verticaux sur le métal. */
{
  const pm=new T.PMREMGenerator(R), st=new T.Scene();
  st.background=new T.Color(0x020202);
  const bande=(w,h,x,y,z,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,y*.3,0);st.add(m)};
  bande(14,5,0,9,1,2.2);                 // grande boîte à lumière au-dessus
  bande(1.3,14,-6.5,1,3.5,5,0xf2f6ff);   // bande froide à gauche
  bande(.9,14,6.5,1,2.5,3.6,0xfff0dc);   // bande chaude à droite
  bande(.5,12,-3.2,0,7,2.2);             // fine bande de face, côté gauche
  bande(.7,12,5,0,-7,2.8);               // contre-jour à droite
  bande(.7,12,-5,0,-7,2.2);              // contre-jour à gauche
  bande(16,3,0,-8,0,.25,0xffd9b8);       // sol légèrement chaud
  S.environment=pm.fromScene(st,0).texture; pm.dispose();
}
const cle=new T.DirectionalLight(0xffffff,1.1); cle.position.set(-3,6,8); S.add(cle);
const lueur=new T.PointLight(0xff7a2e,0,12,1.6); lueur.position.set(0,-2.6,2.5); S.add(lueur);

/* ---------- la canette ---------- */
const V=(r,y)=>new T.Vector2(r,y);
const Y0=-1.15, Y1=1.15;                         // zone imprimée : de la base du corps au col
const corpsGeo=(()=>{const g=new T.LatheGeometry([V(.5,Y0),V(.5,.96),V(.498,1.0),V(.49,1.045),V(.474,1.09),V(.458,1.125),V(.447,1.15)],160);
  g.rotateY(Math.PI);                            // la jointure de l'étiquette passe derrière
  const pos=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setY(i,(pos.getY(i)-Y0)/(Y1-Y0)); return g})();
const fondGeo=new T.LatheGeometry([V(0,-1.07),V(.16,-1.09),V(.28,-1.14),V(.35,-1.2),V(.372,-1.245),V(.386,-1.262),V(.4,-1.26),V(.425,-1.24),V(.46,-1.205),V(.488,-1.175),V(.5,Y0)],96);
const hautGeo=new T.LatheGeometry([V(.447,1.15),V(.447,1.175),V(.452,1.196),V(.453,1.213),V(.445,1.227),V(.431,1.23),V(.42,1.221),V(.416,1.203),V(.413,1.178),V(.405,1.161),V(.39,1.158),V(.335,1.16),V(.326,1.167),V(.302,1.169),V(.292,1.162),V(.2,1.163),V(0,1.165)],128);
const alu=new T.MeshPhysicalMaterial({color:0xd4d6da,metalness:1,roughness:.24,clearcoat:.4,clearcoatRoughness:.2});
const aluMat=new T.MeshPhysicalMaterial({color:0xc4c7cc,metalness:1,roughness:.34});
// l'anneau d'ouverture : une plaque arrondie percée de deux trous
const anneauGeo=(()=>{
  const s=new T.Shape(), r=.075, L=.2;
  s.moveTo(-r,0); s.absarc(0,0,r,Math.PI,0,true); s.lineTo(r,L); s.absarc(0,L,r,0,Math.PI,true); s.lineTo(-r,0);
  const t1=new T.Path(); t1.absellipse(0,L+.005,.045,.034,0,TAU,false); s.holes.push(t1);
  const t2=new T.Path(); t2.absarc(0,.0,.018,0,TAU,false); s.holes.push(t2);
  const g=new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:3,curveSegments:24});
  g.rotateX(-Math.PI/2); g.translate(0,1.178,0); return g})();
const rivetGeo=new T.CylinderGeometry(.026,.03,.016,24); rivetGeo.translate(0,1.176,0);
// le trait de découpe de l'ouverture, en goutte vers l'avant
const decoupeGeo=(()=>{const pts=[];for(let k=0;k<64;k++){const a=k/64*TAU, rr=.09+.035*Math.cos(a);pts.push(new T.Vector3(Math.sin(a)*rr*1.15,1.171,.2+Math.cos(a)*rr*.8))}
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.0045,6,true)})();

/* gouttes de condensation (carte de relief partagée par toutes les canettes) */
function gouttes(){
  const w=1024,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const img=x.createImageData(w,h),d=img.data;for(let i=0;i<d.length;i+=4){d[i]=128;d[i+1]=128;d[i+2]=255;d[i+3]=255}
  let graine=7; const hasard=()=>(graine=(graine*16807)%2147483647)/2147483647;
  for(let n=0;n<900;n++){
    const r=1.5+Math.pow(hasard(),2.2)*7, cx=hasard()*w, cy=hasard()*h, ry=r*(1.05+hasard()*.35);
    for(let yy=Math.floor(cy-ry);yy<=cy+ry;yy++)for(let xx=Math.floor(cx-r);xx<=cx+r;xx++){
      const dx=(xx-cx)/r, dy=(yy-cy)/ry, q=dx*dx+dy*dy; if(q>=1) continue;
      const px=((xx%w)+w)%w, py=((yy%h)+h)%h, k=(py*w+px)*4, nz=Math.sqrt(1-q);
      d[k]=128+dx*110; d[k+1]=128-dy*110; d[k+2]=128+nz*127;
    }
  }
  x.putImageData(img,0,0); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(3,2); return t;
}

/* Étiquette : dessinée deux fois avec les mêmes formes, une fois en couleurs, une fois en
   « matières » (vert = rugosité, bleu = métal) pour que l'encre, le blanc et l'alu nu ne brillent pas pareil. */
const MAT={fond:[.36,.5],blanc:[.42,.06],encre:[.38,.3],alu:[.13,1]};
let logo=null;
function etiquette(p){
  const W=petit()?1024:2048, H=Math.round(W*.6875), k=W/2048;
  const faire=mode=>{
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const col=(genre,couleur)=>mode==='c'?couleur:`rgb(0,${Math.round(MAT[genre][0]*255)},${Math.round(MAT[genre][1]*255)})`;
    // fond du parfum, un peu plus sombre en bas
    x.fillStyle=col('fond',p.fond);x.fillRect(0,0,W,H);
    if(mode==='c'){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(0,0,W,H);
      // la nappe à carreaux de la maison, en ton sur ton
      const pas=46*k;x.fillStyle='rgba(0,0,0,.045)';for(let i=0;i*pas<W;i++)x.fillRect(i*pas*2,0,pas,H);for(let j=0;j*pas<H;j++)x.fillRect(0,j*pas*2,W,pas);}
    // alu nu en haut (épaule et col) et en bas, avec deux filets
    x.fillStyle=col('alu','#d6d8dc');x.fillRect(0,0,W,H*.058);x.fillRect(0,H*.972,W,H*.03);
    x.fillRect(0,H*.085,W,5*k);x.fillRect(0,H*.935,W,5*k);
    const encre=p.encre==='#2b0a08'?'encre':'blanc';
    const ecrire=(txt,cx,cy,taille,police,genre,couleur,ang=-Math.PI/2,espace=0)=>{x.save();x.translate(cx,cy);x.rotate(ang);x.font=police.replace('#',taille*k+'px');
      if('letterSpacing' in x) x.letterSpacing=espace*k+'px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=col(genre,couleur);x.fillText(txt,0,0);x.restore()};
    // grand logo vertical sur la face
    if(logo){const L=H*.76,l=L*logo.height/logo.width;x.save();x.translate(W/2,H*.5);x.rotate(-Math.PI/2);
      const m=document.createElement('canvas');m.width=Math.ceil(L);m.height=Math.ceil(l);const mx=m.getContext('2d');mx.drawImage(logo,0,0,L,l);mx.globalCompositeOperation='source-in';mx.fillStyle=col(encre,p.encre);mx.fillRect(0,0,L,l);
      x.drawImage(m,-L/2,-l/2);x.restore()}
    // à droite du logo : le goût, en colonne
    ecrire(p.gout.toUpperCase(),W/2+455*k,H*.5,96,'800 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,6);
    ecrire(p.l1+' '+p.l2,W/2+548*k,H*.5,40,'italic 400 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,2);
    // à gauche : contenance
    ecrire('33 cl',W/2-450*k,H*.78,58,'800 # "Hanken Grotesk",sans-serif',encre,p.encre);
    ecrire('SERVIR BIEN FRAIS',W/2-450*k,H*.36,30,'700 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,5);
    // le dos : adresse, code-barres décoratif
    const dos=W*.06;
    ecrire('PIZZERIA LA PIAZZA',dos,H*.5,34,'800 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,6);
    ecrire('Rue Général Saussier · Troyes',dos+52*k,H*.5,28,'400 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,1);
    ecrire('Canette recyclable',dos+96*k,H*.5,24,'400 # "Hanken Grotesk",sans-serif',encre,p.encre,-Math.PI/2,1);
    const bx=W*.93,by=H*.62,bw=110*k,bh=250*k;x.fillStyle=col('blanc','#fdf6ea');x.fillRect(bx-bw/2,by-bh/2,bw,bh);
    let g2=11;x.fillStyle=col('encre','#1a1210');for(let yy=by-bh/2+16*k;yy<by+bh/2-30*k;){const e=(1+(g2=(g2*7+3)%11)%4)*2.2*k;x.fillRect(bx-bw/2+12*k,yy,bw-24*k,e);yy+=e+(1+g2%3)*2.4*k}
    const t=new T.CanvasTexture(c);if(mode==='c')t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t;
  };
  return {c:faire('c'),m:faire('m')};
}

const cadre=new T.Group(); S.add(cadre);
const boites=[];
let nappeGouttes=null;
function canette(p,etq){
  const g=new T.Group();
  const mat=new T.MeshPhysicalMaterial({map:etq.c,metalnessMap:etq.m,roughnessMap:etq.m,metalness:1,roughness:1,
    clearcoat:1,clearcoatRoughness:.1,clearcoatNormalMap:nappeGouttes,clearcoatNormalScale:new T.Vector2(.22,.22)});
  g.add(new T.Mesh(corpsGeo,mat),new T.Mesh(fondGeo,aluMat),new T.Mesh(hautGeo,alu));
  const a=new T.Mesh(anneauGeo,alu);a.rotation.y=.35;g.add(a,new T.Mesh(rivetGeo,alu),new T.Mesh(decoupeGeo,aluMat));
  const pivot=new T.Group(); pivot.add(g); cadre.add(pivot);
  pivot.userData={mat,g,phase:Math.random()*TAU,tour:Math.random()*TAU};
  return pivot;
}

/* ---------- placement en arc ---------- */
let cur=0, vise=0, entree=calme?1:0;
const lisse=v=>{v=Math.max(0,Math.min(1,v));return 1-Math.pow(1-v,3)};
const pos={pas:1.5,rec:.6,leve:.06,taille:.78,haut:.52};
function place(t,dt=0){
  boites.forEach((b,j)=>{
    let rel=j-cur; rel=((rel%PLACES)+PLACES*1.5)%PLACES-PLACES/2;   // de -6 à +6
    const a=Math.abs(rel), s=Math.sign(rel), u=b.userData;
    const x=s*(a*pos.pas-Math.max(0,a-1)*a*.06*pos.pas);
    const z=1.3-Math.pow(a,1.15)*pos.rec;
    const y=pos.haut+Math.min(a,1)*pos.leve+Math.sin(j*1.7)*.18*Math.min(a,1)+(calme?0:Math.sin(t*.0011+u.phase)*.05);
    const e=lisse(entree*1.8-a*.16);                              // arrivée : les canettes montent l'une après l'autre
    b.position.set(x,y-(1-e)*5,z);
    const avant=Math.max(0,1-a);                                  // 1 pour la canette du milieu
    b.rotation.z=.2*avant+(1-avant)*(Math.sin(j*2.3)*.28-.06*s)+(1-e)*1.4*(s||1);
    b.rotation.x=.18*avant-(1-avant)*.32;
    // les canettes de côté tournent doucement sur elles-mêmes ; celle du milieu revient face au public
    if(!calme) u.tour+=dt*.35*(1-avant);
    const face=Math.round(u.tour/TAU)*TAU+(calme?0:Math.sin(t*.0006+u.phase)*.3);
    u.g.rotation.y=u.tour+(face-u.tour)*lisse(avant*1.15)-rel*.5;
    b.scale.setScalar(pos.taille*(.92+.2*avant));
    const vue=Math.max(0,1-Math.max(0,a-4.2)/.8);
    b.visible=vue>0;
    const sombre=Math.min(1,a/1.1); u.mat.envMapIntensity=1.25-.95*sombre; u.mat.color.setScalar(1-.78*sombre);
  });
}

/* ---------- défilement ---------- */
let st=null;
const versIndex=i=>{
  i=Math.max(0,Math.min(N-1,i));
  if(st){scrollTo({top:st.start+(st.end-st.start)*i/(N-1),behavior:calme?'auto':'smooth'})} else {vise=i}
};
if(window.gsap&&window.ScrollTrigger&&!calme){
  gsap.registerPlugin(ScrollTrigger);
  st=ScrollTrigger.create({trigger:zone,start:'top top',end:()=>'+='+innerHeight*.75*(N-1),pin:true,invalidateOnRefresh:true,
    snap:{snapTo:1/(N-1),duration:{min:.25,max:.7},delay:.12,ease:'power2.inOut'},
    onUpdate(s){vise=s.progress*(N-1)}});
}
$('.b3-avant').addEventListener('click',()=>versIndex(Math.round(vise)-1));
$('.b3-apres').addEventListener('click',()=>versIndex(Math.round(vise)+1));
barre.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();versIndex(Math.round(vise)+d)}
  if(e.key==='Home'){e.preventDefault();versIndex(0)} if(e.key==='End'){e.preventDefault();versIndex(N-1)}});
{let glisse=false;
 const lire=e=>{const r=barre.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*(N-1)};
 barre.addEventListener('pointerdown',e=>{glisse=true;barre.setPointerCapture(e.pointerId);versIndex(Math.round(lire(e)))});
 barre.addEventListener('pointermove',e=>{if(glisse) versIndex(Math.round(lire(e)))});
 barre.addEventListener('pointerup',()=>{glisse=false});}

/* la souris penche un peu la scène ; sur téléphone, on peut aussi glisser le doigt de côté */
const souris={x:0,y:0,vx:0,vy:0};
if(!calme) zone.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=zone.getBoundingClientRect();souris.vx=(e.clientX-r.left)/r.width*2-1;souris.vy=(e.clientY-r.top)/r.height*2-1});
{let x0=null,y0=0;
 zone.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
 zone.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5) versIndex(Math.round(vise)+(dx<0?1:-1))},{passive:true});}
if(!calme&&window.gsap){
  const go=()=>gsap.to({v:0},{v:1,duration:1.9,ease:'none',onUpdate(){entree=this.targets()[0].v}});
  if(window.ScrollTrigger) ScrollTrigger.create({trigger:zone,start:'top 65%',once:true,onEnter:go}); else go();
} else entree=1;

/* ---------- taille ---------- */
function taille(){
  const r=toile.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),asp=w/h;
  R.setSize(w,h,false); C.aspect=asp;
  if(asp<.8){C.fov=30;pos.pas=1.05;pos.rec=.7;pos.taille=.6;pos.haut=.62;C.position.set(0,.55,9.4)}       // téléphone : la canette du milieu et ses voisines
  else{C.fov=24;pos.pas=1.5;pos.rec=.6;pos.taille=.78;pos.haut=.52;C.position.set(0,.65,11.6)}
  C.lookAt(0,asp<.8?.05:.15,0); C.updateProjectionMatrix();
}
addEventListener('resize',taille);

/* ---------- boucle, seulement quand la section est à l'écran ---------- */
let vu=false, pret=false, t0=0, fige=false;
const lc=new T.Color();
function image(t){
  const dt=Math.min(.05,(t-t0)/1000||.016); t0=t;
  cur+=(vise-cur)*(1-Math.exp(-dt*(calme?30:6)));
  const i=Math.round(Math.max(0,Math.min(N-1,cur)));
  texte(i);
  curseur.style.left=(cur/(N-1)*100)+'%';
  lc.set(PARFUMS[i].lueur); lueur.color.lerp(lc,.06); lueur.intensity+=(2.2-lueur.intensity)*.05;
  souris.x+=(souris.vx-souris.x)*.05; souris.y+=(souris.vy-souris.y)*.05;
  cadre.rotation.y=souris.x*.07; cadre.rotation.x=souris.y*.04;
  place(t,dt); R.render(S,C);
}
function boucle(t){if(!vu||!pret||fige) return; requestAnimationFrame(boucle); image(t)}
function lancer(){if(vu&&pret){taille();t0=performance.now();requestAnimationFrame(boucle)}}
new IntersectionObserver(([e])=>{vu=e.isIntersecting;lancer()},{rootMargin:'150px'}).observe(zone);

async function preparer(){
  texte(0,true);
  const img=new Image(); img.src='../logo/logo-la-piazza-blanc.svg';
  try{await Promise.all([img.decode(),document.fonts.load('800 60px "Hanken Grotesk"'),document.fonts.load('italic 400 40px "Hanken Grotesk"')]);logo=img}catch{}
  nappeGouttes=gouttes();
  const etq=PARFUMS.map(etiquette);
  for(let j=0;j<PLACES;j++) boites.push(canette(PARFUMS[j%N],etq[j%N]));
  R.compile(S,C); pret=true; zone.classList.add('pret'); lancer();
}
preparer();
// pour les captures : figer la boucle et rendre une image précise
window.__b3={figer(){fige=true;entree=1},aller(i){vise=cur=i},image(t){taille();lueur.intensity=2.2;image(t)}};
})();
