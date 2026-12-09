// Remove this file, quiz.css, and their two index.html includes to remove Quiz.
(() => {
  const missions = [
    ['약국','You need medicine. Which place should you visit?',['안경','미용실']],
    ['세탁소','You need your coat cleaned. Where should you go?',['수선','마트']],
    ['미용실','You want to get your hair styled. Which place fits?',['꽃집','안경']],
    ['안경','You need a new pair of glasses. Where should you go?',['약국','문구']],
    ['부동산','You are looking for an apartment to rent. Where can you ask?',['편의점','세탁소']],
    ['꽃집','You want to buy a bouquet. Which shop should you choose?',['과일','문구']],
    ['정육점','You want to buy fresh meat to cook. Which shop should you enter?',['과일','꽃집']],
    ['문구','You need a notebook and a pen. Which shop should you visit?',['안경','수선']],
    ['김밥','You want seaweed rice rolls. Which sign should you look for?',['국밥','치킨']],
    ['국밥','You want a hot bowl of soup with rice. Which sign fits?',['김밥','빵집']],
    ['치킨','You want Korean fried chicken. Which place fits?',['국밥','일식']],
    ['카페','You want to sit down for a coffee. Which place should you choose?',['정육점','분식']],
    ['빵집','You want freshly baked bread. Which place should you visit?',['고깃집','중식']],
    ['재료소진','Which notice means the restaurant has run out of ingredients?',['영업중','정기휴일']],
    ['영업중','Which notice tells you the shop is open now?',['재료소진','정기휴일']],
    ['출구','You want to leave the station. Which sign should you follow?',['입구','환승']],
    ['환승','You need to change subway lines. Which sign should you follow?',['승강장','출구']],
    ['버스정류장','You want to catch a bus. Which sign should you find?',['택시승강장','지하철']],
    ['택시승강장','You want to wait at a taxi stand. Which sign should you find?',['버스정류장','주차장']],
    ['화장실','You need a restroom. Which sign should you look for?',['엘리베이터','주차장']],
    ['엘리베이터','You have a heavy suitcase and need a lift. Which sign fits?',['주차장','화장실']],
    ['금연','Which sign says smoking is not allowed?',['주차금지','출입금지']],
    ['출입금지','Which sign means you must not enter?',['비상구','주차금지']],
    ['비상구','You need the emergency exit. Which sign should you follow?',['출입금지','공사중']],
    ['주차금지','Which sign says you must not park here?',['주차장','금연']],
    ['분식','You want tteokbokki and other quick Korean snacks. Which sign should you look for?',['고깃집','일식']],
    ['고깃집','You want to grill meat at your table. Which restaurant should you choose?',['빵집','카페']],
    ['한식','You want Korean cuisine rather than Chinese or Japanese food. Which sign fits?',['중식','일식']],
    ['중식','You want Korean-style Chinese food, such as jajangmyeon. Which sign fits?',['한식','일식']],
    ['일식','You want Japanese food. Which sign should you look for?',['중식','한식']],
    ['편의점','You need a convenience store for a quick drink or snack. Which sign fits?',['문구','정육점']],
    ['마트','You need a supermarket to buy groceries and household supplies. Which sign fits?',['미용실','안경']],
    ['이발소','You want a traditional barbershop for a haircut. Which sign should you look for?',['세탁소','꽃집']],
    ['수선','Your bag is torn and needs repairing. Which sign should you look for?',['문구','과일']],
    ['과일','You want to buy fresh apples and oranges. Which sign should you look for?',['정육점','꽃집']],
    ['지하철','You want to find a subway station. Which sign should you look for?',['버스정류장','택시승강장']],
    ['승강장','You are inside the station and need the platform to board a train. Which sign fits?',['환승','출구']],
    ['입구','Which sign specifically marks the way into a building?',['출구','출입금지']],
    ['출입구','Which sign marks a doorway used for both entering and leaving?',['승강장','주차장']],
    ['남자','Which sign identifies the men’s restroom?',['여자','주차장']],
    ['여자','Which sign identifies the women’s restroom?',['남자','주차장']],
    ['주차장','You need a place where you can park your car. Which sign should you follow?',['주차금지','택시승강장']],
    ['공사중','Which notice says construction work is in progress?',['영업중','정기휴일']],
    ['정기휴일','Which notice says the shop closes on scheduled days?',['영업중','재료소진']]
  ].map(([word,prompt,others])=>({id:cards.findIndex(c=>c[0]===word),prompt,choices:[word,...others].map(w=>cards.findIndex(c=>c[0]===w))}));
  let round=[],position=0,answers=[],sound=null;
  const screen=document.createElement('section');screen.id='quiz';screen.className='screen';
  screen.innerHTML='<div class="top"><b style="font-size:20px">Quiz</b></div><div class="content" id="quizContent"></div><nav class="nav"></nav>';
  document.querySelector('main.phone').appendChild(screen);
  const content=screen.querySelector('.content');
  const icons={home:'⌂',all:'▦',collection:'↻',quiz:'◇'};
  const tabs=[['home','Learn'],['all','All'],['collection','Review'],['quiz','Quiz']];
  for(const [id] of tabs){const nav=document.querySelector(`#${id} .nav`);nav.innerHTML=tabs.map(([target,label])=>`<button class="${id===target?'on':''}" onclick="go('${target}')"><b aria-hidden="true">${icons[target]}</b>${label}</button>`).join('')}
  const previousGo=go;
  const previousRenderCard=renderCard;
  renderCard=function(){cancelSwipe();previousRenderCard()};
  go=function(id){cancelSwipe();if(sound){sound.pause();sound=null}if(id!=='learn')stopVoice();previousGo(id)};
  function stopSound(){if(sound){sound.pause();sound=null}}
  window.addEventListener('signswipe:settings',()=>{if(window.appSettings?.muted)stopSound()});
  function intro(){content.innerHTML='<div class="quiz-intro"><div class="quiz-symbol" aria-hidden="true">◇</div><h1>Street missions</h1><p>Find the right sign for each situation.<br>5 questions. Three photos. Your choice.</p><button class="primary" id="quizStart">Start quiz</button></div>';content.querySelector('#quizStart').onclick=()=>start(shuffled(missions).slice(0,5))}
  function start(questions){stopSound();round=questions.map(q=>({...q,options:shuffled(q.choices)}));position=0;answers=[];renderQuestion()}
  function renderQuestion(){stopSound();const q=round[position];content.scrollTop=0;content.innerHTML=`<div class="quiz-meta"><span>${position+1} / ${round.length}</span><span>Street mission</span></div><div class="quiz-meter"><span style="width:${position/round.length*100}%"></span></div><h1 class="quiz-question">${q.prompt}</h1><p class="quiz-caption">Choose the photo with the right sign.</p><div class="quiz-options">${q.options.map((id,n)=>`<button class="quiz-option" data-id="${id}" aria-label="사진 ${String.fromCharCode(65+n)}, ${cards[id][0]} 간판 선택"><img src="assets/${photoInfo(id).asset}" alt="" draggable="false"><span class="quiz-letter" aria-hidden="true">${String.fromCharCode(65+n)}</span></button>`).join('')}</div><div id="quizFeedback" role="status" aria-live="polite"></div>`;content.querySelectorAll('.quiz-option').forEach(button=>button.onclick=()=>answer(Number(button.dataset.id)))}
  function answer(selected){if(answers.length>position)return;const q=round[position],correct=selected===q.id;answers.push({question:q,correct});if(!correct)addReview(q.id);content.querySelectorAll('.quiz-option').forEach(button=>{button.disabled=true;const id=Number(button.dataset.id);if(id===q.id)button.classList.add('correct');else if(id===selected)button.classList.add('wrong')});const c=cards[q.id];const feedback=content.querySelector('#quizFeedback');feedback.innerHTML=`<div class="quiz-feedback ${correct?'':'is-wrong'}"><h2>${correct?'That’s right!':'Not quite. Here’s the right sign.'}</h2><div class="quiz-answer-word" lang="ko">${c[0]}</div><div class="quiz-answer-meaning">${c[2]}</div><p>${c[4]}</p>${correct?'':'<p>Added to Review.</p>'}<button class="quiz-listen" aria-label="간판 발음 다시 듣기">🔊 Listen</button><div class="quiz-sound-status" role="status"></div></div><button class="primary quiz-advance">${position===round.length-1?'See results':'Next question'}</button>`;feedback.querySelector('.quiz-listen').onclick=()=>listen(q.id);feedback.querySelector('.quiz-advance').onclick=()=>{position++;position<round.length?renderQuestion():results()};const reduce=window.appSettings?.reduceMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;feedback.scrollIntoView?.({behavior:reduce?'instant':'smooth',block:'nearest'})}
  function listen(id){stopSound();const status=content.querySelector('.quiz-sound-status');if(window.appSettings?.muted){status.textContent='Audio muted in Options.';return}const audio=new Audio(`assets/audio/sign-${String(id+1).padStart(2,'0')}.wav`);sound=audio;status.textContent='';const failed=()=>{if(sound===audio)status.textContent='Tap Listen to try again.'};audio.onerror=failed;audio.play().catch(failed)}
  function results(){stopSound();content.scrollTop=0;const missed=answers.filter(a=>!a.correct).map(a=>a.question);const score=answers.length-missed.length;content.innerHTML=`<div class="quiz-intro"><div class="quiz-symbol" aria-hidden="true">${missed.length?'◇':'✓'}</div><h1>${missed.length?'Keep exploring.':'Mission complete!'}</h1><div class="quiz-score">${score}<small> / ${round.length}</small></div><p>${missed.length?'Missed signs are saved in Review.':'You found every sign.'}</p>${missed.length?`<div class="quiz-result-word">${missed.map(q=>cards[q.id][0]).join(' · ')}</div>`:''}<div class="quiz-results-actions">${missed.length?'<button class="primary" id="quizRetry">Retry missed signs</button>':''}<button class="${missed.length?'secondary':'primary'}" id="quizAgain">New quiz</button><button class="quiz-restart" id="quizReview">Go to Review</button></div></div>`;if(missed.length)content.querySelector('#quizRetry').onclick=()=>start(missed);content.querySelector('#quizAgain').onclick=()=>start(shuffled(missions).slice(0,5));content.querySelector('#quizReview').onclick=()=>go('collection')}
  intro();
})();
