{
/* Horaires : voir offre.js */
const h=heure, services=j=>HORAIRES[j], jours=JOURS.map(x=>x.toLowerCase());
function horaires(){
  const d=new Date(),j=(d.getDay()+6)%7,t=d.getHours()+d.getMinutes()/60,s=services(j);
  document.getElementById('jour').textContent=s.length?`Ouvert aujourd'hui : ${s.map(([a,b])=>h(a)+' à '+h(b)).join(' et ')}`:"Fermé aujourd'hui";
  const en=s.find(([a,b])=>t>=a&&t<b);
  document.getElementById('point').classList.toggle('ouvert',!!en);
  document.getElementById('etat').textContent=en?`Ouvert jusqu'à ${h(en[1])}`:"Fermé pour l'instant";
  let txt='';
  for(let k=0;k<8&&!txt;k++){const q=(j+k)%7,n=services(q).find(([a])=>k>0||a>t);
    if(n) txt=(k===0?"aujourd'hui":k===1?'demain':jours[q])+' à '+h(n[0]);}
  document.getElementById('prochain').textContent=txt;
}
horaires(); setInterval(horaires,60000);

/* Vidéo : la fin se fond dans l'image de départ, puis on relance. Pas de saut visible. */
const v=document.getElementById('video'),b=document.getElementById('pause');
let arret=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const m=localStorage.getItem('video'); if(m) arret=m==='non'}catch{}
const lancer=()=>{v.style.opacity=1; v.play().catch(()=>{})};
v.addEventListener('timeupdate',()=>{if(v.duration&&v.duration-v.currentTime<.75) v.style.opacity=0});
v.addEventListener('ended',()=>setTimeout(()=>{v.currentTime=0; if(!arret) lancer()},500));
const appliquer=()=>{b.textContent=arret?'Lancer la vidéo':'Mettre la vidéo en pause'; arret?v.pause():lancer()};
b.addEventListener('click',()=>{arret=!arret; try{localStorage.setItem('video',arret?'non':'oui')}catch{} appliquer()});
appliquer();
}
