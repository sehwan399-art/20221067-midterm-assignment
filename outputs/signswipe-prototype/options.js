(() => {
  const key='signswipe-options-v1';
  const defaults={dark:false,muted:false,textSize:'normal',reduceMotion:false};
  let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
  const settings=window.appSettings={...defaults};
  for(const name of ['dark','muted','reduceMotion'])if(typeof saved[name]==='boolean')settings[name]=saved[name];
  if(['normal','large','extra'].includes(saved.textSize))settings.textSize=saved.textSize;
  const gear=document.createElement('button');gear.type='button';gear.className='icon options-gear';gear.setAttribute('aria-label','Open options');gear.setAttribute('aria-haspopup','dialog');
  gear.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path stroke-linejoin="round" d="m9.5 3-.6 2.1-1.6.9-2.1-.5-2.5 4.3 1.5 1.6v1.9l-1.5 1.6 2.5 4.3 2.1-.5 1.6.9.6 2.1h5l.6-2.1 1.6-.9 2.1.5 2.5-4.3-1.5-1.6v-1.9l1.5-1.6-2.5-4.3-2.1.5-1.6-.9-.6-2.1z"/><circle cx="12" cy="12" r="3.2"/></svg>';
  document.querySelector('#home .top').appendChild(gear);
  const dialog=document.createElement('dialog');dialog.id='optionsDialog';dialog.className='options-dialog';dialog.setAttribute('aria-labelledby','optionsTitle');
  dialog.innerHTML=`<header><h2 id="optionsTitle">Options</h2><button class="options-close" aria-label="Close options">×</button></header><div class="options-row"><div><b id="darkLabel">Dark mode</b><small>A softer screen at night</small></div><button class="options-switch" role="switch" aria-labelledby="darkLabel" data-setting="dark"><span class="switch-state"></span><span class="switch-knob"></span></button></div><div class="options-row"><div><b id="muteLabel">Mute audio</b><small>Silence sign pronunciation</small></div><button class="options-switch" role="switch" aria-labelledby="muteLabel" data-setting="muted"><span class="switch-state"></span><span class="switch-knob"></span></button></div><div class="options-text-row"><b id="textLabel">Text size</b><div class="options-sizes" role="group" aria-labelledby="textLabel"><button data-size="normal">Default</button><button data-size="large">Large</button><button data-size="extra">Largest</button></div></div><div class="options-row"><div><b id="motionLabel">Reduce motion</b><small>Keep transitions simple</small></div><button class="options-switch" role="switch" aria-labelledby="motionLabel" data-setting="reduceMotion"><span class="switch-state"></span><span class="switch-knob"></span></button></div><p class="options-note">Changes are saved automatically.</p><button class="primary options-done">Done</button>`;
  document.querySelector('main.phone').appendChild(dialog);
  function apply(){
    document.documentElement.dataset.theme=settings.dark?'dark':'light';
    document.documentElement.dataset.textSize=settings.textSize;
    document.documentElement.classList.toggle('reduce-motion',settings.reduceMotion);
    dialog.querySelectorAll('[data-setting]').forEach(b=>{const on=settings[b.dataset.setting];b.setAttribute('aria-checked',String(on));b.querySelector('.switch-state').textContent=on?'ON':'OFF'});
    dialog.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===settings.textSize)));
    if(settings.muted)stopVoice();
    try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
    window.dispatchEvent(new CustomEvent('signswipe:settings'));
  }
  const originalPlay=playEungyeong;
  playEungyeong=function(){if(settings.muted){stopVoice();voiceLabel('Audio muted');return}originalPlay()};
  gear.onclick=()=>{stopVoice();cancelSwipe();if(!dialog.open)dialog.showModal()};
  dialog.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>{settings[b.dataset.setting]=!settings[b.dataset.setting];apply()});
  dialog.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{settings.textSize=b.dataset.size;apply()});
  dialog.querySelector('.options-close').onclick=dialog.querySelector('.options-done').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  apply();
})();
