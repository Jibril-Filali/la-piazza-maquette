/* Pizzas 3D : la photo vue de dessus posée sur un vrai volume, avec ce qu'une photo seule ne donne pas.
   Relief fin et brillance (huile, fromage fondu) tirés de la photo, bord de pâte gonflé et doré,
   dessous cuit au four, tranches avec mie alvéolée, sauce et fromage, et fils de fromage qui
   s'étirent puis cassent quand on sépare les parts.
   Chaque photo est un petit fichier ../photos/3d/nom.js, chargé seulement quand on en a besoin.
   Ces photos d'illustration tiennent la place des vraies : dès qu'une pizza a sa photo dans photos.js,
   c'est elle qui est montrée (telle quelle, ou posée sur le volume si elle est prise du dessus). */
window.PIZZAS3D=window.PIZZAS3D||{};
window.Pizza3D=(()=>{
const T=window.THREE, PARTS=8, TAU=Math.PI*2, cache={};
const leger=matchMedia('(max-width:700px)').matches;
const A=leger?30:46, R=leger?52:80, RB=12;           // finesse d'une part : angle, anneaux du dessus, anneaux du bord
const lisse=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mel=(a,b,t)=>a+(b-a)*t;
const al=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)};
/* bruit doux, périodique en x pour les textures qui font le tour */
const h2=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)};
const vn=(x,y,P)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),a=P?((i%P)+P)%P:i,b=P?(((i+1)%P)+P)%P:i+1;
  return(h2(a,j)*(1-u)+h2(b,j)*u)*(1-w)+(h2(a,j+1)*(1-u)+h2(b,j+1)*u)*w};
const fbm=(x,y,P,o=4)=>{let s=0,a=.5,f=1,t=0;for(let k=0;k<o;k++){s+=a*vn(x*f,y*f,P&&P*f);t+=a;f*=2;a*=.5}return s/t};
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const texture=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};

/* ---------- textures communes à toutes les pizzas ---------- */
let communs=null;
function textures(){
  if(communs) return communs;
  // dessous cuit sur la pierre : doré, taches brûlées, farine
  const n=leger?512:1024,[c,x]=toile(n,n),im=x.createImageData(n,n),d=im.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4,f=fbm(i/n*9,j/n*9),g=fbm(i/n*40+7,j/n*40),r=Math.hypot(i/n-.5,j/n-.5)*2,cuit=.8+.35*f+.12*g-.1*lisse((r-.75)/.25);
    d[k]=Math.min(255,196*cuit);d[k+1]=Math.min(255,132*cuit*.98);d[k+2]=Math.min(255,70*cuit*.95);d[k+3]=255}
  x.putImageData(im,0,0);
  for(let s=0;s<260;s++){const px=al(s)*n,py=al(s+300)*n,rr=(2+10*al(s+600)**2)*n/1024,g=x.createRadialGradient(px,py,0,px,py,rr*2.2);
    g.addColorStop(0,`rgba(38,18,6,${.55+.4*al(s+9)})`);g.addColorStop(.45,'rgba(70,34,12,.35)');g.addColorStop(1,'rgba(90,45,15,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,rr*2.2,0,TAU);x.fill()}
  x.fillStyle='rgba(250,240,220,.22)';for(let s=0;s<3200;s++){const px=al(s+5e3)*n,py=al(s+9e3)*n;x.fillRect(px,py,1+al(s)*1.6,1+al(s+1)*1.6)}
  const dessous=texture(c);
  communs={dessous,mat:{
    dessous:new T.MeshStandardMaterial({map:dessous,roughness:.92,side:T.DoubleSide}),
    fil:new T.MeshPhysicalMaterial({color:0xd8ab4c,roughness:.42,clearcoat:.25,clearcoatRoughness:.45,envMapIntensity:.7,sheen:.3,sheenColor:new T.Color(0xfff2cc),sheenRoughness:.6}),
    frite:[0xe0a02c,0xcf8a1e,0xeab04a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.5}))},
    mie:{}};
  return communs;
}
/* tranche : mie alvéolée en bas, sauce, fromage fondu ; près du bord, la mie remplit toute la hauteur.
   u = de la pointe (0) au bord (1), v = du dessous (0) au dessus (1) */
