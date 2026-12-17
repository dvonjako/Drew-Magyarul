// Single utterance per tap. No audio or transcripts are written to storage.
let activeSpeech=null;
function cancelSpeech(){
 if(activeSpeech)activeSpeech.cancel();
}
function speechText(text){
 return text.normalize('NFC').toLocaleLowerCase('hu-HU').replace(/[\p{P}\s]+/gu,' ').trim();
}
function speechBox(id,targets=[],verb=false,longAnswer=false){
 const box=document.getElementById(id);
 const mic='<button type="button" aria-label="Dictate Hungarian" aria-pressed="false" title="Dictate Hungarian"><svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></svg></button>';
 box.innerHTML=verb?mic:`<div class="answerEntry"><input type="text" lang="hu" aria-label="Hungarian answer" placeholder="Type or dictate in Hungarian" autocomplete="off" spellcheck="false">${mic}</div><div class="answerFeedback" role="status"></div>`;
 if(longAnswer){
   const area=document.createElement('textarea');
   area.lang='hu';area.rows=5;area.spellcheck=false;
   area.setAttribute('aria-label','Hungarian response');
   box.querySelector('input').replaceWith(area);
 }
 const input=verb?document.getElementById('typed'):box.querySelector(longAnswer?'textarea':'input');
 const parent=verb?box.parentElement:box;
 if(verb)document.getElementById('verbStatus')?.remove();
 const note=document.createElement('div');
 note.className='micNote';
 if(verb)note.id='verbStatus';
 note.innerHTML='<span role="status"></span><small>Dictation may use your browser’s speech service.</small>';
 if(verb)parent.after(note);else box.append(note);
 const button=box.querySelector('button'),status=note.firstChild;
 if(!verb&&!longAnswer&&targets.length!==1){
   const submit=document.createElement('button');
   submit.textContent=targets.length?'Check wording':'Done';
   submit.disabled=true;
   const feedback=box.querySelector('.answerFeedback');
   input.addEventListener('input',()=>{submit.disabled=!input.value.trim();feedback.textContent=''});
   submit.onclick=()=>{
    cancelSpeech();
    feedback.textContent=!targets.length?'Answer ready. Edit it or finish the day.':targets.some(t=>speechText(t)===speechText(input.value))?'Matches a lesson line.':'Compare your wording with the lesson.';
   };
   input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)submit.click()});
   box.append(submit);
 }
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const fallback='Type or use your keyboard’s microphone.';
 if(!Recognition||window.isSecureContext===false){
  button.hidden=true;note.lastChild.hidden=true;
  status.textContent='Speech recognition unavailable here. '+fallback;
  return input;
 }
 button.onclick=()=>{
  if(activeSpeech?.button===button){
   activeSpeech.finish();
   return;
  }
  stopAudio();
  const start=input.selectionStart??input.value.length;
  const end=input.selectionEnd??start;
  const original=input.value;
  const icon=button.innerHTML;
  let engine;
  try{engine=new Recognition()}catch{
   status.textContent='Speech recognition unavailable. '+fallback;
   return;
  }
  engine.lang='hu-HU';
  engine.interimResults=false;
  engine.continuous=false;
  engine.maxAlternatives=1;
  let timer;
  const session={
   button,
   cancel(){close('Stopped.')},
   finish(){
    status.textContent='Finishing…';
    clearTimeout(timer);
    timer=setTimeout(()=>close('No result. Try again.'),4000);
    try{engine.stop()}catch{close('Stopped.')}
   }
  };
  activeSpeech=session;
  function close(message){
   if(activeSpeech!==session)return;
   activeSpeech=null;
   clearTimeout(timer);
   button.innerHTML=icon;button.setAttribute('aria-label','Dictate Hungarian');
   button.setAttribute('aria-pressed','false');
   status.textContent=message;
   try{engine.abort()}catch{}
  }
  const errors={
   'not-allowed':'Microphone access denied. Allow the microphone in site settings, then retry.',
   'service-not-allowed':'Speech recognition is blocked by your browser.',
   'audio-capture':'No microphone available. Check your microphone settings.',
   'language-not-supported':'Hungarian recognition is unavailable on this device.',
   'network':'Speech service unavailable. Check your connection or try another browser.',
   'no-speech':'No speech heard. Tap Speak and try again.'
  };
  engine.onerror=e=>close((errors[e.error]||'Speech recognition stopped.')+' '+fallback);
  engine.onend=()=>close('No phrase detected. Try again.');
  engine.onresult=e=>{
   if(activeSpeech!==session)return;
   const heard=e.results[0][0].transcript.trim();
   const normalized=speechText(heard);
   if(!normalized){close('No phrase detected. Try again.');return}
   if(input.value!==original){close('Your edits were kept.');return}
   const prefix=start>0&&!/\s$/.test(original.slice(0,start))?' ':'';
   const suffix=end<original.length&&!/^[\s.,!?]/.test(original.slice(end))?' ':'';
   close('');
   input.setRangeText(prefix+(verb?normalized:heard)+suffix,start,end,'end');
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.focus({preventScroll:true});
  };
  engine.onstart=()=>{if(activeSpeech===session)status.textContent='Listening for Hungarian…'};
  button.textContent='■';button.setAttribute('aria-label','Stop dictation');
  button.setAttribute('aria-pressed','true');
  status.textContent='Starting microphone…';
  timer=setTimeout(()=>close('Listening timed out. Try again.'),20000);
  try{engine.start()}catch{close('Could not start speech recognition. '+fallback)}
 };
 return input;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelSpeech()});
window.addEventListener('pagehide',cancelSpeech);