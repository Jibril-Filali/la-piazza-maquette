/* Horaires de la semaine et défilement de la grande photo */
{
const G=window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(window.gsap&&window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
const now=new Date(),di=(now.getDay()+6)%7,hh=now.getHours()+now.getMinutes()/60;
const o=HORAIRES[di].find(([a,b])=>hh>=a&&hh<b);
let msg='';
if(o) msg=`Ouvert jusqu'à ${heure(o[1])}`;
else for(let k=0;k<8&&!msg;k++){const j=(di+k)%7,s=HORAIRES[j].find(([a])=>k>0||a>hh);if(s) msg=`Fermé pour l'instant. On ouvre ${k===0?"aujourd'hui":k===1?'demain':JOURS[j].toLowerCase()} à ${heure(s[0])}`}
/* « On sert ce soir ? » (nappe dessinée par Noah) : le tableau suit HORAIRES, donc l'espace gérant */
const sem=document.getElementById('semaine');
if(sem){
  const plage=s=>s?`<span>${heure(s[0])} à ${heure(s[1])}</span>`:'<span>Fermé</span>';
  sem.tBodies[0].innerHTML=HORAIRES.map((s,i)=>{const m=s.find(([a])=>a<17),v=s.find(([a])=>a>=17);
    return `<tr class="${i===di?'auj':''}${s.length?'':' ferme'}"${i===di?' aria-current="date"':''}><th scope="row"><span>${JOURS[i]}</span></th>${s.length?`<td${m?'':' class="vide"'}>${plage(m)}</td><td${v?'':' class="vide"'}>${plage(v)}</td>`:'<td colspan="2"><span>Fermé</span></td>'}</tr>`}).join('');
  const e=document.getElementById('etat-soir'); e.classList.toggle('ouvert',!!o); e.lastElementChild.textContent=msg; e.hidden=false;
}
if(G) document.querySelectorAll('.big img').forEach(im=>gsap.fromTo(im,{yPercent:-10},{yPercent:0,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
}
