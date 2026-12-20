/* La salle : les photos se dévoilent au défilement */
(()=>{
if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
gsap.registerPlugin(ScrollTrigger);
gsap.timeline({defaults:{ease:'expo.out'}})
  .from('.sl-tete h1',{yPercent:30,opacity:0,duration:1.1})
  .from('.sl-photos .p1',{clipPath:'inset(100% 0 0 0)',duration:1.3},.1)
  .from('.sl-photos .p2',{y:60,rotate:-8,opacity:0,duration:1.1},.45)
  .from('.sl-photos .tampon',{scale:0,rotate:-60,duration:.9,ease:'back.out(2)'},.8);
gsap.to('.sl-photos .p1',{yPercent:-6,ease:'none',scrollTrigger:{trigger:'.sl-tete',start:'top top',end:'bottom top',scrub:true}});
gsap.from('.sl-atouts li',{y:40,opacity:0,stagger:.08,duration:.8,ease:'expo.out',scrollTrigger:{trigger:'.sl-atouts ul',start:'top 82%'}});
gsap.utils.toArray('.sl-table figure').forEach((f,i)=>gsap.from(f.querySelector('img'),{clipPath:'inset(0 0 100% 0)',duration:1.2,delay:i*.08,ease:'expo.out',scrollTrigger:{trigger:f,start:'top 85%'}}));
})();
