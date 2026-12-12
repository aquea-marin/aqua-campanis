(() => {
  const timerEl = document.getElementById('timer');
  const modeEl = document.getElementById('mode');
  const startBtn = document.getElementById('start');
  const pauseBtn = document.getElementById('pause');
  const resetBtn = document.getElementById('reset');
  const pills = [...document.querySelectorAll('.pill')];
  let focusMin = 25, breakMin = 5, remaining = focusMin * 60, running = false, isBreak = false, t = null;

  function render() {
    const m = Math.floor(remaining / 60).toString().padStart(2,'0');
    const s = (remaining % 60).toString().padStart(2,'0');
    timerEl.textContent = `${m}:${s}`;
    modeEl.textContent = isBreak ? 'Descanso' : 'Enfoque';
    document.title = `${m}:${s} — Aqua Focus`;
  }
  function setPreset(f,b){ focusMin=f; breakMin=b; isBreak=false; remaining=focusMin*60; running=false; clearInterval(t); t=null; render(); }
  function tick(){
    if(remaining>0){ remaining--; render(); return; }
    isBreak = !isBreak;
    remaining = (isBreak?breakMin:focusMin)*60;
    modeEl.textContent = isBreak ? 'Descanso (inicia)' : 'Enfoque (inicia)';
    try { new AudioContext().close(); } catch(e) {}
    if (Notification && Notification.permission === 'granted') new Notification(isBreak?'Descanso':'Enfoque', {body: isBreak?'Toma un respiro.':'Vuelve al foco.'});
    render();
  }
  startBtn.onclick = () => { if(running) return; running=true; if(Notification && Notification.permission==='default') Notification.requestPermission().catch(()=>{}); t=setInterval(tick,1000); };
  pauseBtn.onclick = () => { running=false; clearInterval(t); t=null; };
  resetBtn.onclick = () => { setPreset(focusMin, breakMin); };
  pills.forEach(p => p.onclick = () => { pills.forEach(x=>x.classList.remove('active')); p.classList.add('active'); setPreset(+p.dataset.f, +p.dataset.b); });
  render();
})();
