/* Panier : gardé dans le navigateur (identifiants et quantités seulement, jamais de données personnelles). */
(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const trait=p=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICO={plus:trait('<path d="M12 5v14M5 12h14"/>'),moins:trait('<path d="M5 12h14"/>'),croix:trait('<path d="M6 6l12 12M18 6 6 18"/>'),sac:trait('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/>')};
const euro=n=>n==null?'Prix à confirmer':prix(n);
/* catalogue : un identifiant par plat, le prix vient toujours d'ici et jamais du stockage */
const CAT=new Map();
MENU.forEach(([,l])=>l.forEach(p=>CAT.set('pizza:'+p[0],{nom:p[0],prix:p[2]})));
RAYONS.forEach(([r,,enLigne,,l])=>enLigne&&l.forEach(p=>CAT.set(r+':'+p[0],{nom:p[0],prix:p[2]})));
FORMULES.forEach(f=>CAT.set('formule:'+f.id,{nom:'Menu '+f.nom,prix:f.prix,midi:f.midi}));
const cat=cle=>CAT.get(cle.split('|')[0]);

let L=[]; const MAX=20;
try{L=JSON.parse(localStorage.getItem('piazza-panier')||'[]').filter(x=>typeof x.cle==='string'&&cat(x.cle)&&x.q>0).map(x=>({cle:x.cle,q:Math.min(MAX,Math.floor(x.q))}))}catch{L=[]}
const nb=()=>L.reduce((a,x)=>a+x.q,0), total=()=>L.reduce((a,x)=>a+x.q*(cat(x.cle).prix||0),0), flou=()=>L.some(x=>cat(x.cle).prix==null);
const ecoute=[];
function change(){try{localStorage.setItem('piazza-panier',JSON.stringify(L))}catch{} peindre(); ecoute.forEach(f=>f())}
function quantite(cle,q){const x=L.find(y=>y.cle===cle); if(x)x.q=Math.min(MAX,q); else if(q>0&&cat(cle))L.push({cle,q}); L=L.filter(y=>y.q>0); change()}
const combien=cle=>(L.find(x=>x.cle===cle)||{q:0}).q;

/* tiroir : <dialog> gère seul le clavier, Échap et le retour du focus */
const d=document.createElement('dialog'); d.className='tiroir'; d.setAttribute('aria-labelledby','t-panier');
d.innerHTML=`<div class="tete"><h2 id="t-panier">Ma commande</h2><button type="button" class="rond-btn" data-fermer aria-label="Fermer ma commande">${ICO.croix}</button></div><div class="corps"></div>`;
document.body.append(d);
const note=document.createElement('div'); note.className='note-ajout'; note.innerHTML='<p role="status"></p><button type="button" data-panier>Voir ma commande</button>'; document.body.append(note);

const choix=cle=>cle.split('|').slice(1).join(', ');
function lignes(modif){return `<ul class="lignes">${L.map(({cle,q})=>{const c=cat(cle);return `<li><div class="quoi"><b>${esc(c.nom)}</b>${choix(cle)?`<small>${esc(choix(cle))}</small>`:''}${modif?`<span class="qte"><button type="button" data-moins="${esc(cle)}" aria-label="${q>1?'Enlever un':'Retirer'} ${esc(c.nom)}">${ICO.moins}</button><span aria-label="Quantité">${q}</span><button type="button" data-plus="${esc(cle)}" ${q>=MAX?'disabled':''} aria-label="Ajouter un ${esc(c.nom)}">${ICO.plus}</button></span>`:`<small>Quantité : ${q}</small>`}</div><span class="px">${c.prix==null?euro(null):euro(c.prix*q)}</span></li>`}).join('')}</ul>
  <p class="total"><span>Total TTC</span><b>${euro(total())}</b></p>${flou()?'<p class="petit">Les boissons sans prix ne sont pas comptées dans ce total.</p>':''}`}
function peindre(){
  const n=nb();
  document.querySelectorAll('.compte').forEach(e=>{e.textContent=n;e.hidden=!n});
  document.querySelectorAll('[data-panier][aria-label]').forEach(e=>e.setAttribute('aria-label',n?`Ma commande, ${n} article${n>1?'s':''}`:'Ma commande, vide'));
  const actif=document.activeElement, garde=d.contains(actif)&&['plus','moins'].map(k=>actif.dataset[k]&&[k,actif.dataset[k]]).find(Boolean);
  d.querySelector('.corps').innerHTML=n?lignes(true)+`<div class="fin-panier"><a class="btn" href="commander.html">Choisir le retrait</a><button type="button" class="lien" data-vider>Vider ma commande</button></div>`
    :`<div class="vide">${ICO.sac}<p>Votre commande est vide.</p><a class="btn" href="carte.html" data-fermer>Voir la carte</a></div>`;
  if(REGLAGES.livraison&&n) d.querySelector('.fin-panier .btn').textContent='Choisir retrait ou livraison';
  if(garde){const b=[...d.querySelectorAll('button')].find(x=>x.dataset[garde[0]]===garde[1]&&!x.disabled);(b||d.querySelector('[data-fermer]')).focus()}
  else if(d.open&&!d.contains(document.activeElement)) d.querySelector('[data-fermer]').focus();
}
let min;
function ajouter(cle){
  if(!cat(cle)||combien(cle)>=MAX) return; quantite(cle,combien(cle)+1);
  note.querySelector('p').textContent=`${cat(cle).nom} : ajouté à votre commande (${combien(cle)})`; note.classList.add('vue'); clearTimeout(min); min=setTimeout(()=>note.classList.remove('vue'),4500);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a'); if(e.target===d) return d.close(); if(!t) return; const s=t.dataset;
  if('fermer' in s) d.close();
  if('panier' in s){note.classList.remove('vue'); if(!d.open) d.showModal()}
  if(s.ajout) ajouter(s.ajout);
  if(s.plus) quantite(s.plus,combien(s.plus)+1);
  if(s.moins) quantite(s.moins,combien(s.moins)-1);
  if('vider' in s){L=[];change()}
});

