const rm=matchMedia('(prefers-reduced-motion: reduce)');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const ph=document.querySelector('.photo');
if(!rm.matches){addEventListener('scroll',()=>{ph.style.translate='0 '+(scrollY*-.06)+'px'});}
const tw=document.getElementById('tw');
if(tw&&!rm.matches){
const words=['10 Second Rukko','Zero Se Hero','Roz Thoda Behtar','Self Improvement','Fitness','Skills'];
let wi=0,ci=words[0].length,del=true;
const tick=()=>{
const w=words[wi];
if(del){ci--;tw.textContent=w.slice(0,ci);if(ci<=0){del=false;wi=(wi+1)%words.length;return setTimeout(tick,400);}}
else{ci++;tw.textContent=w.slice(0,ci);if(ci>=w.length){del=true;return setTimeout(tick,1700);}}
setTimeout(tick,del?40:85);};
setTimeout(tick,1900);
}
if(location.hash==='#static'){document.head.insertAdjacentHTML('beforeend','<style>.rv{transition:none!important;opacity:1;transform:none}.line>span{animation:none;transform:none}</style>')}
