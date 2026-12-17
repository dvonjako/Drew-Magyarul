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
// Each unit is a seven-day cycle. Audio uses the existing scene recordings.
const extensions=`16|Arranging a visit|Szombaton délig dolgozom. Utána ráérek, de ötre haza kell érnem. Találkozzunk kettőkor a parkban!|When is the speaker free and when must they be home?|After noon, home by five.|ötre · by five / utána · afterwards|Invite a friend and agree on a time.|They can only meet at four. Suggest a shorter visit.
24|At the market|Fél kiló almát kérek és két körtét. A szőlő is szép, de ma túl drága. Kártyával fizethetek?|What stays at the market and why?|The grapes cost too much.|fél kiló · half a kilo / kártyával · by card|Order three items and ask how to pay.|The seller only takes cash. Reduce your order.
26|Catching a train|A pécsi vonat húsz percet késik. A harmadik helyett az ötödik vágányról indul. A jegyet nem kell kicserélni.|What changed and what can you keep?|A twenty-minute delay and track five instead of three. Keep the ticket.|helyett · instead of / késik · is late|Tell a visitor where to go and when.|They missed the announcement. Repeat it more simply.
48|Lost property|Tegnap a buszon hagytam a kék táskámat. A telefonom nálam van, de a kulcsom a táskában maradt. Hol érdeklődhetek?|What is missing and what is safe?|The bag and keys are missing. The phone is safe.|nálam · with me / maradt · stayed|Describe a missing item and ask for help.|The clerk has two similar bags. Give another detail.
49|Dinner for friends|Négyen leszünk vacsoránál. Éva nem eszik húst, ezért zöldséglevest főzök. Hoznál friss kenyeret?|Why this meal and what should the guest bring?|Éva avoids meat. Bring fresh bread.|ezért · so / hoznál · would you bring|Plan a meal and divide two jobs.|An extra guest arrives. Adjust the quantities.
22|A rainy weekend|Szombaton esni fog, ezért inkább múzeumba megyünk. Ha vasárnap kisüt a nap, elmegyünk a tóhoz is.|Which plan depends on sunshine?|Going to the lake on Sunday.|inkább · instead / ha · if|Offer an indoor and an outdoor plan.|The museum is closed. Find a third option.
45|Calling back|Most nem tudok beszélni, mert a villamoson vagyok. Fél hatkor leszállok. Utána visszahívlak.|Why wait and when will the call happen?|The speaker is on a tram and will call after 5:30.|fél hat · five thirty / visszahívlak · I’ll call you back|Leave a message explaining a delay.|The other person is busy then. Agree on a new time.
56|Changing reservations|Két főre foglaltam asztalt péntekre, de hárman jönnénk. Van még hely az ablak mellett? Ha nincs, jó lesz a teraszon is.|What changes and what is the backup?|Three guests instead of two. The terrace is also fine.|két főre · for two people / mellett · beside|Change a booking and confirm the details.|Only a later time is available. Accept or decline politely.
28|An unexpected day|Tegnap otthon akartam maradni, mert egész héten dolgoztam. Amikor a szomszédom szólt, hogy segítségre van szüksége, mégis átmentem hozzá. Végül együtt javítottuk meg a biciklijét, és közben sokat beszélgettünk.|What changed the plan and what came of it?|A neighbor needed help. They fixed a bike and had a long chat.|mégis · even so / közben · meanwhile|Tell a story about a plan that changed.|Explain how you would react if it happened again.
40|Choosing a career|Régebben azt hittem, hogy a fizetés a legfontosabb. A nyári munkám során viszont rájöttem, hogy sokat számít, kikkel dolgozom. Most két állás közül választok. Az egyik jobban fizet, a másik helyen többet tanulhatnék.|What shifted the speaker’s priorities?|A summer job showed how much colleagues matter.|rájöttem · I realized / viszont · however|Compare two jobs and defend a choice.|A friend values security more. Respond to their argument.
43|Recommending a story|A regény elején nehezen követtem, ki kicsoda. Mire a harmadik fejezethez értem, már nem tudtam letenni a könyvet. Bár a befejezés meglepett, a szereplők döntéseit végül megértettem.|How did the reader’s opinion change?|Initial confusion turned into fascination and understanding.|bár · although / mire · by the time|Recommend a book or film without revealing its ending.|Your friend dislikes slow openings. Suggest a compromise.
51|Learning from mistakes|Eleinte csak akkor szólaltam meg, ha biztos voltam a válaszban. Emiatt ritkán beszéltem. Most először megpróbálom más szavakkal elmondani, amit szeretnék, és csak később keresem meg a hiányzó szót a szótárban.|What strategy replaced silence?|Paraphrase first and look up the word later.|emiatt · because of this / más szavakkal · in other words|Explain a learning problem and suggest a solution.|Describe a lost umbrella without using the word esernyő.
53|Disagreeing kindly|A barátom szerint túl hosszú volt a film. Ebben egyetértek vele, de szerintem éppen a csendes jelenetek mutatták meg, mennyire magányos a főszereplő. Én inkább az első fél órát rövidíteném le.|Where do the friends agree and what would the speaker cut?|They agree about the length. The speaker would shorten the opening.|egyetértek · I agree / szerintem · in my opinion|Give a balanced opinion with a concrete example.|Someone disagrees. Acknowledge one point and defend another.
54|If time were free|Ha hetente egy nappal kevesebbet dolgoznék, szívesen tanulnék zenélni. Attól tartok azonban, hogy a szabadnapomon is a leveleimet olvasnám. Ezért előre beiratkoznék egy tanfolyamra.|What risk does enrolling reduce?|Spending the free day reading email instead of learning music.|attól tartok · I’m afraid / előre · in advance|Describe a hypothetical change, a risk and a plan.|The course is full. Offer a realistic alternative.
55|A habit that lasted|Amióta biciklivel járok munkába, reggelente korábban indulok. Az első héten folyton elfáradtam, most viszont már hiányzik a mozgás, ha busszal megyek. Csak azt bánom, hogy nem kezdtem el hamarabb.|What is the speaker’s one regret?|They wish they had started earlier.|amióta · ever since / azt bánom · I regret|Compare life before and after a change.|Your listener wants to try it. Give advice and a warning.
27|A visitor in Budapest|Egy barátom csak egy napot tölt Budapesten, és szeretné elkerülni a tömeget. Azt javasoltam neki, hogy kora reggel sétáljunk a Duna mentén, aztán üljünk be egy kis kávézóba. Ha mégis esne, a közeli kiállítást néznénk meg.|How does the plan meet the visitor’s needs?|An early walk avoids crowds. An exhibition covers rain.|azt javasoltam · I suggested / mentén · along|Plan a visit, justify your choices and describe a past trip.|The visitor cannot walk far and has a limited budget. Adapt the itinerary.`.split('\n').map(line=>line.split('|'));
const skills=['Listening','Reading','Useful phrases','Conversation','Writing','Retelling','Weekly challenge'];
for(const [i,unit] of extensions.entries()){
 const [scene,theme,text,question,key,words,goal,twist]=unit;
 const week=weeks.length;
 weeks.push([theme,goal,[+scene]]);
 const tasks=[
  'Listen without reading. Identify the situation and two details. Replay once, then check the transcript.',
  question,
  'Find both expressions in the text. Use each in a new sentence about yourself.',
  goal+' Ask a follow-up question and answer it from the other person’s perspective.',
  goal+' Write '+(i<8?'a short message of 4–6 sentences. Include a question.':'a connected email of 90–120 words. Give reasons and an example.'),
  'Read once, hide the text, then retell it '+(i<8?'in three sentences. Change one detail.':'in your own words. Add your reaction and explain why.'),
  goal+' Try this without notes. Ask a partner to respond naturally, then reveal the change.'
 ];
 tasks.forEach((task,slot)=>journey.push({theme,week,items:[[+scene]],title:skills[slot],task,unit,slot,challenge:slot===6}));
}
const stages=[
 ['A1','Foundations','Introduce yourself, ask for help and understand a slow reply.'],
 ['A2','Everyday life','Handle routine exchanges, read short notices and write messages.'],
 ['B1','Independent use','Tell connected stories, explain opinions and handle surprises.']
];
const criteria=[
 ['Pick out a name and time from slow speech.','Read a sign and explain what to do.','Ask and answer three personal questions.','Introduce yourself and describe home.','Write a short greeting with a meeting time.'],
 ['Extract a change of time or place from an announcement.','Find the price, date and conditions in a notice.','Change a booking and confirm the new details.','Describe your routine and a recent weekend.','Write a message apologizing and suggesting a new plan.'],
 ['Summarize the main points of a clear talk on a familiar subject.','Explain a writer’s reasons and reaction in an unfamiliar text.','Handle a travel problem and an unexpected follow-up without a script.','Tell a connected story and justify a decision.','Write a connected account with reasons, examples and a conclusion.']
];
function renderStage(stage){
 const map=$('levelMap');
 map.replaceChildren();
 stages.forEach(([code,title],i)=>{
  const start=i*56;
  const count=completed.filter(n=>n>=start&&n<start+56).length;
  const b=document.createElement('button');
  b.setAttribute('aria-pressed',i===stage);
  b.innerHTML=`<span class="levelMeta">${code} target<b>${count} / 56</b></span><strong>${title}</strong><progress max="56" value="${count}" aria-label="${code} days completed"></progress>`;
  b.onclick=()=>{
   const next=journey.findIndex((_,n)=>n>=start&&n<start+56&&!completed.includes(n));
   showWeek(Math.floor((next<0?start:next)/7));
   map.children[i].focus({preventScroll:true});
  };
  map.append(b);
 });
 const [code,,goal]=stages[stage];
 $('stageGoal').textContent=goal;
 $('checkpointTitle').textContent=code+' skill check';
 const checks=$('skillChecks');
 checks.replaceChildren();
 criteria[stage].forEach((text,i)=>{
  const key='canDo-'+code+i;
  const label=document.createElement('label');
  const input=document.createElement('input');
  input.type='checkbox';
  input.checked=recall(key)==='yes';
  input.onchange=()=>remember(key,input.checked?'yes':'no');
  label.append(input,text);
  checks.append(label);
 });
}
function extensionSteps(day){
 const [scene,,text,question,key,words,goal,twist]=day.unit;
 const lines=data[scene-1][1].slice(5,11);
 const advanced=day.week>=16;
 const support=[
  lines.map(([hu,en])=>hu+' — '+en).join('\n'),key,words,
  advanced?'Miért gondolod így? · Why do you think so?':'És neked? · And you?',
  advanced?'Egyrészt… másrészt… · On one hand… on the other…':'Azért…, mert… · The reason is…',
  words,twist
 ];
 return [
  {action:'independent',title:day.title,prompt:day.task,passage:[1,2,5].includes(day.slot)?text:'',audio:day.slot===0?lines.map(pair=>pair[0]):[1,2,5].includes(day.slot)?[text]:null,hint:support[day.slot]},
  {action:'independent',title:day.challenge?'Handle a change':'Try it from memory',prompt:[
    'Summarize the conversation in Hungarian. Replace one detail and say the new exchange aloud.',
    'Explain your answer in Hungarian and quote the words that helped you.',
    'Recall both expressions without looking. Turn your examples into questions.',
    twist+' Answer aloud and ask for confirmation.',
    'Rewrite your message from memory. Check the verb endings, time references and who receives each action.',
    'Tell the story again from a different point of view. Include a reason.',
    twist+' Respond without notes. Then write a short follow-up message.'
   ][day.slot]},
  {action:'independent',title:'Self-review',prompt:day.challenge?
   'Could you keep the exchange going without a script? Ask for one correction, then repeat the conversation. Review the skill checklist on Today before moving up.':
   'Say the hardest part again without help. Write one corrected sentence to review tomorrow. Mark the day complete when you can explain what it means.'}
 ];
}
function renderIndependent(day,task,card){
 $('dailyTitle').textContent=task.title;
 const p=document.createElement('p');p.textContent=task.prompt;card.append(p);
 if(task.audio){
  const b=document.createElement('button');b.textContent='▶ Listen';
  b.onclick=()=>playLines(task.audio,b);card.append(b);
 }
 if(task.passage){
  const block=document.createElement('p');block.lang='hu';block.textContent=task.passage;card.append(block);
 }
 if(task.hint){
  const d=document.createElement('details'),summary=document.createElement('summary'),note=document.createElement('p');
  summary.textContent=['Check transcript','Check meaning','Phrase guide','Question starter','Writing help','Phrase guide','Reveal change'][day.slot];
  note.textContent=task.hint;note.style.whiteSpace='pre-line';d.append(summary,note);card.append(d);
  if([2,3,4,5].includes(day.slot)){
   for(const pair of task.hint.split(' / ')){
    const hu=pair.split(' · ')[0];
    const listen=document.createElement('button');
    listen.textContent='▶ '+hu;
    listen.lang='hu';
    listen.onclick=()=>playLines([hu],listen);
    d.append(listen);
   }
  }
 }
 const field=speechBox('dailyMic',[],false,true);
 field.value=task.draft||'';
 field.addEventListener('input',()=>{task.draft=field.value});
 field.placeholder='Speak or write in Hungarian. Copy your notes before leaving the lesson.';
 $('backStep').disabled=step===0;
 $('checkStep').hidden=true;
 $('nextStep').hidden=false;
 $('nextStep').textContent=step===activities.length-1?'Finish day ✓':'Continue →';
 $('againStep').hidden=step!==activities.length-1;
 $('sceneLink').hidden=true;
}
function showWarmup(day){
 const [unit,,,offset=5]=day.items[0];
 const lines=data[unit-1][1].slice(offset,offset+4);
 let index=0;
 function update(delta){
  if(delta)stopAudio();
  index=(index+delta+lines.length)%lines.length;
  const [hu,en]=lines[index];
  $('phraseHu').textContent=hu;
  $('phraseEn').textContent=en;
  $('phraseCount').textContent=(index+1)+' / '+lines.length;
  $('phrasePlay').onclick=()=>playLines([hu],$('phrasePlay'));
  if(delta)animateIn($('phraseHu'),8);
 }
 $('phrasePrev').onclick=()=>update(-1);
 $('phraseNext').onclick=()=>update(1);
 update(0);
}
function showWeek(w){
 const stage=Math.floor(w/8);
 renderStage(stage);
 $('weekChoices').replaceChildren();
 for(let i=stage*8;i<stage*8+8;i++){
  const button=document.createElement('button');
  button.setAttribute('aria-pressed',i===w);
  button.innerHTML=`<span>Week ${i%8+1}</span> ${weeks[i][0]}`;
  button.onclick=()=>{
   showWeek(i);
   $('weekChoices').children[i%8].focus({preventScroll:true});
  };
  $('weekChoices').append(button);
 }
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
 const stage=Math.floor(day.week/8);
 $('dayLabel').textContent=first<0&&!resume?'Path complete · 168 days':stages[stage][0]+' · Day '+(currentDay+1)+' / '+journey.length+' · '+[5,20,30][stage]+' min';
 $('pathProgress').max=journey.length;
 $('dayTitle').textContent=first<0&&!resume?'Revisit a day':day.unit?day.theme:day.title;
 $('dayHint').textContent=first<0&&!resume?'Choose any session below.':day.unit?day.title+' · '+weeks[day.week][1]:day.task;
 $('intro').textContent=resume?'Resume day '+(currentDay+1)+' →':first<0?'Replay day 1 →':'Start day '+(currentDay+1)+' →';
 $('pathProgress').value=completed.length;
 $('progressText').textContent=completed.length+' of '+journey.length+' days complete';
 showWarmup(day);
 showWeek(day.week);
}
function activityList(day){
 if(day.unit)return extensionSteps(day);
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
 if(day.unit)return renderIndependent(day,task,card);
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
 $('locateDay').onclick=()=>{
  showWeek(journey[currentDay].week);
  $('weekList').children[currentDay%7].focus();
 };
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
   const finishedStage=Math.floor(currentDay/56);
   const stageDone=completed.filter(n=>Math.floor(n/56)===finishedStage).length===56;
   $('finished').textContent=stageDone?'Stage finished. Review the skill check below and retry anything that still needs support.':'Day '+(currentDay+1)+' complete. Come back tomorrow or keep going.';
   navigate('today');
   $('stageReview').open=stageDone;
   if(stageDone)showWeek(finishedStage*8+7);
 };
}
