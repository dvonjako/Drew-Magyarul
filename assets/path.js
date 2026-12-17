// Lesson references are one-based. Each offset points at a short exchange.
const weeks = [
 ['First conversations','Greet someone, introduce yourself, say where you live and ask them to slow down.',
 [8,'Say hello','Greet a friend and ask how they are. Switch roles and answer.',5],
 [8,'Introduce yourself','Answer with your own name, then ask the other person’s name.',9],
 [9,'Where you live','Replace the example with your town or country. Say where you are now.'],
 [4,'Ask for help','Tell someone you don’t quite understand. Ask them to speak more slowly.']],
 ['A morning at home','Talk through the first hour of your day, from waking up to finding something in the kitchen.',
 [13,'Wake up','Say what time it is right now.'],
 [14,'Have breakfast','Tell someone whether you’re hungry or thirsty. Name a food you like.'],
 [6,'Order a drink','Offer a drink, decline politely and ask for something else.'],
 [15,'Find your things','Point to a real object in the room and say where it is.']],
 ['People and places','Describe a family photo, then talk about the day, the weather and what to wear.',
 [10,'Meet the family','Introduce someone from a photo. What language do they speak?'],
 [20,'Name the day','Say what day it is. Mention something happening tomorrow.'],
 [22,'Talk about weather','Look outside and describe the weather.'],
 [23,'Get dressed','Ask where an item of clothing is and say which one is yours.']],
 ['Making plans','Call a friend, check when they are free and agree on a time to go out.',
 [45,'Start a phone call','Call a friend and ask if this is a good time.'],
 [16,'Find a time','Suggest a different time to meet.'],
 [21,'Plan the weekend','Say what you’re doing this weekend and who is coming.'],
 [59,'Check the time','Ask when an event starts and repeat the time back.']],
 ['Shopping and cooking','Choose something to buy, check its price and ask for help making lunch.',
 [33,'Choose a color','Pick between two real objects. Explain which you like better.'],
 [24,'Ask the price','Ask how much something costs and give a price.'],
 [49,'Make lunch','Say what you are cooking and give someone a small task.'],
 [46,'Ask a favor','Ask for a nearby object. Point out which one you mean.']],
 ['Around town','Find the station, ask about the train and explain what you have lost.',
 [25,'Get directions','Ask a stranger for directions. Give two directions back.'],
 [26,'Catch a train','Ask when the next train leaves. Say whether you have a ticket.'],
 [47,'Whose is it?','Point to a phone or bag and ask who owns it.'],
 [48,'Report a lost item','Describe what you lost and where you last saw it.']],
 ['Telling stories','Tell someone about a trip or a day out. Give a detail about the place and what happened.',
 [28,'Talk about yesterday','Say where you were yesterday and what you did.'],
 [27,'Describe a trip','Ask whether someone has visited a city you know.'],
 [50,'Share a memory','Describe a home or street you remember. Who lived there?'],
 [57,'Tell the result','Describe a close game and say who was ahead.']],
 ['Your own voice','Talk about what you enjoy, explain an opinion and say what you would do with more time.',
 [12,'Talk about hobbies','Tell someone one thing you enjoy doing. Ask what they enjoy.'],
 [51,'Explain your goal','Explain why you want to speak Hungarian.'],
 [53,'Give an opinion','Tell someone what you liked about a film and what you would change.'],
 [54,'Imagine more time','Say what you would do with a free afternoon.']]
];
const journey = weeks.flatMap(([theme,goal,...scenes],week)=>
 [[0],[1],[0,1],[2],[3],[2,3],[0,1,2,3]].map((indices,slot)=>{
   const items=indices.map(i=>scenes[i]);
   const review=items.length>1, challenge=items.length===4;
   return {theme,week,items,review,challenge,
     title:challenge?'Speak freely':review?'Switch roles':items[0][1],
     task:challenge?goal:review?'Repeat both exchanges from memory. Now switch speakers and change one detail.':items[0][2]};
 }));
