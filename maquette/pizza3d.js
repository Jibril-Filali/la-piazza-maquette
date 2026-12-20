/* Pizzas 3D : une photo vue de dessus plaquée sur un vrai volume (croûte, relief, 8 parts).
   Chaque photo est un petit fichier ../photos/3d/nom.js, chargé seulement quand on en a besoin. */
window.PIZZAS3D=window.PIZZAS3D||{};
window.Pizza3D=(()=>{
const T=window.THREE, PARTS=8, A=26, R=46, TAU=Math.PI*2, cache={};
const script=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.append(s)});
const lisse=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

async function charger(nom){
  if(cache[nom]) return cache[nom];
  return cache[nom]=(async()=>{
    if(!PIZZAS3D[nom]) await script((window.PHOTOS3D||'../photos/3d/')+nom+'.js');
    const d=PIZZAS3D[nom], im=new Image(); im.src=d.image; await im.decode();
    // carte de relief : luminosité de la photo, adoucie
    const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});
    x.filter='blur(1.6px)';x.drawImage(im,0,0,n,n);const p=x.getImageData(0,0,n,n).data;
    const lum=(u,v)=>{const X=Math.min(n-2,Math.max(0,u*n)),Y=Math.min(n-2,Math.max(0,v*n)),a=X|0,b=Y|0,g=(i,j)=>{const k=(j*n+i)*4;return(p[k]*.35+p[k+1]*.5+p[k+2]*.15)/255};
      const f=X-a,h=Y-b;return(g(a,b)*(1-f)+g(a+1,b)*f)*(1-h)+(g(a,b+1)*(1-f)+g(a+1,b+1)*f)*h};
    const tex=new T.Texture(im);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;tex.needsUpdate=true;
    return {d,tex,lum};
  })();
}

