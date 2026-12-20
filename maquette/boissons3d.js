/* Les boissons en 3D (accueil) : un carrousel de canettes posées en arc, celle du milieu en avant
   avec son nom en très grand dessous. On fait défiler la page pour passer d'une canette à l'autre ;
   les flèches et le sélecteur du bas font la même chose.
   Les canettes sont modélisées ici avec three.js (profil d'une canette 33 cl fine : fond bombé,
   bord roulé, opercule et anneau) et éclairées par un petit studio de bandes lumineuses.
   Les étiquettes sont dessinées en code (aucun modèle ni image téléchargés). */
(()=>{
const zone=document.getElementById('boissons3d'); if(!zone||!window.THREE) return;
const T=THREE, TAU=Math.PI*2, calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit=()=>innerWidth<700;

/* Les boissons de La Piazza (liste donnée par le restaurant). Les étiquettes reprennent les couleurs
   et le nom de chaque marque pour la maquette ; sur le vrai site, on mettra les visuels officiels. */
const BOISSONS=[
  {nom:'Coca-Cola',type:'Original',lueur:'#e4202e',fond:['#e8202d','#c3121f'],cl:'33 cl',
   marque:{txt:'Coca-Cola',police:'500 # "WindSong",cursive',taille:200,couleur:'#ffffff',gras:7,sens:'h',y:.44},motif:'vague',sous:{txt:'GOÛT ORIGINAL',couleur:'#ffffff'}},
  {nom:'Fanta',type:'Orange',lueur:'#ff8a1c',fond:['#ff9a1f','#f06a0c'],cl:'33 cl',
   marque:{txt:'Fanta',police:'400 # "Gajraj One",sans-serif',taille:250,couleur:'#0a3d91',contour:'#ffffff',sens:'h',y:.46,penche:-.12},motif:'oranges',sous:{txt:'ORANGE',couleur:'#0a3d91'}},
  {nom:'Orangina',type:'Avec pulpe',lueur:'#ffb21f',fond:['#ffc93c','#f39200'],cl:'33 cl',
   marque:{txt:'Orangina',police:'800 # "Hanken Grotesk",sans-serif',taille:190,couleur:'#13428f',contour:'#ffffff',sens:'h',y:.46},motif:'pulpe',sous:{txt:'SECOUEZ-MOI',couleur:'#13428f'}},
  {nom:'Schweppes',type:'Agrumes',lueur:'#ffd400',fond:['#ffe14d','#f2c200'],cl:'33 cl',
   marque:{txt:'Schweppes',police:'800 # "Hanken Grotesk",sans-serif',taille:150,couleur:'#151515',sens:'v'},motif:'fontaine',sous:{txt:'AGRUMES',couleur:'#151515'}},
  {nom:'Sprite',type:'Citron, citron vert',lueur:'#22c35e',fond:['#2bb24c','#006b35'],cl:'33 cl',
   marque:{txt:'Sprite',police:'800 # "Hanken Grotesk",sans-serif',taille:240,couleur:'#ffffff',contour:'#0b4f2a',sens:'v'},motif:'bulles',sous:{txt:'CITRON · CITRON VERT',couleur:'#ffe14d'}},
  {nom:'7Up',type:'Citron',lueur:'#1fb35a',fond:['#14a24f','#007a3a'],cl:'33 cl',
   marque:{txt:'7UP',police:'400 # "Anton",sans-serif',taille:300,couleur:'#ffffff',sens:'h',y:.46,point:'#e4002b'},motif:'bulles',sous:{txt:'SAVEUR CITRON',couleur:'#ffffff'}},
  {nom:'Lipton Ice Tea',type:'Pêche',lueur:'#ffc21a',fond:['#ffd400','#f7a21b'],cl:'33 cl',
   marque:{txt:'Lipton',police:'800 # "Hanken Grotesk",sans-serif',taille:170,couleur:'#e41b13',contour:'#ffffff',sens:'h',y:.36},motif:'peches',sous:{txt:'ICE TEA',couleur:'#00843d',grand:true}},
  {nom:'Fuze Tea',type:'Pêche, hibiscus',lueur:'#ff8f5e',fond:['#f9b38a','#e2734a'],cl:'33 cl',
   marque:{txt:'FUZE TEA',police:'400 # "Anton",sans-serif',taille:180,couleur:'#2a1a12',sens:'v'},motif:'feuilles',sous:{txt:'PÊCHE · HIBISCUS',couleur:'#2a1a12'}},
  {nom:'Arizona',type:'Thé vert',lueur:'#5fd0b0',fond:['#a6e3cf','#57b99c'],cl:'50 cl',forme:[1.08,1.12],
   marque:{txt:'AriZona',police:'500 # "WindSong",cursive',taille:180,couleur:'#5a3218',gras:6,sens:'h',y:.4},motif:'fleurs',sous:{txt:'THÉ VERT',couleur:'#5a3218'}},
  {nom:'Oasis',type:'Tropical',lueur:'#ff9f1a',fond:['#ffd23a','#ff7a00'],cl:'33 cl',
   marque:{txt:'Oasis',police:'400 # "Gajraj One",sans-serif',taille:230,couleur:'#1f8a3c',contour:'#ffffff',sens:'h',y:.46},motif:'fruits',sous:{txt:'TROPICAL',couleur:'#1f8a3c'}},
  {nom:'Red Bull',type:'Energy drink',lueur:'#3a63d8',fond:['#1b2c6b','#0e1a45'],cl:'25 cl',forme:[.9,.9],
   marque:{txt:'Red Bull',police:'400 # "Anton",sans-serif',taille:150,couleur:'#d81e3a',sens:'h',y:.62,soleil:'#ffcc00'},motif:'damier',sous:{txt:'ENERGY DRINK',couleur:'#ffffff'}}
];
const N=BOISSONS.length, PLACES=N<9?N*2:N;           // assez de canettes pour remplir l'arc
const $=s=>zone.querySelector(s);

/* ---------- texte, sélecteur et flèches ---------- */
const nomEl=$('.b3-nom'), ditEl=$('.b3-dit'), numEl=$('.b3-num'), btn=$('.b3-commande');
// le sélecteur du bas : un trait par boisson, celui de la boisson montrée s'allonge et prend sa couleur
const choix=$('.b3-choix');
choix.innerHTML=BOISSONS.map((p,i)=>`<button type="button" data-i="${i}" style="--c:${p.lueur}" aria-label="${p.nom}"><i></i><span>${p.nom}</span></button>`).join('');
const traits=[...choix.children];
let affiche=-1;
function texte(i,direct){
  if(i===affiche) return; const avant=affiche; affiche=i; const p=BOISSONS[i];
  zone.style.setProperty('--b3-lueur',p.lueur);
  const deux=n=>String(n).padStart(2,'0'); numEl.textContent=`${deux(i+1)} / ${deux(N)}`;
  btn.dataset.ajout='boissons:'+p.nom; btn.setAttribute('aria-label','Commander '+p.nom);
  traits.forEach((t,k)=>t.setAttribute('aria-current',k===i?'true':'false'));
  const html=`<span class="b3-l"><span>${p.nom}</span></span>`;
  ditEl.textContent=`${p.type} · canette ${p.cl}`;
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
const MAT={fond:[.34,.45],blanc:[.4,.06],encre:[.38,.3],alu:[.13,1]};
function etiquette(b){
  const faire=(mode,W)=>{
    const H=Math.round(W*.6875), k=W/2048, F=W/2;     // F : le milieu de la face
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const col=(genre,couleur)=>mode==='c'?couleur:`rgb(0,${Math.round(MAT[genre][0]*255)},${Math.round(MAT[genre][1]*255)})`;
    const genre=couleur=>/^#f[a-f0-9]f[a-f0-9]f/i.test(couleur)||couleur==='#ffffff'?'blanc':'encre';
    let g=7; const h=()=>(g=(g*16807)%2147483647)/2147483647;
    // fond de la marque, en dégradé vertical
    if(mode==='c'){const d=x.createLinearGradient(0,0,0,H);d.addColorStop(0,b.fond[0]);d.addColorStop(1,b.fond[1]);x.fillStyle=d}else x.fillStyle=col('fond');
    x.fillRect(0,0,W,H);
    const rond=(cx,cy,r,couleur,gen)=>{x.fillStyle=col(gen||genre(couleur),couleur);x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()};
    // motif propre à chaque boisson
    const m=b.motif;
    if(m==='vague'){x.fillStyle=col('blanc','#ffffff');x.beginPath();x.moveTo(0,H*.68);for(let X=0;X<=W;X+=8)x.lineTo(X,H*.66+Math.sin(X/W*TAU*2)*40*k);for(let X=W;X>=0;X-=8)x.lineTo(X,H*.71+Math.sin(X/W*TAU*2+.6)*46*k);x.fill()}
    if(m==='oranges'||m==='fruits'){for(let i=0;i<14;i++){const cx=h()*W,cy=H*(.12+h()*.76),r=(40+h()*60)*k;
      if(m==='oranges'){rond(cx,cy,r,'#ffb347','fond');rond(cx,cy,r*.82,'#ffd27a','fond')}else{const t=['#e8322b','#1f8a3c','#ffe14d','#ff5f8a'][i%4];rond(cx,cy,r*.7,t,'fond')}}}
    if(m==='pulpe'){for(let i=0;i<260;i++)rond(h()*W,H*(.1+h()*.8),(3+h()*7)*k,'#fff3c4','fond')}
    if(m==='fontaine'){x.strokeStyle=col('alu','#d9dbde');x.lineWidth=3*k;for(let i=0;i<9;i++){x.beginPath();x.moveTo(F-30*k+i*8*k,H*.92);x.quadraticCurveTo(F-260*k+i*65*k,H*.55,F-420*k+i*105*k,H*.88);x.stroke()}}
    if(m==='bulles'){for(let i=0;i<70;i++){const r=(6+h()*26)*k;x.strokeStyle=col('alu','#e6f5ea');x.lineWidth=3*k;x.beginPath();x.arc(h()*W,H*(.1+h()*.82),r,0,TAU);x.stroke()}}
    if(m==='peches'){for(let i=0;i<8;i++){const cx=h()*W,cy=H*(.55+h()*.33),r=(60+h()*50)*k;rond(cx,cy,r,'#f26b3a','fond');rond(cx-r*.3,cy-r*.3,r*.35,'#ffb07a','fond')}}
    if(m==='feuilles'||m==='fleurs'){for(let i=0;i<16;i++){const cx=h()*W,cy=H*(.1+h()*.8),r=(30+h()*40)*k;x.save();x.translate(cx,cy);x.rotate(h()*TAU);
      if(m==='feuilles'){x.fillStyle=col('fond','#5c8f3a');x.beginPath();x.ellipse(0,0,r*1.4,r*.5,0,0,TAU);x.fill()}
      else{for(let p=0;p<5;p++){x.rotate(TAU/5);x.fillStyle=col('blanc','#f6b7c8');x.beginPath();x.ellipse(r*.55,0,r*.55,r*.32,0,0,TAU);x.fill()}rond(0,0,r*.22,'#d94f7a','encre')}x.restore()}}
    if(m==='damier'){const pas=110*k;for(let i=0;i*pas<W;i++)for(let j=0;j*pas<H;j++)if((i+j)%2){x.fillStyle=col('alu','#c9ccd2');x.fillRect(i*pas,j*pas,pas,pas)}}
    // alu nu en haut (épaule et col) et en bas, avec deux filets
    x.fillStyle=col('alu','#d6d8dc');x.fillRect(0,0,W,H*.058);x.fillRect(0,H*.972,W,H*.03);
    x.fillRect(0,H*.085,W,5*k);x.fillRect(0,H*.935,W,5*k);
    const ecrire=(txt,cx,cy,taille,police,couleur,o={})=>{x.save();x.translate(cx,cy);x.rotate(o.ang||0);if(o.penche)x.transform(1,0,o.penche,1,0,0);
      x.font=police.replace('#',taille*k+'px');if('letterSpacing' in x)x.letterSpacing=(o.espace||0)*k+'px';x.textAlign='center';x.textBaseline='middle';
      if(o.max){const w=x.measureText(txt).width;if(w>o.max*k){const s=o.max*k/w;x.scale(s,s)}}
      if(o.contour){x.lineJoin='round';x.lineWidth=(o.ep||16)*k;x.strokeStyle=col(genre(o.contour),o.contour);x.strokeText(txt,0,0)}
      x.fillStyle=col(genre(couleur),couleur);if(o.gras){x.lineWidth=o.gras*k;x.strokeStyle=x.fillStyle;x.strokeText(txt,0,0)}x.fillText(txt,0,0);x.restore()};
    const M=b.marque;
    if(M.soleil){rond(F,H*.4,190*k,M.soleil,'encre');}
    if(M.point){rond(F+70*k,H*.47,120*k,M.point,'encre')}
    if(M.sens==='v'){
      ecrire(M.txt,F,H*.5,M.taille,M.police,M.couleur,{ang:-Math.PI/2,contour:M.contour,max:H/k*.8,espace:2});
      ecrire(b.sous.txt,F+175*k,H*.5,40,'800 # "Hanken Grotesk",sans-serif',b.sous.couleur,{ang:-Math.PI/2,espace:8,max:H/k*.7});
    }else{
      ecrire(M.txt,F,H*M.y,M.taille,M.police,M.couleur,{contour:M.contour,gras:M.gras,penche:M.penche,max:820});
      if(b.sous.grand) ecrire(b.sous.txt,F,H*.58,130,'400 # "Anton",sans-serif',b.sous.couleur,{espace:6,contour:'#ffffff',ep:12});
      else ecrire(b.sous.txt,F,H*(M.y+.16),44,'800 # "Hanken Grotesk",sans-serif',b.sous.couleur,{espace:8,max:700});
    }
    const ink=b.sous.couleur;
    ecrire(b.cl,F,H*.86,52,'800 # "Hanken Grotesk",sans-serif',ink);
    // le dos : petites mentions et code-barres décoratif
    ecrire(b.nom.toUpperCase()+' · '+b.type.toUpperCase(),W*.06,H*.5,30,'800 # "Hanken Grotesk",sans-serif',ink,{ang:-Math.PI/2,espace:5,max:H/k*.7});
    ecrire('À servir bien frais · Canette recyclable',W*.06+48*k,H*.5,24,'400 # "Hanken Grotesk",sans-serif',ink,{ang:-Math.PI/2,espace:1});
    const bx=W*.93,by=H*.62,bw=110*k,bh=250*k;x.fillStyle=col('blanc','#fdf6ea');x.fillRect(bx-bw/2,by-bh/2,bw,bh);
    let g2=11;x.fillStyle=col('encre','#1a1210');for(let yy=by-bh/2+16*k;yy<by+bh/2-30*k;){const e=(1+(g2=(g2*7+3)%11)%4)*2.2*k;x.fillRect(bx-bw/2+12*k,yy,bw-24*k,e);yy+=e+(1+g2%3)*2.4*k}
    const t=new T.CanvasTexture(c);if(mode==='c')t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t;
  };
  const W=petit()?1024:1536;
  return {c:faire('c',W),m:faire('m',512)};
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
  if(p.forme) g.scale.set(p.forme[0],p.forme[1],p.forme[0]);
  const pivot=new T.Group(); pivot.add(g); cadre.add(pivot);
  pivot.userData={mat,g,phase:Math.random()*TAU,tour:Math.random()*TAU};
  return pivot;
}

/* ---------- placement en arc ---------- */
let cur=0, vise=0, entree=calme?1:0;
const lisse=v=>{v=Math.max(0,Math.min(1,v));return 1-Math.pow(1-v,3)};
const pos={pas:1.5,rec:.6,leve:.06,taille:.78,haut:0};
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
    const vue=Math.max(0,1-Math.max(0,a-5)/.8);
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
choix.addEventListener('click',e=>{const b=e.target.closest('button');if(b) versIndex(+b.dataset.i)});
choix.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const i=Math.max(0,Math.min(N-1,Math.round(vise)+d));versIndex(i);traits[i].focus()});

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
  // la vue ne prend que le haut de la section : le nom est dessous, jamais par-dessus une canette.
  // On recule la caméra juste ce qu'il faut pour que la canette du milieu remplisse la hauteur.
  const tel=innerWidth<700||asp<.8; C.fov=tel?30:24; pos.pas=tel?1.1:1.5; pos.rec=tel?.7:.6; pos.taille=.8;
  const tg=2*Math.tan(C.fov*Math.PI/360), d=Math.max(2.75/tg,(tel?3.3:5)/(asp*tg));
  C.position.set(0,.5*d/10,1.3+d); C.lookAt(0,.05,1.3-d*.2); C.updateProjectionMatrix();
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
  lc.set(BOISSONS[i].lueur); lueur.color.lerp(lc,.06); lueur.intensity+=(2.2-lueur.intensity)*.05;
  souris.x+=(souris.vx-souris.x)*.05; souris.y+=(souris.vy-souris.y)*.05;
  cadre.rotation.y=souris.x*.07; cadre.rotation.x=souris.y*.04;
  place(t,dt); R.render(S,C);
}
function boucle(t){if(!vu||!pret||fige) return; requestAnimationFrame(boucle); image(t)}
function lancer(){if(vu&&pret){taille();t0=performance.now();requestAnimationFrame(boucle)}}
new IntersectionObserver(([e])=>{vu=e.isIntersecting;lancer()},{rootMargin:'150px'}).observe(zone);

async function preparer(){
  texte(0,true);
  try{await Promise.all(['800 60px "Hanken Grotesk"','400 60px "Anton"','400 60px "Gajraj One"','500 60px "WindSong"'].map(f=>document.fonts.load(f)))}catch{}
  nappeGouttes=gouttes();
  const etq=BOISSONS.map(etiquette);
  for(let j=0;j<PLACES;j++) boites.push(canette(BOISSONS[j%N],etq[j%N]));
  R.compile(S,C); pret=true; zone.classList.add('pret'); lancer();
}
preparer();
// pour les captures : figer la boucle et rendre une image précise
window.__b3={figer(){fige=true;entree=1},aller(i){vise=cur=i},image(t){taille();lueur.intensity=2.2;image(t)}};
})();
