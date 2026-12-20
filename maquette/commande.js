/* Page « Commander ou réserver ». Maquette : aucun envoi, aucun paiement. */
(()=>{
const $=i=>document.getElementById(i), F=$('form'), T={emporter:'Retrait au restaurant',livraison:'Livraison',table:'Réservation de table'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
if(!REGLAGES.livraison) document.querySelector('[data-mode=livraison]').remove(); else $('pas-livraison').remove();
const voulu=new URLSearchParams(location.search).get('mode'), r0=F.querySelector(`[name=mode][value="${voulu==='table'||(voulu==='livraison'&&REGLAGES.livraison)?voulu:'emporter'}"]`); r0.checked=true;
const mode=()=>F.mode.value;
const jourTxt=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});

/* créneaux tirés des horaires : tous les quarts d'heure pour une commande, toutes les demi-heures pour une table */
function creneaux(date){
  const j=(date.getDay()+6)%7, table=mode()==='table', pas=table?.5:.25, n=new Date(), auj=date.toDateString()===n.toDateString(), mini=auj?n.getHours()+n.getMinutes()/60+REGLAGES.delaiMinutes/60:0, res=[];
  const midiSeul=!table&&Panier.midi(); if(midiSeul&&(j<1||j>4)) return res;
  HORAIRES[j].forEach(([a,b])=>{if(midiSeul&&a>=17)return; for(let h=a;h<=b-(table?(a<17?.5:1):.25);h+=pas) if(h>=mini) res.push(h)});
  return res;
}
let dates=[];
function remplirJours(){
  const avant=$('jour').value; dates=[]; const d=new Date(); d.setHours(12,0,0,0);
  for(let k=0;k<(mode()==='table'?30:7);k++){const x=new Date(d);x.setDate(d.getDate()+k);if(creneaux(x).length)dates.push(x)}
  $('jour').innerHTML=dates.map(x=>`<option value="${x.toDateString()}">${jourTxt(x)}</option>`).join('');
  if(dates.some(x=>x.toDateString()===avant)) $('jour').value=avant; remplirHeures();
}
function remplirHeures(){
  const x=dates.find(y=>y.toDateString()===$('jour').value), l=x?creneaux(x):[], avant=$('heure').value;
  const g=(t,f)=>{const o=l.filter(f).map(h=>`<option>${heure(h)}</option>`).join('');return o?`<optgroup label="${t}">${o}</optgroup>`:''};
  $('heure').innerHTML=g('Midi',h=>h<17)+g('Soir',h=>h>=17); if([...$('heure').options].some(o=>o.value===avant)) $('heure').value=avant;
}
function peindre(){
  const m=mode(), table=m==='table', vide=!table&&!Panier.nb();
  $('champs').hidden=vide; $('rien').hidden=!vide; $('recap').hidden=table||vide;
  $('b-adresse').hidden=m!=='livraison'; $('b-pers').hidden=!table; $('presto').hidden=table||!Panier.midi();
  $('t-quand').textContent=table?'Votre table':m==='livraison'?'Votre livraison':'Votre retrait';
  $('envoi').textContent=table?'Demander la réservation':'Commande avec obligation de paiement';
  $('paye').textContent=table?'La réservation est gratuite. Le restaurant vous rappelle pour confirmer.':m==='livraison'?'Vous payez au livreur. Frais et zone de livraison à fixer avec le restaurant.':'Vous payez sur place, en venant chercher votre commande.';
  $('r-lignes').innerHTML=vide||table?'':Panier.lignes(false);
  $('r-frais').hidden=m!=='livraison';
  remplirJours();
}
const erreur=(id,msg)=>{const c=$(id),e=$('e-'+id);e.textContent=msg||'';c.setAttribute('aria-invalid',!!msg);return !msg};
const regles={
  nom:v=>v.trim()?'':'Écrivez votre nom.',
  tel:v=>/^(0|\+33)[1-9]\d{8}$/.test(v.replace(/[\s.\-]/g,''))?'':'Écrivez un numéro à 10 chiffres, par exemple 06 12 34 56 78.',
  rue:v=>mode()!=='livraison'||v.trim()?'':'Écrivez le numéro et la rue.',
  cp:v=>mode()!=='livraison'||/^\d{5}$/.test(v.trim())?'':'Écrivez un code postal à 5 chiffres.'
};
/* l'erreur s'efface pendant la saisie. Quand on quitte un champ pour le bouton d'envoi, on laisse l'envoi vérifier :
   sinon le message déplace le bouton pendant le clic et rien ne part. */
Object.keys(regles).forEach(k=>{const c=$(k), faux=()=>c.getAttribute('aria-invalid')==='true';
  c.addEventListener('input',()=>{if(faux()&&!regles[k](c.value))erreur(k,'')});
  c.addEventListener('blur',e=>{if(c.value&&e.relatedTarget!==$('envoi'))erreur(k,regles[k](c.value))})});
F.addEventListener('change',e=>{if(e.target.name==='mode'){history.replaceState(null,'',(()=>{const u=new URL(location);u.searchParams.set('mode',mode());return u})());peindre()} if(e.target.id==='jour')remplirHeures()});
F.addEventListener('submit',e=>{
  e.preventDefault(); const faux=Object.keys(regles).filter(k=>!erreur(k,regles[k]($(k).value)));
  if(faux.length) return $(faux[0]).focus();
  const table=mode()==='table', quand=`${jourTxt(dates.find(x=>x.toDateString()===$('jour').value))} à ${$('heure').value}`;
  $('ok-titre').textContent=table?'Demande de réservation prête':'Commande prête';
  $('ok-detail').innerHTML=`<p><b>${T[mode()]}</b><br>${esc(quand)}${table?`<br>${esc($('pers').value)}`:''}<br>${esc($('nom').value.trim())}</p>`+(table?'':Panier.lignes(false));
  /* maquette : la commande est déposée pour l'espace gérant (gestion.html) */
  try{const t=JSON.parse(localStorage.getItem('piazza-commandes')||'[]'),m=mode();
    t.unshift({num:String(101+t.length),mode:m,quand,nom:$('nom').value.trim(),tel:$('tel').value.trim(),pers:table?$('pers').value:'',
      adresse:m==='livraison'?[$('rue').value.trim(),$('cp').value.trim()].filter(Boolean).join(', '):'',
      lignes:table?[]:Panier.items(),total:table?0:Panier.total(),le:Date.now(),etat:'nouvelle'});
    localStorage.setItem('piazza-commandes',JSON.stringify(t.slice(0,30)))}catch{}
  F.hidden=true; $('ok').hidden=false; if(!table) Panier.vider(); $('ok-titre').focus(); scrollTo(0,0);
});
Panier.suivre(()=>{if(!F.hidden)peindre()}); peindre();
})();
