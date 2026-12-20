/* Réglages de l'espace gérant (gestion.html) : horaires, prix, livraison.
   Se charge juste après offre.js, avant panier.js. Dans cette maquette, les réglages sont gardés
   dans le navigateur (localStorage) ; dans la version livrée, ils seront enregistrés en ligne. */
(()=>{
let r={}; try{r=JSON.parse(localStorage.getItem('piazza-gestion')||'{}')||{}}catch{}
/* prix d'origine, gardés pour pouvoir comparer dans l'espace gérant */
window.PRIX_ORIGINE={};
const cles=[];
MENU.forEach(([,l])=>l.forEach(p=>cles.push(['pizza:'+p[0],p,2])));
RAYONS.forEach(([id,,,,l])=>l.forEach(p=>cles.push([id+':'+p[0],p,2])));
FORMULES.forEach(f=>cles.push(['formule:'+f.id,f,'prix']));
cles.forEach(([c,o,k])=>{PRIX_ORIGINE[c]=o[k]; if(r.prix&&typeof r.prix[c]==='number') o[k]=r.prix[c]});
if(Array.isArray(r.horaires)&&r.horaires.length===7) HORAIRES.splice(0,7,...r.horaires);
if(typeof r.livraison==='boolean') REGLAGES.livraison=REGLAGES.livraison||r.livraison;
if(typeof r.delai==='number') REGLAGES.delaiMinutes=r.delai;
window.REGLAGES_GERANT=r;

/* le pied de page suit les horaires */
const pied=()=>{const dl=document.querySelector('.pied dl'); if(!dl) return;
  const t=s=>s.map(([a,b])=>heure(a)+' à '+heure(b)).join(' et '), g=[], min=x=>x.toLowerCase();
  [1,2,3,4,5,6,0].forEach(i=>{const x=t(HORAIRES[i]),l=g[g.length-1]; l&&l.t===x?l.j.push(i):g.push({t:x,j:[i]})});
  const nom=j=>j.length>2?`Du ${min(JOURS[j[0]])} au ${min(JOURS[j[j.length-1]])}`:j.map((i,k)=>k?min(JOURS[i]):JOURS[i]).join(' et ');
  const ouv=g.filter(x=>x.t), fer=g.filter(x=>!x.t).flatMap(x=>x.j);
  dl.innerHTML=ouv.map(({t,j})=>`<div><dt>${nom(j)}</dt><dd>${t}</dd></div>`).join('')
    +(fer.length?`<div><dd>Fermé ${fer.map(i=>min(JOURS[i])).join(', ').replace(/, ([^,]+)$/,' et $1')}</dd></div>`:'');
};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',pied):pied();
})();
