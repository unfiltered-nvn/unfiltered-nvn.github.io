const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const ph=document.querySelector('.photo');
addEventListener('scroll',()=>{ph.style.translate='0 '+(scrollY*-.06)+'px'});
if(location.hash==='#static'){document.head.insertAdjacentHTML('beforeend','<style>.rv{transition:none!important;opacity:1;transform:none}.line>span{animation:none;transform:none}</style>')}