const pathKey='magyarulDaily1';
let completed=[],currentDay=0,step=0,activities=[],resume=null;
function readPath(){
 try{
   resume=JSON.parse(localStorage.getItem('dailyResume'));
   if(!Number.isInteger(resume?.day)||!journey[resume.day]||!Number.isInteger(resume.step)||resume.step<0)resume=null;
   const saved=JSON.parse(localStorage.getItem(pathKey));
   if(Array.isArray(saved))completed=journey.map((_,i)=>i).filter(i=>saved.includes(i));
 }catch{}
}
function dayTitle(i){return 'Day '+(i+1)+' · '+journey[i].title}
const levels=[
 ['Getting started','Introduce yourself and describe your morning.'],
 ['Making plans','Talk about people and arrange to meet.'],
 ['Going out','Shop, ask for directions and get around town.'],
 ['Telling stories','Share memories, opinions and plans.']
];
function showWeek(w){
 const level=Math.floor(w/2);
 $('levelMap').replaceChildren();
 levels.forEach(([title,goal],i)=>{
  const start=i*14;
  const count=completed.filter(n=>n>=start&&n<start+14).length;
  const challenges=[start+6,start+13].filter(n=>completed.includes(n)).length;
  const button=document.createElement('button');
  button.setAttribute('aria-pressed',i===level);
  const name=document.createElement('strong');
  name.textContent=(i+1)+' · '+title;
  const detail=document.createElement('span');
  detail.textContent=goal;
  const meter=document.createElement('progress');
  meter.value=count;meter.max=14;meter.setAttribute('aria-label',title);
  button.append(name,detail,meter,count+' / 14 days · '+challenges+' / 2 challenges');
  button.onclick=()=>{
   const next=journey.findIndex((_,n)=>n>=start&&n<start+14&&!completed.includes(n));
   const week=Math.floor((next<0?start:next)/7);
   $('week').value=week;
   showWeek(week);
   $('levels').open=false;
   $('week').focus({preventScroll:true});
  };
  $('levelMap').append(button);
 });
 const list=$('weekList');
 list.replaceChildren();
 $('weekGoal').textContent=weeks[w][1];
 for(let i=w*7;i<w*7+7;i++){
  const button=document.createElement('button');
  const badge=document.createElement('span');
  badge.textContent=completed.includes(i)?'✓':String(i+1).padStart(2,'0');
  button.setAttribute('aria-label',dayTitle(i)+(completed.includes(i)?', completed':''));
  const title=document.createElement('span');
  title.className='dayName';
  title.textContent=journey[i].title;
  badge.className='dayBadge';
  button.classList.toggle('done',completed.includes(i));
  button.append(badge,title);
  if(i===currentDay)button.setAttribute('aria-current','step');
  button.onclick=()=>startDay(i);
  list.append(button);
 }
}
function refreshPath(){
 const from=Number(recall('dailyNext'))||0;
 let first=journey.findIndex((_,i)=>i>=from&&!completed.includes(i));
 if(first<0)first=journey.findIndex((_,i)=>!completed.includes(i));
 currentDay=resume?.day??(first<0?0:first);
 const day=journey[currentDay];
 $('dayLabel').textContent=first<0&&!resume?'Course complete · 56 days':'Day '+(currentDay+1)+' of 56　 /　 5 min';
 $('dayTitle').textContent=first<0&&!resume?'Revisit a day':day.title;
 $('dayHint').textContent=first<0&&!resume?'Choose any session below.':day.theme;
 $('intro').textContent=resume?'Resume day '+(currentDay+1)+' →':first<0?'Replay day 1 →':'Start day '+(currentDay+1)+' →';
 $('pathProgress').value=completed.length;
 $('progressText').textContent=completed.length+' of 56 days complete';
 $('week').value=day.week;
 showWeek(day.week);
}
function activityList(day){
 const tasks=[];
 function add(scene,index,action){
   const [unit,,,start=5]=scene;
   const pairs=data[unit-1][1];
   const offset=start+index*2;
   const [ask,reply]=pairs.slice(offset,offset+2);
   tasks.push({action,ask,reply,unit});
 }
 if(!day.review){
   const scene=day.items[0];
   if(completed.includes(currentDay-1))add(journey[currentDay-1].items.at(-1),0,'warm');
   if(completed.includes(currentDay-7))add(journey[currentDay-7].items[0],1,'warm');
   add(scene,0,'model');
   add(scene,0,'reply');
   add(scene,1,'model');
   add(scene,1,'reply');
   add(scene,0,'ask');
 }else{
   for(const scene of day.items){
     add(scene,0,day.challenge?'ask':'reply');
     add(scene,1,day.challenge?'reply':'ask');
   }
 }
 tasks.push({action:'free'});
 return tasks;
}
function startDay(index,restart=false){
 currentDay=index;
 step=0;
 activities=activityList(journey[index]);
 if(!restart&&resume?.day===index&&resume.step<activities.length)step=resume.step;
 navigate('daily');
 renderStep();
}
function renderStep(){
 stopAudio();
 resume={day:currentDay,step};
 remember('dailyResume',JSON.stringify(resume));
 const day=journey[currentDay],task=activities[step],card=$('activity');
 $('dailyLabel').textContent=dayTitle(currentDay)+' · '+(step+1)+' / '+activities.length;
 $('dailyMeter').value=(step+1)/activities.length;
 card.replaceChildren();
 const {action,ask,reply}=task;
 const free=action==='free',model=action==='model',reverse=action==='ask';
 $('dailyTitle').textContent={model:'Listen and repeat',warm:'One from last time',reply:'Your turn',ask:'Switch roles',free:'Make it yours'}[action];
 const line=document.createElement('p');
 line.textContent=free?day.task:model?'Say both lines aloud. Tap a play button to hear the Hungarian.':reverse?'How would you start this exchange? Say the first line in Hungarian.':'Answer in Hungarian before checking the example.';
 card.append(line);
 const example=document.createElement('div');
 if(!free){
   if(model){row(card,ask);row(card,reply)}
   else{
     if(!reverse)row(card,ask);
     const target=reverse?ask:reply;
     const prompt=document.createElement('h2');
     prompt.textContent=target[1];
     card.append(prompt);
     row(example,target);
     if(reverse)row(example,reply);
   }
 }
 example.hidden=true;
 card.append(example);
 const entry=speechBox('dailyMic',free?[]:model?[ask[0],reply[0]]:[(reverse?ask:reply)[0]]);
 const check=$('checkStep');
 function updateCheck(){
  if(!model&&!free){check.hidden=false;example.hidden=true;$('nextStep').hidden=true}
  check.textContent=entry.value.trim()?'Check answer':'Show example';
  $('dailyMic').querySelector('.answerFeedback').textContent='';
 }
 entry.addEventListener('input',updateCheck);
 if(!model&&!free)entry.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check.click()}};
 updateCheck();
 $('backStep').disabled=step===0;
 $('checkStep').hidden=free||model;
 $('checkStep').onclick=()=>{
   cancelSpeech();
   const answer=speechText(entry.value);
   const target=speechText((reverse?ask:reply)[0]);
   $('dailyMic').querySelector('.answerFeedback').textContent=answer?(answer===target?'Matches the example.':'Compare your wording with the example below.'):'';
   example.hidden=false;
   $('dailyMic').append(example);
   $('checkStep').hidden=true;

   $('nextStep').hidden=false;
   $('nextStep').focus({preventScroll:true});
   animateIn(example);
 };
 $('nextStep').hidden=!(free||model);
 $('nextStep').textContent=free?'Finish day ✓':'Continue →';
 $('againStep').hidden=!free;
 $('sceneLink').hidden=free;
 $('sceneLink').onclick=()=>navigate('course',task.unit-1);
 animateIn(card,14);
}
function initPath(){
 readPath();
 weeks.forEach(([theme],i)=>$('week').add(new Option('Week '+(i+1)+' · '+theme,i)));
 $('week').onchange=()=>showWeek(+$('week').value);
 $('intro').onclick=()=>startDay(currentDay);
 $('backStep').onclick=()=>{step--;renderStep()};
 $('againStep').onclick=()=>startDay(currentDay,true);
 $('nextStep').onclick=()=>{
   if(step<activities.length-1){step++;renderStep();return}
   if(!completed.includes(currentDay))completed.push(currentDay);
   remember("dailyNext",currentDay+1);
   resume=null;
   try{localStorage.removeItem('dailyResume');localStorage.setItem(pathKey,JSON.stringify(completed))}
   catch{$('pathNotice').textContent='Storage unavailable. Progress lasts for this session.'}
   $('finished').textContent='Day '+(currentDay+1)+' complete. Come back tomorrow or keep going.';
   navigate('today');
 };
}
