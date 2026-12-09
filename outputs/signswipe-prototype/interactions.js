(() => {
  const selector='button,.deck[onclick],[role="button"][onclick]';
  const immediate='.back-voice,.quiz-listen,.tutorial-listen,.unknown,[data-setting],[data-size]';
  const replayed=new WeakSet();
  let pressed=null,pending=null;
  function reduced(){return window.appSettings?.reduceMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
  function release(){pressed?.classList.remove('touch-held');pressed=null}
  document.addEventListener('pointerdown',event=>{
    if(event.isPrimary===false||event.button>0)return;
    release();
    const button=event.target.closest(selector);
    if(button&&!button.disabled&&!pending){pressed=button;button.classList.add('touch-held')}
  },true);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release,true);
  window.addEventListener('blur',release);
  document.addEventListener('click',event=>{
    if(replayed.has(event))return;
    const button=event.target.closest(selector);
    if(!button||button.disabled)return;
    if(pending){event.preventDefault();event.stopImmediatePropagation();return}
    release();
    if(reduced())return;
    button.classList.remove('tap-confirmed');
    // Restart the short press/release animation even on repeated Listen taps.
    void button.offsetWidth;
    button.classList.add('tap-confirmed');
    setTimeout(()=>button.classList.remove('tap-confirmed'),210);
    // Keep pronunciation inside the original user gesture so mobile audio works.
    // Toggles also update immediately; their visible state is their feedback.
    if(button.matches(immediate))return;
    event.preventDefault();event.stopImmediatePropagation();
    const screen=button.closest('.screen'),dialog=button.closest('dialog');
    const timer=setTimeout(()=>{
      pending=null;
      if(!button.isConnected||button.disabled||(screen&&!screen.classList.contains('active'))||(dialog&&!dialog.open))return;
      const click=new MouseEvent('click',{bubbles:true,cancelable:true,view:window});
      replayed.add(click);button.dispatchEvent(click);
    },180);
    pending=timer;
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearTimeout(pending);pending=null;release()}
  });
  const previousGo=go;
  go=function(id){
    const changed=!document.getElementById(id)?.classList.contains('active');
    previousGo(id);
    if(changed&&!reduced()){
      const screen=document.getElementById(id);
      screen.classList.remove('screen-enter');void screen.offsetWidth;
      screen.classList.add('screen-enter');
      setTimeout(()=>screen.classList.remove('screen-enter'),230);
    }
  };
})();