function mie(base){
  const C=textures(); if(C.mie[base]) return C.mie[base];
  const W=512,H=256,[c,x]=toile(W,H);
  x.fillStyle='#e6c992';x.fillRect(0,0,W,H);
  // alvéoles : petites dans la mie fine, grosses dans le bord gonflé
  for(let s=0;s<900;s++){const u=al(s+11),v=al(s+77),cr=lisse((u-.78)/.14),rx=(1.5+3*al(s+3)+9*cr*al(s+5))*(W/512),ry=rx*(2.6+1.6*al(s+8)),px=u*W,py=(1-v)*H;
    const g=x.createRadialGradient(px,py-ry*.3,0,px,py,rx);g.addColorStop(0,'rgba(120,78,38,.7)');g.addColorStop(.6,'rgba(165,115,62,.4)');g.addColorStop(1,'rgba(215,175,115,0)');
    x.fillStyle=g;x.beginPath();x.ellipse(px,py,rx,ry,0,0,TAU);x.fill()}
  const im=x.getImageData(0,0,W,H),d=im.data,sauce=base==='creme'?[238,226,196]:[178,34,14],from=[240,196,96];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const k=(j*W+i)*4,u=i/W,v=1-j/H,cr=lisse((u-.8)/.11),n=fbm(u*14,v*1.2)-.5,m=fbm(u*60,v*5);
    let r=d[k]*(.94+.1*m),g=d[k+1]*(.94+.1*m),b=d[k+2]*(.94+.1*m);
    const ds=.42+n*.07, df=.62+n*.08;                       // limites sauce / fromage, irrégulières
    const tS=(1-cr)*lisse((v-ds)/.015), tF=(1-cr)*lisse((v-df)/.02);
    r=mel(r,sauce[0]*(.9+.15*m),tS);g=mel(g,sauce[1]*(.9+.2*m),tS);b=mel(b,sauce[2]*(.9+.2*m),tS);
    r=mel(r,from[0]*(.95+.08*m),tF);g=mel(g,from[1]*(.93+.1*m),tF);b=mel(b,from[2]*(.85+.2*m),tF);
    const peau=Math.max(lisse((.07-v)/.05),cr*lisse((v-.86)/.08),lisse((u-.975)/.02));   // croûte dorée dessous, dessus du bord, bout
    r=mel(r,178*(.85+.25*m),peau);g=mel(g,112*(.85+.25*m),peau);b=mel(b,50*(.85+.25*m),peau);
    d[k]=r;d[k+1]=g;d[k+2]=b}
  x.putImageData(im,0,0);
  const t=texture(c);
  return C.mie[base]=new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide});
}

/* ---------- les vraies photos du restaurant (photos.js) ---------- */
const PH=window.PHOTOS||{};
const vraie=plat=>{const v=(PH.pizzas||{})[plat];return v?(typeof v==='string'?{src:v}:v):null};
const ouvrirPhoto=async ph=>{const im=new Image();im.src=(PH.dossier||'../photos/')+'pizzas/'+ph.src;await im.decode();return im};
/* Photo prise du dessus : on cherche le bord de la pizza en venant de l'extérieur. Ce qui l'entoure (table,
   planche) ressemble au bout de chaque rayon, la pâte non. Sur une assiette ou un fond chargé, centre et rayon
   se donnent à la main dans photos.js. */
