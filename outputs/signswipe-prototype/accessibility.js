(() => {
  const exit=document.getElementById('modal');
  exit.addEventListener('cancel',event=>{event.preventDefault();closeModal()});
  exit.addEventListener('close',()=>exit.classList.remove('show'));
  exit.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const buttons=[...exit.querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  });

  // Custom list rows have the same keyboard behavior as native buttons.
  document.addEventListener('keydown',event=>{
    const row=event.target.closest('.deck[role="button"]');
    if(!row||!['Enter',' '].includes(event.key))return;
    event.preventDefault();if(!event.repeat)row.click();
  });

  const front=card.querySelector('.card-front'),back=card.querySelector('.card-back');
  function syncFaces(){const flipped=card.classList.contains('flipped');front.inert=flipped;back.inert=!flipped;front.setAttribute('aria-hidden',String(flipped));back.setAttribute('aria-hidden',String(!flipped))}
  new MutationObserver(syncFaces).observe(card,{attributes:true,attributeFilter:['class']});
  const previousRender=renderCard;
  renderCard=function(){previousRender();syncFaces()};
  const previousUnknown=unknownCard;
  unknownCard=function(){previousUnknown();syncFaces()};
  syncFaces();

  const labels={'.options-gear':'설정 열기','.options-close':'설정 닫기','.options-done':'설정 완료','.options-guide':'사용법 보기','.all-deck-play':'전체 간판 학습 시작','.back-voice':'간판 발음 다시 듣기','#learn .learn-head .icon':'학습 나가기','#resetReview':'복습 목록 초기화','#reviewStart':'복습 시작','.tutorial-skip':'사용법 건너뛰기','.tutorial-back':'이전 사용법','.tutorial-next':'다음 사용법','.tutorial-listen':'분식 발음 다시 듣기','#reviewResetDialog .secondary':'초기화 취소','#reviewResetDialog .primary':'복습 목록 초기화 확인'};
  function labelControls(){
    for(const [selector,label] of Object.entries(labels))document.querySelectorAll(selector).forEach(el=>{if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label)});
    document.querySelectorAll('.nav button').forEach(button=>{
      const target=button.getAttribute('onclick')?.match(/go\('([^']+)'\)/)?.[1];
      const label={home:'학습',all:'전체 간판',collection:'복습',quiz:'퀴즈'}[target];
      if(label)button.setAttribute('aria-label',label);
      if(button.classList.contains('on'))button.setAttribute('aria-current','page');
    });
    document.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-label',{normal:'기본 글자 크기',large:'큰 글자 크기',extra:'가장 큰 글자 크기'}[b.dataset.size]));
    document.querySelectorAll('[data-setting]').forEach(button=>{button.removeAttribute('aria-labelledby');button.setAttribute('aria-label',{dark:'다크모드',muted:'음소거',reduceMotion:'애니메이션 줄이기'}[button.dataset.setting])});
    for(const [selector,label] of Object.entries({'#quizStart':'퀴즈 시작','#quizAgain':'새 퀴즈 시작','#quizRetry':'틀린 간판 다시 풀기','#quizReview':'복습 목록 보기','.tutorial-left':'왼쪽으로 넘겨 설명 보기 연습','.tutorial-right':'오른쪽으로 넘겨 다음 간판 보기 연습'}))document.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-label',label));
    document.querySelectorAll('.quiz-advance').forEach(button=>button.setAttribute('aria-label',button.textContent==='See results'?'퀴즈 결과 보기':'다음 문제'));
    const tutorialNext=document.querySelector('.tutorial-next');
    if(tutorialNext?.textContent==='Got it')tutorialNext.setAttribute('aria-label','사용법 완료');
  }
  labelControls();
  new MutationObserver(labelControls).observe(document.querySelector('main.phone'),{childList:true,subtree:true});
  document.querySelector('main.phone').setAttribute('aria-label','한국의 간판들');
  for(const selector of ['#word','#backWord','#backExampleKo'])document.querySelector(selector).lang='ko';
})();
