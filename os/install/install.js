(()=>{
  const button=document.getElementById('install-app');
  const status=document.getElementById('install-status');
  const options=document.getElementById('platform-options');
  let pending;
  const standalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  if(!standalone) options.open=true;
  if(standalone) status.textContent='Running in app mode.';
  window.addEventListener('beforeinstallprompt',event=>{
    if(standalone) return;
    event.preventDefault(); pending=event; button.hidden=false;
  });
  button.addEventListener('click',async()=>{
    if(!pending) return;
    const prompt=pending; pending=null; button.hidden=true;
    try {
      await prompt.prompt();
      const choice=await prompt.userChoice;
      if(choice.outcome==='accepted') status.textContent='Installing — the app opens straight into ⓩTECHNOLOGIES OS.';
      else status.textContent='You can keep using the browser version or install later.';
    } catch {status.textContent='Use your browser’s install menu, if available.';}
  });
  window.addEventListener('appinstalled',()=>{
    pending=null; button.hidden=true; status.textContent='Web app installed — open ⓩTECHNOLOGIES OS from your home screen or app list; it launches straight into the workspace.';
  });
  if('serviceWorker' in navigator) navigator.serviceWorker.register('../workspace/sw.js',{scope:'../workspace/'}).catch(()=>{});
})();