/* une part : dessus en relief, bord de croûte arrondi, deux tranches coupées, dessous */
function part(m,i,entier){
  const {d,lum}=m, N=d.contour.length, pas=TAU/(entier?1:PARTS), a0=(d.coupe||0)*Math.PI/180+i*pas, na=entier?A*PARTS:A;
  const bord=t=>{const q=((t/TAU)%1+1)%1*N,k=q|0,f=q-k;return d.contour[k]*(1-f)+d.contour[(k+1)%N]*f};
  const uv=(x,y)=>[.5+x/(2*d.marge),.5+y/(2*d.marge)];
  const haut=(x,y,q)=>{
    const [u,v]=uv(x,y), l=lum(u,v);
    if(d.dome) return .05+d.dome*Math.pow(Math.max(0,1-q*q),.62)+(l-.5)*.05;
    let h=.085+.085*lisse((q-.8)/.1)*lisse((1.04-q)/.11)+(l-.45)*.05;
    for(const o of [d.bosse,d.bosse2])if(o){const [bx,by,br,bh]=o,e=Math.hypot(x-bx,y-by)/br;if(e<1)h+=bh*Math.sqrt(1-e*e)}
    return h};
  const pos=[],uvs=[],idx=[],dessus=[];
  const pt=(x,y,z,u,v)=>{pos.push(x,z,y);uvs.push(u,1-v);return pos.length/3-1};
  // dessus, puis croûte qui s'arrondit vers le dessous
  const anneaux=R+7;
  for(let j=0;j<=anneaux;j++)for(let k=0;k<=na;k++){
    const t=a0+pas*k/na,b=bord(t)*.985;
    if(j<=R){const q=Math.pow(j/R,.82)*.985,x=b*q*Math.cos(t),y=b*q*Math.sin(t);pt(x,y,haut(x,y,q),...uv(x,y))}
    else{const w=(j-R)/7*Math.PI*.94,x0=b*.985*Math.cos(t),y0=b*.985*Math.sin(t),h0=haut(x0,y0,.985),q=.985+.035*Math.sin(w),e=.985-.06*(j-R)/7;
      pt(b*q*Math.cos(t),b*q*Math.sin(t),h0*(.5+.5*Math.cos(w)),...uv(b*e*Math.cos(t),b*e*Math.sin(t)))}
  }
  const L=na+1;
  for(let j=0;j<anneaux;j++)for(let k=0;k<na;k++){const a=j*L+k,b=a+1,c=a+L,e=c+1;idx.push(a,b,c,b,e,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
  if(entier){const nn=g.attributes.normal;for(let j=0;j<=anneaux;j++){const a=j*L,b=a+na;const v=new T.Vector3(nn.getX(a)+nn.getX(b),nn.getY(a)+nn.getY(b),nn.getZ(a)+nn.getZ(b)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z)}}
  const G=new T.Group(), top=new T.Mesh(g,m.mat||(m.mat=new T.MeshStandardMaterial({map:m.tex,roughness:.62,metalness:0,side:T.DoubleSide})));
  top.castShadow=top.receiveShadow=true;G.add(top);
  // dessous
  const bp=[0,0,0],bi=[];for(let k=0;k<=na;k++){const t=a0+pas*k/na,b=bord(t)*.972;bp.push(b*Math.cos(t),.001,b*Math.sin(t));if(k)bi.push(0,k,k+1)}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setIndex(bi);bg.computeVertexNormals();
  const be=new T.Mesh(bg,Pizza3D.cuit||(Pizza3D.cuit=new T.MeshStandardMaterial({color:0xb9793a,roughness:.9,side:T.DoubleSide})));be.castShadow=true;G.add(be);
  // tranches : mie claire en bas, sauce et fromage en haut
  if(!entier) for(const s of [0,1]){
    const t=a0+pas*s,b=bord(t)*.985,cp=[],cc=[],ci=[],col=[[.93,.78,.52],[.97,.87,.66],[.72,.2,.08],[.97,.8,.45]];
    for(let j=0;j<=R;j++){const q=Math.pow(j/R,.82)*.985,x=b*q*Math.cos(t),y=b*q*Math.sin(t),h=haut(x,y,q),cr=lisse((q-.84)/.06);
      [0,.52,.66,1].forEach((f,k)=>{cp.push(x,h*f,y);const u=col[k],w=col[1];cc.push(...u.map((v,z)=>k>1?v*(1-cr)+w[z]*cr*.95:v))});
      if(j)for(let k=0;k<3;k++){const a=(j-1)*4+k,c=j*4+k;ci.push(a,c,a+1,a+1,c,c+1)}}
    const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));cg.setAttribute('color',new T.Float32BufferAttribute(cc,3));cg.setIndex(ci);cg.computeVertexNormals();
    G.add(new T.Mesh(cg,Pizza3D.mie||(Pizza3D.mie=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}))));
  }
  // vraies frites en volume, rangées avec la part sur laquelle elles sont posées
  if(d.frites){const mat=Pizza3D.frite||(Pizza3D.frite=[0xe0a02c,0xcf8a1e,0xeab04a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.55})));
    const al=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)};
    for(let f=0;f<22;f++){const t=al(f)*TAU,q=.16+.56*Math.sqrt(al(f+50)),n=Math.floor((((t-a0)%TAU+TAU)%TAU)/pas);if(n>0)continue;
      const L=.2+.13*al(f+90),e=.034,x=q*Math.cos(t),y=q*Math.sin(t),g=new T.BoxGeometry(L,e,e,5,1,1),c=g.attributes.position;for(let z=0;z<c.count;z++)c.setY(z,c.getY(z)+Math.cos(c.getX(z)*9)*.006*(1+f%3));g.computeVertexNormals();
      const o=new T.Mesh(g,mat[f%3]);o.position.set(x,haut(x,y,q)+.028+.02*(f%3),y);o.rotation.set(al(f+7)*.6,al(f+20)*TAU,(al(f+33)-.5)*.2);o.castShadow=o.receiveShadow=true;G.add(o)}}
  const mi=a0+pas/2;G.userData={dx:Math.cos(mi),dz:Math.sin(mi),i};
  return G;
}
async function pizza(nom){const m=await charger(nom),g=new T.Group();
  if(m.d.entier) g.add(part(m,0,true)); else for(let i=0;i<PARTS;i++) g.add(part(m,i,false));
  g.userData.nom=nom;g.userData.taille=m.d.taille||1;return g}

function scene(canvas,{ombre=true,ratio=Math.min(2,devicePixelRatio||1),garder=false}={}){
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:garder});
  r.outputEncoding=T.sRGBEncoding;r.setPixelRatio(ratio);
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const s=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,50);cam.position.set(0,0,6);
  s.add(new T.HemisphereLight(0xfff4e6,0x8a4a30,.5));
  const k=new T.DirectionalLight(0xfff3e2,.72);k.position.set(-3.2,4.2,4.5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);
  Object.assign(k.shadow.camera,{left:-2.2,right:2.2,top:2.2,bottom:-2.2,near:1,far:14});k.shadow.bias=-.0006;k.shadow.normalBias=.012;k.shadow.radius=5;s.add(k);
  const c=new T.DirectionalLight(0xffb27a,.16);c.position.set(4,-1,2);s.add(c);
  return {r,s,cam};
}
return {charger,pizza,scene,PARTS};
})();