async function depuisPhoto(ph){
  const im=await ouvrirPhoto(ph), w=im.naturalWidth, h=im.naturalHeight, N=240, marge=1.12;
  const cx=(ph.centre?ph.centre[0]:.5)*w, cy=(ph.centre?ph.centre[1]:.5)*h;
  let R=ph.rayon?ph.rayon*w:0, contour=new Array(N).fill(1);
  if(!R){
    const n=320, lim=Math.min(cx,cy,w-cx,h-cy), [c,x]=toile(n,n); x.filter='blur(1.5px)'; x.drawImage(im,cx-lim,cy-lim,2*lim,2*lim,0,0,n,n);
    const q=x.getImageData(0,0,n,n).data, px=(t,r)=>{const k=((n/2+Math.sin(t)*r*n/2|0)*n+(n/2+Math.cos(t)*r*n/2|0))*4;return[q[k],q[k+1],q[k+2]]};
    const rs=[];
    for(let i=0;i<N;i++){const t=i/N*TAU,f=[0,0,0];for(let r=.97;r>.9;r-=.01){const p=px(t,r);for(let z=0;z<3;z++)f[z]+=p[z]/7}
      let r=.9,suite=0;for(;r>.3;r-=.004){const p=px(t,r);suite=Math.hypot(p[0]-f[0],p[1]-f[1],p[2]-f[2])>46?suite+1:0;if(suite>=4)break}
      rs.push(r+.016)}
    const tri=[...rs].sort((a,b)=>a-b), med=tri[N>>1];
    R=med*lim;
    // le contour suit les petites irrégularités du bord, sans les rayons aberrants ; puis on le lisse
    const brut=rs.map(r=>Math.min(1.1,Math.max(.9,r/med)));
    contour=brut.map((_,i)=>{let s=0;for(let o=-3;o<=3;o++)s+=brut[(i+o+N)%N];return +(s/7).toFixed(4)});
  }
  const M=1024,[c,x]=toile(M,M),k=M/(2*marge*R);
  x.fillStyle='#1c1512';x.fillRect(0,0,M,M);x.drawImage(im,M/2-cx*k,M/2-cy*k,w*k,h*k);
  return {...ph,marge,contour,image:c};
}
/* Photo montrée telle quelle : une carte aux coins arrondis, avec son ombre, à la place de la pizza. */
async function photo(ph){
  const im=await ouvrirPhoto(ph), r=im.naturalWidth/im.naturalHeight, L=leger?900:1400, w=Math.round(r>=1?L:L*r), h=Math.round(r>=1?L/r:L), b=Math.round(L*.07);
  const[c,x]=toile(w+2*b,h+2*b), coin=Math.min(w,h)*.07, forme=()=>{x.beginPath();x.roundRect?x.roundRect(b,b,w,h,coin):x.rect(b,b,w,h)};
  x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=b*.7;x.shadowOffsetY=b*.28;x.fillStyle='#000';forme();x.fill();x.restore();
  forme();x.clip();x.drawImage(im,b,b,w,h);
  const e=2.05/Math.max(w,h), m=new T.Mesh(new T.PlaneGeometry(c.width*e,c.height*e),new T.MeshBasicMaterial({map:texture(c),transparent:true,toneMapped:false,depthWrite:false}));
  m.rotation.x=-Math.PI/2;                        // couchée comme une pizza : la page la redresse face à l'objectif
  const g=new T.Group();g.add(m);g.userData.photo=true;g.userData.taille=1;return g;
}

