(() => {
  const orb=document.getElementById('orb'), label=document.getElementById('label'), count=document.getElementById('count');
  const start=document.getElementById('start'), stop=document.getElementById('stop');
  let running=false, timer=null, cycles=0;
  const phases=[{name:'Inhala',sec:4,cls:'inhale'},{name:'Sostén',sec:4,cls:'hold'},{name:'Exhala',sec:6,cls:'exhale'}];
  function sleep(ms){return new Promise(r=>{timer=setTimeout(r,ms);});}
  async function run(){
    running=true; cycles=0;
    while(running && cycles<4){
      for(const p of phases){
        if(!running) break;
        label.textContent=p.name; orb.className='orb '+p.cls;
        for(let s=p.sec;s>0 && running;s--){ count.textContent=s+'s · ciclo '+(cycles+1)+'/4'; await sleep(1000); }
      }
      cycles++;
    }
    if(running){ label.textContent='Listo'; count.textContent='Sesión completa ✨'; orb.className='orb'; }
    running=false;
  }
  start.onclick=()=>{ if(!running) run(); };
  stop.onclick=()=>{ running=false; clearTimeout(timer); label.textContent='Listo'; orb.className='orb'; count.textContent='4 · 4 · 6'; };
})();
