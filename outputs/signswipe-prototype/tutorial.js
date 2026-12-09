(() => {
  const storageKey='signswipe-tutorial-v1';
  let seen=false;try{seen=localStorage.getItem(storageKey)==='done'}catch{}
  let step=0,fromOptions=false,audio=null,gesture=null;
  const dialog=document.createElement('dialog');dialog.id='tutorialDialog';dialog.className='tutorial-dialog';dialog.setAttribute('aria-labelledby','tutorialTitle');
  dialog.innerHTML='<header><span>Quick guide</span><button class="tutorial-skip">Skip</button></header><div id="tutorialBody"></div><footer><div class="tutorial-progress" aria-label="Guide progress"></div><div class="tutorial-actions"><button class="secondary tutorial-back">Back</button><button class="primary tutorial-next">Next</button></div></footer>';
  document.querySelector('main.phone').appendChild(dialog);
  const body=dialog.querySelector('#tutorialBody');
  const steps=[
    ['Ready to read Korea?','Tap the ▶ button in Learn to start all 44 signs in a random order. Use All to choose a category or a specific sign.', '<div class="tutorial-start-art" aria-hidden="true"><img src="assets/sign-13.png" alt=""><img src="assets/sign-23.png" alt=""><img src="assets/sign-11.png" alt=""><span>▶</span></div><p class="tutorial-hint">The play button starts learning, not the card artwork.</p>'],
    ['Two swipes. That’s it.','Swipe left when you need help: the card flips to its meaning, reads the sign once, and saves it to Review. Swipe right to move to the next sign.', '<div class="tutorial-demo" aria-label="Practice card. Swipe left for meaning or right for next sign."><img src="assets/sign-01.png" alt="분식 restaurant sign"><div class="tutorial-demo-back" hidden><b lang="ko">분식</b><span>Snack foods</span><small>A casual place for tteokbokki, gimbap and quick meals.</small></div></div><div class="tutorial-demo-buttons"><button class="secondary tutorial-left">← Need help</button><button class="secondary tutorial-right">Know it →</button></div><p class="tutorial-hint" id="tutorialDemoStatus" role="status">Try here. Practice won’t change your Review list.</p>'],
    ['Listen again. Anytime.','On the back of a card, tap Listen each time you want to hear the word again. It replays from the beginning.', '<div class="tutorial-listen-card"><b lang="ko">분식</b><span>Snack foods</span><button class="tutorial-listen">🔊 Listen</button><small id="tutorialAudioStatus" role="status">Try tapping Listen more than once.</small></div><p class="tutorial-hint">No sound? Check Mute audio in Options and your phone’s media volume.</p>'],
    ['Keep what needs practice.','Review holds signs you needed help with. Swipe right there when you know a sign to remove it.', '<div class="tutorial-summary"><div><b>↻ Review</b><p>Reset clears the whole review list after confirmation.</p></div><div><b>◇ Quiz</b><p>Choose a photo for each situation. Missed answers are saved to Review.</p></div><div><b>⚙ Options</b><p>Change dark mode, sound and text size — or open this guide again.</p></div></div>']
  ];
  function stopAudio(){if(audio){audio.pause();audio=null}}
  function render(){
    stopAudio();gesture=null;
    const [title,description,visual]=steps[step];
    body.innerHTML=`<h2 id="tutorialTitle" tabindex="-1">${title}</h2><p class="tutorial-description">${description}</p>${visual}`;
    body.scrollTop=0;
    dialog.querySelector('.tutorial-progress').innerHTML=steps.map((_,i)=>`<span class="${i===step?'current':''}" aria-hidden="true"></span>`).join('')+`<small>${step+1} / ${steps.length}</small>`;
    dialog.querySelector('.tutorial-back').disabled=step===0;
    dialog.querySelector('.tutorial-next').textContent=step===steps.length-1?'Got it':'Next';
    if(step===1){
      const demo=body.querySelector('.tutorial-demo');
      let demoIndex=0;
      const flip=()=>{const c=cards[demoIndex];demo.querySelector('.tutorial-demo-back b').textContent=c[0];demo.querySelector('.tutorial-demo-back span').textContent=c[2];demo.querySelector('.tutorial-demo-back small').textContent=c[3];demo.classList.add('is-back');demo.querySelector('.tutorial-demo-back').hidden=false;body.querySelector('#tutorialDemoStatus').textContent='Meaning shown. In learning, this also plays audio once and saves the sign to Review.'};
      const next=()=>{demoIndex=(demoIndex+1)%2;demo.querySelector('img').src=`assets/sign-${String(demoIndex+1).padStart(2,'0')}.png`;demo.querySelector('img').alt=cards[demoIndex][0]+' restaurant sign';demo.classList.remove('is-back');demo.querySelector('.tutorial-demo-back').hidden=true;body.querySelector('#tutorialDemoStatus').textContent='Next sign! Swipe right works from either side of a card.'};
      body.querySelector('.tutorial-left').onclick=flip;body.querySelector('.tutorial-right').onclick=next;
      demo.onpointerdown=e=>{if(e.isPrimary===false)return;gesture={x:e.clientX,y:e.clientY,id:e.pointerId};demo.setPointerCapture?.(e.pointerId)};
      demo.onpointerup=e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))dx<0?flip():next()};
      demo.onpointercancel=()=>{gesture=null};
    }
    if(step===2)body.querySelector('.tutorial-listen').onclick=()=>{
      stopAudio();const status=body.querySelector('#tutorialAudioStatus');
      if(window.appSettings?.muted){status.textContent='Audio is muted. Turn off Mute audio in Options to listen.';return}
      const clip=new Audio('assets/audio/sign-01.wav');audio=clip;status.textContent='Playing 분식…';
      const failed=()=>{if(audio===clip)status.textContent='Couldn’t play. Check media volume and tap Listen again.'};
      clip.onerror=failed;clip.onended=()=>{if(audio===clip){audio=null;status.textContent='Tap Listen to hear it again.'}};clip.play().catch(failed);
    };
    body.querySelector('h2').focus();
  }
  function finish(){
    stopAudio();seen=true;try{localStorage.setItem(storageKey,'done')}catch{}
    dialog.close();
    if(fromOptions){document.getElementById('optionsDialog').showModal();help.focus()}else document.querySelector('.all-deck-play').focus();
  }
  function open(options=false){
    if(dialog.open)return;
    fromOptions=options;step=0;stopVoice();cancelSwipe();
    if(options)document.getElementById('optionsDialog').close();
    dialog.showModal();render();
  }
  dialog.querySelector('.tutorial-back').onclick=()=>{if(step>0){step--;render()}};
  dialog.querySelector('.tutorial-next').onclick=()=>{if(step<steps.length-1){step++;render()}else finish()};
  dialog.querySelector('.tutorial-skip').onclick=finish;
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish()});
  dialog.addEventListener('close',stopAudio);
  const help=document.createElement('button');help.className='secondary options-guide';help.textContent='How to use';help.setAttribute('aria-haspopup','dialog');help.onclick=()=>open(true);
  document.querySelector('#optionsDialog .options-note').before(help);
  const previousGo=go;
  go=function(id){const entering=document.getElementById('welcome').classList.contains('active');previousGo(id);if(entering&&id==='home'&&!seen)open()};
  window.addEventListener('signswipe:settings',()=>{if(window.appSettings?.muted)stopAudio()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
})();