/* ---------- ce qu'on tire de chaque photo ---------- */
async function charger(nom,ph){
  if(cache[nom]) return cache[nom];
  return cache[nom]=(async()=>{
    let d,im;
    if(ph){d=await depuisPhoto(ph);im=d.image}
    else{if(!PIZZAS3D[nom]) await script((window.PHOTOS3D||'../photos/3d/')+nom+'.js');
      d=PIZZAS3D[nom]; im=new Image(); im.src=d.image; await im.decode()}
    const N=d.contour.length, bord=t=>{const q=((t/TAU)%1+1)%1*N,k=q|0,f=q-k;return d.contour[k]*(1-f)+d.contour[(k+1)%N]*f};
    // reliefs : fin pour la surface, large pour les bosses de garniture
    const n=256,ech=(flou)=>{const[c,x]=toile(n,n);x.filter=`blur(${flou}px)`;x.drawImage(im,0,0,n,n);return x.getImageData(0,0,n,n).data};
    const pf=ech(1.4),pl=ech(5);
    const lit=p=>(u,v)=>{const X=Math.min(n-2,Math.max(0,u*n)),Y=Math.min(n-2,Math.max(0,v*n)),a=X|0,b=Y|0,g=(i,j)=>{const k=(j*n+i)*4;return(p[k]*.35+p[k+1]*.5+p[k+2]*.15)/255};
      const f=X-a,h=Y-b;return(g(a,b)*(1-f)+g(a+1,b)*f)*(1-h)+(g(a,b+1)*(1-f)+g(a+1,b+1)*f)*h};
    const lum=lit(pf),large=lit(pl);
    const M=leger?512:1024,[c,x]=toile(M,M);x.drawImage(im,0,0,M,M);const P=x.getImageData(0,0,M,M).data;
    // carte de normales : la photo devient un relief fin (bulles du fromage, grains, feuilles)
    const hm=new Float32Array(M*M);{const[c2,x2]=toile(M,M);x2.filter='blur(.8px)';x2.drawImage(im,0,0,M,M);const q=x2.getImageData(0,0,M,M).data;for(let i=0;i<M*M;i++)hm[i]=(q[i*4]*.35+q[i*4+1]*.5+q[i*4+2]*.15)/255}
    const[cn,xn]=toile(M,M),ni=xn.createImageData(M,M),nd=ni.data,F=(leger?1.2:2.2);
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const L=Math.max(0,i-1),Rr=Math.min(M-1,i+1),U=Math.max(0,j-1),D=Math.min(M-1,j+1);
      let nx=-(hm[j*M+Rr]-hm[j*M+L])*F,ny=(hm[D*M+i]-hm[U*M+i])*F,l=Math.hypot(nx,ny,1);const k=(j*M+i)*4;
      nd[k]=(nx/l*.5+.5)*255;nd[k+1]=(ny/l*.5+.5)*255;nd[k+2]=(1/l*.5+.5)*255;nd[k+3]=255}
    xn.putImageData(ni,0,0);
    // brillance : fromage et sauce luisent, la pâte et le brûlé restent mats (rouge = vernis, vert = rugosité)
    const G=256,[cb,xb]=toile(G,G);xb.drawImage(im,0,0,G,G);const bi=xb.getImageData(0,0,G,G),bd=bi.data;let sr=0,sg=0,sb=0,sn=0;
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){const k=(j*G+i)*4,r=bd[k]/255,g=bd[k+1]/255,b=bd[k+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;
      let h=0;if(mx>mn){h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h*=60;if(h<0)h+=360}
      let ro=.5,vv=.4;
      if(mx<.2){ro=.88;vv=0}
      else if(mx>.7&&s<.42){ro=.33;vv=.95}
      else if((h<22||h>335)&&s>.45){ro=.3;vv=.85}
      else if(h>=22&&h<52&&s>.25&&mx<.78){ro=.74;vv=.08}
      else if(h>=60&&h<170){ro=.5;vv=.35}
      bd[k]=vv*255;bd[k+1]=ro*255;bd[k+2]=0;bd[k+3]=255;
      const du=i/G-.5,dv=j/G-.5;if(Math.hypot(du,dv)<.25){sr+=r;sg+=g;sb+=b;sn++}}
    xb.putImageData(bi,0,0);const[cb2,xb2]=toile(G,G);xb2.filter='blur(1px)';xb2.drawImage(cb,0,0);
    const base=(sr/sn>sg/sn*1.35&&sr/sn>sb/sn*1.5)?'tomate':'creme';
    // bord de pâte : couleur relevée tout autour sur la photo, puis dorée, tachée de brûlé, farinée en bas
    const CW=leger?512:1024,CH=64,[cc,xc]=toile(CW,CH),ci=xc.createImageData(CW,CH),cd=ci.data,pix=(u,v)=>{const X=Math.min(M-1,Math.max(0,u*M|0)),Y=Math.min(M-1,Math.max(0,v*M|0)),k=(Y*M+X)*4;return[P[k],P[k+1],P[k+2]]};
    const anneau=[],bordure=[];
    for(let i=0;i<CW;i++){const t=i/CW*TAU,b=bord(t);let m=[0,0,0];
      for(const q of[.9,.93,.96]){const p=pix(.5+b*q*Math.cos(t)/(2*d.marge),.5+b*q*Math.sin(t)/(2*d.marge));m=m.map((v,z)=>v+p[z]/3)}
      anneau.push(m);bordure.push(pix(.5+b*.985*Math.cos(t)/(2*d.marge),.5+b*.985*Math.sin(t)/(2*d.marge)))}
    // teinte de la croûte : seulement les pixels du bord qui ressemblent à de la pâte cuite
    let tc=[0,0,0],tn=0;for(const p of anneau.concat(bordure)){const[r,g,b]=p,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sa=mx?(mx-mn)/mx:0;if(r>=g&&g>=b&&sa>.22&&sa<.8&&mx>70&&mx<235&&(g-b)>(r-g)*.6){tc=tc.map((v,z)=>v+p[z]);tn++}}
    tc=tn>20?tc.map(v=>v/tn):[205,145,82];tc=[mel(tc[0],205,.35),mel(tc[1],145,.35),mel(tc[2],82,.35)];
    const lis=bordure.map((_,i)=>{let m=[0,0,0];for(let o=-10;o<=10;o++){const a=bordure[(i+o+CW)%CW];m=m.map((v,z)=>v+a[z]/21)}return m});
    for(let i=0;i<CW;i++){const m=tc;bordure[i]=lis[i];
      for(let j=0;j<CH;j++){const v=j/(CH-1),k=(j*CW+i)*4,f=fbm(i/CW*24,v*2,24),g=fbm(i/CW*96,v*5,96),dore=.86+.18*f+.05*g;
        const haut=(1-lisse(v/.14))*.85,fond=lisse((v-.72)/.28),grille=lisse((v-.08)/.2)*(1-lisse((v-.55)/.25)),pal=[mel(222,176,lisse(grille*1.2)),mel(158,100,grille),mel(84,42,grille)],cuit=[0,1,2].map(z=>mel(mel(pal[z],m[z],.3)*dore,[214,160,96][z]*dore,fond));
        for(let z=0;z<3;z++)cd[k+z]=Math.min(255,mel(cuit[z]*(1-.12*Math.sin(Math.PI*v)),bordure[i][z],haut));cd[k+3]=255}}
    xc.putImageData(ci,0,0);
    for(let s=0;s<(leger?50:95);s++){const px=al(s+40)*CW,py=(.12+.5*al(s+80))*CH,rr=(.8+3.2*al(s+120)**3)*CW/1024;
      for(const o of[0,-CW,CW]){const g=xc.createRadialGradient(px+o,py,0,px+o,py,rr*2);g.addColorStop(0,`rgba(35,16,6,${.5+.4*al(s)})`);g.addColorStop(1,'rgba(60,30,10,0)');xc.fillStyle=g;xc.beginPath();xc.ellipse(px+o,py,rr*2,rr*1.3,0,0,TAU);xc.fill()}}
    xc.fillStyle='rgba(250,240,222,.25)';for(let s=0;s<900;s++)xc.fillRect(al(s+2e3)*CW,(.78+.22*al(s+3e3))*CH,1.4,1.2);
    const tex=new T.Texture(im);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;tex.needsUpdate=true;
    const ct=texture(cc);ct.wrapS=T.RepeatWrapping;
    const nt=texture(cn,false),bt=texture(cb2,false);
    const m={d,bord,lum,large,base,
      dessus:new T.MeshPhysicalMaterial({map:tex,normalMap:nt,normalScale:new T.Vector2(.8,.8),roughnessMap:bt,roughness:1,clearcoat:.32,clearcoatMap:bt,clearcoatRoughness:.34,envMapIntensity:.8,side:T.DoubleSide}),
      croute:new T.MeshPhysicalMaterial({map:ct,roughness:.8,side:T.DoubleSide})};
    m.haut=(x,y,q)=>{const u=.5+x/(2*d.marge),v=.5+y/(2*d.marge),l=lum(u,v),L=large(u,v);
      if(d.dome) return .05+d.dome*Math.pow(Math.max(0,1-q*q),.62)+(l-.5)*.05;
      let h=.07+.1*lisse((q-.79)/.11)*lisse((1.045-q)/.12)+((l-.45)*.035+(L-.45)*.05)*(1-.85*lisse((q-.9)/.07));
      for(const o of[d.bosse,d.bosse2])if(o){const[bx,by,br,bh]=o,e=Math.hypot(x-bx,y-by)/br;if(e<1)h+=bh*Math.sqrt(1-e*e)}
      return Math.max(.035,h)};
    return m;
  })();
}
const script=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.append(s)});