/* formules et rayons de la carte, là où la page les demande */
const zf=document.getElementById('formules');
if(zf){
  zf.innerHTML=FORMULES.map(f=>`<form class="formule ${f.id}" data-formule="${f.id}"><h3>Menu ${f.nom}</h3><p class="prix-f">${prix(f.prix)}</p><p class="quand"><b>${f.quand}</b><br>${f.compo}</p>${f.choix.map(([n,o],i)=>`<label for="${f.id}${i}">${n}</label><select id="${f.id}${i}">${o.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`).join('')}<button class="btn" type="submit">Je commande</button></form>`).join('');
  zf.addEventListener('submit',e=>{e.preventDefault();ajouter('formule:'+e.target.dataset.formule+'|'+[...e.target.querySelectorAll('select')].map(s=>s.value).join('|'))});
}
document.querySelectorAll('[data-rayons]').forEach(z=>{const voulu=z.dataset.rayons.split(' ');
  z.innerHTML=RAYONS.filter(r=>voulu.includes(r[0])).map(([id,t,enLigne,n,l])=>`<section class="rayon" id="${id}" aria-labelledby="t-${id}"><h3 id="t-${id}">${t}</h3>${n?`<p class="petit">${n}</p>`:''}<ul>${l.map(([nom,desc,p])=>`<li><div><b>${esc(nom)}</b>${desc?`<small>${esc(desc)}</small>`:''}</div><span class="px${p==null?' inconnu':''}">${euro(p)}</span>${enLigne?`<button type="button" class="rond-btn" data-ajout="${esc(id+':'+nom)}" aria-label="Commander ${esc(nom)}">${ICO.plus}</button>`:''}</li>`).join('')}</ul></section>`).join('')});

window.Panier={nb,total,lignes,ICO,items:()=>L.map(({cle,q})=>({n:cat(cle).nom,c:choix(cle),q,p:cat(cle).prix})),midi:()=>L.some(x=>cat(x.cle).midi),vider(){L=[];change()},suivre(f){ecoute.push(f)}};
peindre();
addEventListener('storage',e=>{if(e.key==='piazza-panier'){try{L=JSON.parse(e.newValue||'[]').filter(x=>cat(x.cle)&&x.q>0)}catch{}peindre();ecoute.forEach(f=>f())}});
if(location.hash&&document.querySelector('[data-rayons]')){const c=document.getElementById(location.hash.slice(1)); if(c) c.scrollIntoView()}

/* menu mobile, commun à toutes les pages */
const o=document.getElementById('ouvrir'),m=document.getElementById('menu');
const menu=x=>{m.classList.toggle('ouvert',x);o.setAttribute('aria-expanded',x);o.querySelector('span').textContent=x?'Fermer':'Menu'};
o.addEventListener('click',()=>menu(!m.classList.contains('ouvert')));
m.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.open&&m.classList.contains('ouvert')){menu(false);o.focus()}});
})();