/* ---------- une part ---------- */
function part(m,i,entier){
  const {d,bord,haut}=m, pas=TAU/(entier?1:PARTS), a0=(d.coupe||0)*Math.PI/180+i*pas, na=entier?A*PARTS:A, C=textures();
  const uv=(x,y)=>[.5+x/(2*d.marge),.5+y/(2*d.marge)];
  // grille complète (dessus + bord) pour des normales sans couture, puis coupée en deux maillages
  const lignes=R+RB, L=na+1, pos=new Float32Array((lignes+1)*L*3), tuv=new Float32Array((lignes+1)*L*2);
  const prof=(t,j)=>{const b=bord(t)*.985;
    if(j<=R){const q=Math.pow(j/R,.8)*.985,x=b*q*Math.cos(t),y=b*q*Math.sin(t);return[x,haut(x,y,q),y,q]}
    const w=(j-R)/RB*Math.PI*.96,x0=b*.985*Math.cos(t),y0=b*.985*Math.sin(t),h0=haut(x0,y0,.985),q=.985+.04*Math.sin(w);
    return[b*q*Math.cos(t),Math.max(.002,h0*(.5+.5*Math.cos(w))),b*q*Math.sin(t),q]};
  // normales calculées avec une colonne de plus de chaque côté : pas de trait visible entre deux parts
  const L2=na+3,p2=new Float32Array((lignes+1)*L2*3);
  for(let j=0;j<=lignes;j++)for(let k=-1;k<=na+1;k++){const t=a0+pas*k/na,[x,h,y]=prof(t,j);p2.set([x,h,y],(j*L2+k+1)*3);
    if(k>=0&&k<=na){pos.set([x,h,y],(j*L+k)*3);if(j<=R){const[u,v]=uv(x,y);tuv.set([u,1-v],(j*L+k)*2)}}}
  const idx=[];for(let j=0;j<lignes;j++)for(let k=0;k<L2-1;k++){const a=j*L2+k,b=a+1,c=a+L2,e=c+1;idx.push(a,b,c,b,e,c)}
  const tout=new T.BufferGeometry();tout.setAttribute('position',new T.BufferAttribute(p2,3));tout.setIndex(idx);tout.computeVertexNormals();
  const n2=tout.attributes.normal.array,nor=new Float32Array(pos.length);
  for(let j=0;j<=lignes;j++)for(let k=0;k<=na;k++)for(let z=0;z<3;z++)nor[(j*L+k)*3+z]=n2[(j*L2+k+1)*3+z];
  tout.dispose();
  const morceau=(j0,j1,uvs)=>{const n=(j1-j0+1)*L,g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos.slice(j0*L*3,(j1+1)*L*3),3));g.setAttribute('normal',new T.BufferAttribute(nor.slice(j0*L*3,(j1+1)*L*3),3));
    g.setAttribute('uv',new T.BufferAttribute(uvs,2));const ix=[];for(let j=0;j<j1-j0;j++)for(let k=0;k<na;k++){const a=j*L+k,b=a+1,c=a+L,e=c+1;ix.push(a,b,c,b,e,c)}g.setIndex(ix);return g};
  const uvBord=new Float32Array((RB+1)*L*2);for(let j=0;j<=RB;j++)for(let k=0;k<=na;k++)uvBord.set([(a0+pas*k/na)/TAU,1-j/RB],(j*L+k)*2);
  const G=new T.Group(),ajoute=(g,mat)=>{const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;G.add(o);return o};
  ajoute(morceau(0,R,tuv.slice(0,(R+1)*L*2)),m.dessus);
  ajoute(morceau(R,lignes,uvBord),m.croute);
  // dessous
  const bp=[0,0,0],bu=[.5,.5],bi=[];for(let k=0;k<=na;k++){const t=a0+pas*k/na,b=bord(t)*.99,x=b*Math.cos(t),y=b*Math.sin(t);bp.push(x,.002,y);bu.push(.5+x/2.2,.5+y/2.2);if(k)bi.push(0,k+1,k)}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setAttribute('uv',new T.Float32BufferAttribute(bu,2));bg.setIndex(bi);bg.computeVertexNormals();
  ajoute(bg,C.mat.dessous);
  // les deux tranches
  if(!entier) for(const s of[0,1]){
    const t=a0+pas*s,cp=[],cu=[],ci=[];
    for(let j=0;j<=lignes;j++){const[x,h,y,q]=prof(t,j),u=j<=R?q*.985/.985*.97:.97+.03*(j-R)/RB;
      cp.push(x,h,y,x,.002,y);cu.push(u,1,u,0);
      if(j){const a=(j-1)*2;ci.push(a,a+2,a+1,a+1,a+2,a+3)}}
    const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));cg.setAttribute('uv',new T.Float32BufferAttribute(cu,2));cg.setIndex(ci);cg.computeVertexNormals();
    const tr=new T.Mesh(cg,mie(m.base));tr.receiveShadow=true;tr.visible=false;G.add(tr);(G.userData.tr||(G.userData.tr=[])).push(tr);
  }
  // vraies frites en volume, rangées avec la part sur laquelle elles sont posées
  if(d.frites){const mat=C.mat.frite;
    for(let f=0;f<22;f++){const t=al(f)*TAU,q=.16+.56*Math.sqrt(al(f+50)),n=Math.floor((((t-a0)%TAU+TAU)%TAU)/pas);if(n>0)continue;
      const Lf=.2+.13*al(f+90),e=.034,x=q*Math.cos(t),y=q*Math.sin(t),g=new T.BoxGeometry(Lf,e,e,5,1,1),c=g.attributes.position;for(let z=0;z<c.count;z++)c.setY(z,c.getY(z)+Math.cos(c.getX(z)*9)*.006*(1+f%3));g.computeVertexNormals();
      const o=new T.Mesh(g,mat[f%3]);o.position.set(x,haut(x,y,q)+.028+.02*(f%3),y);o.rotation.set(al(f+7)*.6,al(f+20)*TAU,(al(f+33)-.5)*.2);o.castShadow=o.receiveShadow=true;G.add(o)}}
  const mi=a0+pas/2;Object.assign(G.userData,{dx:Math.cos(mi),dz:Math.sin(mi),i});
  return G;
}

/* ---------- fils de fromage entre deux parts voisines ----------
   Chaque fil est accroché au même point des deux tranches. Quand les parts s'écartent il s'étire,
   s'affine, pend, puis casse et se rétracte en petite goutte. Il se recolle quand on rassemble. */
function fils(m,G,parts){
  const {d,haut}=m, pas=TAU/PARTS, a0=(d.coupe||0)*Math.PI/180, S=7, V=6, brins=[];
  for(let k=0;k<PARTS;k++){const th=a0+(k+1)*pas;
    for(let n=0;n<(leger?3:5);n++){const z=k*31+n*7,q=.14+.7*al(z+1),x=q*Math.cos(th)*m.bord(th),y=q*Math.sin(th)*m.bord(th);
      brins.push({a:parts[k],b:parts[(k+1)%PARTS],p:new T.Vector3(x,haut(x,y,q)*(.9+.06*al(z+2)),y),r:.008+.01*al(z+3),casse:.09+.22*al(z+4),c:0,cass:false})}}
  const nv=brins.length*2*(S+1)*V,P=new Float32Array(nv*3),N=new Float32Array(nv*3),ix=[];
  for(let s=0;s<brins.length*2;s++)for(let i=0;i<S;i++)for(let v=0;v<V;v++){const o=s*(S+1)*V,a=o+i*V+v,b=o+i*V+(v+1)%V,c=a+V,e=b+V;ix.push(a,c,b,b,c,e)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  g.boundingSphere=new T.Sphere(new T.Vector3(),3);
  const fil=new T.Mesh(g,textures().mat.fil);fil.castShadow=true;fil.frustumCulled=false;fil.userData.fil=true;
  const A_=new T.Vector3(),B_=new T.Vector3(),c0=new T.Vector3(),c1=new T.Vector3(),tg=new T.Vector3(),n1=new T.Vector3(),n2=new T.Vector3(),haut_=new T.Vector3(0,1,0),pts=[],rs=[];
  for(let i=0;i<=S;i++)pts.push(new T.Vector3());
  const tube=(s,pts,rs)=>{const o=s*(S+1)*V;
    for(let i=0;i<=S;i++){tg.subVectors(pts[Math.min(S,i+1)],pts[Math.max(0,i-1)]);if(tg.lengthSq()<1e-12)tg.set(1,0,0);tg.normalize();
      n1.crossVectors(tg,haut_);if(n1.lengthSq()<1e-6)n1.set(1,0,0);n1.normalize();n2.crossVectors(n1,tg);
      for(let v=0;v<V;v++){const f=v/V*TAU,cx=Math.cos(f),sy=Math.sin(f),k=(o+i*V+v)*3,nx=n1.x*cx+n2.x*sy,ny=n1.y*cx+n2.y*sy,nz=n1.z*cx+n2.z*sy;
        P[k]=pts[i].x+nx*rs[i];P[k+1]=pts[i].y+ny*rs[i];P[k+2]=pts[i].z+nz*rs[i];N[k]=nx;N[k+1]=ny;N[k+2]=nz}}};
  function maj(dt){
    const ouvert=parts.some(p=>p.position.lengthSq()>1e-6);parts.forEach(p=>(p.userData.tr||[]).forEach(t=>t.visible=ouvert));
    brins.forEach((f,s)=>{A_.copy(f.p).add(f.a.position);B_.copy(f.p).add(f.b.position);const dist=A_.distanceTo(B_);
      if(!f.cass&&dist>f.casse)f.cass=true; if(f.cass&&dist<.012){f.cass=false;f.c=0}
      f.c=f.cass?Math.min(1,f.c+dt*3.2):0;
      const vide=dist<.004&&!f.cass, tend=Math.min(1,dist/f.casse);
      for(const[h,X,Y]of[[0,A_,B_],[1,B_,A_]]){
        for(let i=0;i<=S;i++){const t=i/S;
          if(!f.cass){const sP=t*.5,sag=dist*.32+.01*tend;pts[i].lerpVectors(X,Y,sP);pts[i].y-=sag*4*sP*(1-sP);rs[i]=vide?0:f.r*(1-.7*tend*Math.pow(Math.sin(Math.PI*sP),.8))*(1-.15*t*t)}
          else{const lg=mel(dist*.5,.009,f.c),drop=.006+.012*f.c;c1.subVectors(Y,X).normalize();pts[i].copy(X).addScaledVector(c1,lg*t);pts[i].y-=drop*t*t;
            rs[i]=f.r*(.85-.25*f.c)*Math.pow(1-t,.55)*(1-.4*tend)}}
        tube(s*2+h,pts,rs)}});
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;
  }
  maj(0);return{fil,maj};
}

async function pizza(nom,o={}){
  if(o.photo&&!o.photo.dessus){const g=await photo(o.photo);g.userData.nom=nom;return g}
  const m=await charger(nom,o.photo),g=new T.Group();if(o.base)m.base=o.base;
  if(m.d.entier) g.add(part(m,0,true));
  else{const parts=[];for(let i=0;i<PARTS;i++){const p=part(m,i,false);parts.push(p);g.add(p)}const f=fils(m,g,parts);g.add(f.fil);g.userData.maj=f.maj}
  g.userData.nom=nom;g.userData.taille=m.d.taille||1;return g}

/* ---------- la scène : studio chaud, ombres douces ---------- */
function scene(canvas,{ombre=true,ratio=Math.min(2,devicePixelRatio||1),garder=false}={}){
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:garder});
  r.outputEncoding=T.sRGBEncoding;r.setPixelRatio(ratio);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.98;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const s=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,50);cam.position.set(0,0,6);
  // reflets : grande boîte à lumière au-dessus, bandes sur les côtés, contre-jour chaud
  const pm=new T.PMREMGenerator(r),st=new T.Scene(),bande=(w,h,x,y,z,i,c=0xffffff)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);st.add(o)};
  st.background=new T.Color(0x2a1a14);
  bande(10,6,-2,9,3,2.4,0xfff2e0);bande(2,10,-8,2,2,1.6,0xffe8cc);bande(1.5,10,8,1,-2,1.2,0xffc890);bande(12,3,0,-8,0,.35,0xc8603a);bande(4,4,3,5,8,1.4);
  s.environment=pm.fromScene(st,.04).texture;pm.dispose();
  s.add(new T.HemisphereLight(0xfff4e6,0x8a4a30,.35));
  const k=new T.DirectionalLight(0xfff0dc,1.35);k.position.set(-3.2,4.2,4.5);k.castShadow=ombre;k.shadow.mapSize.set(2048,2048);
  Object.assign(k.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:1,far:16});k.shadow.bias=-.0005;k.shadow.normalBias=.02;k.shadow.radius=6;s.add(k);
  const c=new T.DirectionalLight(0xffb27a,.45);c.position.set(4,-1,-2);s.add(c);
  return {r,s,cam};
}
/* ombre douce de la pizza sur la table, à poser sous elle */
function sol(){const o=new T.Mesh(new T.PlaneGeometry(7,7),new T.ShadowMaterial({opacity:.32}));o.rotation.x=-Math.PI/2;o.position.y=-.004;o.receiveShadow=true;return o}
return {charger,pizza,scene,sol,vraie,PARTS};
})();
