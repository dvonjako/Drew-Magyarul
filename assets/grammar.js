(()=>{
 const lab=$('labRoot');
 lab.innerHTML=`<div class="bar" id="labModes"></div>
 <div class="numLayout"><div class="labCard">
 <small id="labLabel"></small><h2 lang="hu" id="labForm"></h2>
 <div id="labMeaning" aria-live="polite"></div>
 <div class="bar"><button id="labPlay">▶ Listen</button></div>
 <div id="labPieces"></div><p id="labNote"></p></div>
 <div class="labControls" id="labControls">
 <label id="labSearch">Find an ending or meaning<input type="search" id="endingQuery" placeholder="Try -nak, with, or conditional"></label>
 <label id="labSelect"><span id="labSelectLabel"></span><select id="labItem"></select></label><div class="bar" id="labBase"></div>
 <div class="bar" id="labChoice"></div><div class="bar" id="labExtra"></div>
 <p id="labWhy"></p><button id="labTry">Try another</button></div></div>
 <details><summary>Why does -am mean different things?</summary>
 <p><b>Házam</b> means my house. The noun ház takes the first-person possessive ending -am. Compare könyvem (my book) and autóm (my car).</p>
 <p><b>Olvastam</b> means “I read” in the past tense. The -t marks past time and -am identifies the speaker. Compare <b>olvasom</b> (“I’m reading it”). Start with the kind of word and the pieces before the ending.</p>
 <p><b>Házamban</b> adds -ban after ownership. For more than one house, compare házak (houses), házaim (my houses) and házaimban (in my houses).</p></details>
 <details><summary>Why do endings change?</summary><p>Back vowels include a, á, o, ó, u and ú. Front vowels include e, é, i, í, ö, ő, ü and ű. Many endings come in matching versions. Compare házban and kertben. With mixed vowels or only i or í, learn the ending with the word.</p></details>`;
 const words=study.Grammar.filter((_,i)=>i%3===0).map(r=>r[2]);
 let mode=0,owner=0,plural=0,base=0,relation=0,verb=11,category=0,entry=0,noun=0,ending=0,person=0,tense=0,definite=0;
 function controls(id,items,index,select,refresh=render){
  const box=$(id);
  box.replaceChildren();
  items.forEach((label,i)=>{
   const b=document.createElement('button');
   b.textContent=label;
   b.setAttribute('aria-pressed',i===index);
   b.onclick=()=>{select(i);refresh();box.children[i].focus({preventScroll:true})};
   box.append(b);
  });
  box.hidden=!items.length;
 }
 const categories=['All','Places','Nouns','Verbs','Descriptions'];
 const picker=$('labItem'),query=$('endingQuery');
 let matches=[];
 function options(label,items,current,change){
  $('labSelectLabel').textContent=label;
  picker.replaceChildren();
  items.forEach(([name,value])=>picker.add(new Option(name,value)));
  picker.value=current;
  picker.disabled=!items.length;
  picker.onchange=()=>{change(+picker.value);render()};
 }
 query.oninput=()=>{category=0;entry=-1;render()};
 function render(){
  stopAudio();
  controls('labModes',['Ownership','Places','Verbs','Ending index'],mode,i=>mode=i);
  let form,meaning,split,why;
  $('labSearch').hidden=mode!==3;
  $('labSelect').hidden=mode===1;
  $('labNote').textContent='';
  $('labPlay').hidden=false;
  $('labTry').disabled=false;
  if(mode===0){
   options('What do you own?', ['ház · house','könyv · book','autó · car'].map((x,i)=>[x,i]),base,i=>base=i);
   controls('labBase',['My','Your','His / her','Our','Your (plural)','Their','No owner'],owner,i=>owner=i);
   controls('labChoice',['One item','Several items'],plural,i=>plural=i);
   controls('labExtra',['No case ending','In','Into','Out of','To','From'],relation,i=>relation=i);
   const [word,en,root,marker,end,original]=endings.owners[((base*2+plural)*7+owner)*6+relation];
   form=word;meaning=en;split=[root,marker,end].filter(Boolean).join(' + ');
   $('labLabel').textContent='Noun · ownership · case';
   why=owner===6?(plural?'Without an owner, use the ordinary plural ending -'+marker+'.':'This is the plain noun.'):
    'The ending -'+original+' marks '+['my','your (one listener)','his or her','our','your (several listeners)','their'][owner]+
    (plural?'. The i marks several things owned.':'. The owner can be plural even when the thing owned is singular.');
   if(original!==marker)why+=' The final vowel lengthens before the case ending.';
   if(end)why+=' Add -'+end+' last to express “'+['','in','into','out of','to','from'][relation]+'”.';
   $('labNote').textContent=relation?root+' → '+(root+original)+' → '+word:'Try adding a case ending after the noun.';
  }else if(mode===1){
   controls('labBase',words,noun,i=>noun=i);
   controls('labChoice',['In','Into','Out of'],ending,i=>ending=i);
   controls('labExtra',[]);
   const [word,translation,stem,suffix]=study.Grammar[noun*3+ending];
   form=word;meaning=translation;split=stem+' + '+suffix;
   $('labLabel').textContent=['Where? · Hol?','Where to? · Hová?','Where from? · Honnan?'][ending];
   why=['Use this for a location inside something.','Use this for movement to the inside.','Use this for movement from the inside.'][ending]+
    ' '+stem+' takes the '+(noun<3?'back':'front')+'-vowel ending -'+suffix+'. Compare '+study.Grammar[((noun+3)%6)*3+ending][0]+'.';
  }else if(mode===2){
   options('Verb',V.map(([inf,en],i)=>[inf+' · '+en,i]),verb,i=>verb=i);
   if(V[verb][2].length<4)definite=0;
   controls('labBase',P,person,i=>person=i);
   controls('labChoice',['Present','Past'],tense,i=>tense=i);
   controls('labExtra',V[verb][2].length===4?['Indefinite','Definite']:['Indefinite'],definite,i=>definite=i);
   const k=tense+definite*2;
   const v=verb;
   form=V[v][2][k][person];
   const info=guide[v][k][person];
   [meaning,split]=info;
   why=info[2]+' '+info[3];
   $('labLabel').textContent=P[person]+' · '+(v===0?'otthon '+form:form+' '+F[v][definite]);
  }else{
   controls('labBase',categories,category,i=>{category=i;entry=-1;query.value=''});
   controls('labChoice',[]);controls('labExtra',[]);
   const term=query.value.toLowerCase().trim();
   matches=[];
   endings.reference.forEach(([word,en,group,keys,parts,tip],i)=>{
    const suffixes=keys.split(' ');
    if(category&&categories[category]!==group)return;
    if(term.startsWith('-')?!suffixes.includes(term.slice(1)):![word,en,keys,tip].join(' ').toLowerCase().includes(term))return;
    matches.push([suffixes.map(x=>'-'+x).join(' / ')+' · '+en,i]);
   });
   if(!matches.some(x=>x[1]===entry))entry=matches[0]?.[1]??-1;
   options(matches.length+(matches.length===1?' ending':' endings'),matches,entry,i=>entry=i);
   if(entry<0){
    form='No match';meaning='Try a shorter search';split='-ban · -om · plural';why='Clear your search to see all groups.';
    $('labLabel').textContent='Ending index';$('labPlay').hidden=true;$('labTry').disabled=true;
   }else{
    const [word,en,group,keys,parts,tip]=endings.reference[entry];
    form=word;meaning=en;split=parts;why=tip;
    $('labLabel').textContent=group;
    $('labNote').textContent=keys.split(' ').map(x=>'-'+x).join(' · ');
   }
  }
  $('labForm').textContent=form;
  $('labMeaning').textContent=meaning;
  $('labWhy').textContent=why;
  $('labPieces').textContent=split;
  $('labPlay').onclick=()=>playLines([form],$('labPlay'));
  animateIn($('labForm'),12);
 }
 $('labTry').onclick=()=>{
  if(mode===0){owner=(owner+1)%7}
  else if(mode===3){entry=matches[(matches.findIndex(x=>x[1]===entry)+1)%matches.length][1]}
  else if(mode===2){person=(person+1)%6}
  else{noun=(noun+1)%6;ending=(ending+1)%3}
  render();
 };
// Each row pairs a worked example with a new sentence for practice.
 const courses=[
  `Nominative|No ending|Who does it?|A *diák* olvas.|The student is reading.|The subject is the person or thing the sentence says something about. Here the student does the reading. Diák stays in its dictionary form.|The teacher writes.|A _ ír.|tanár|tanárt|tanárnak
Accusative|-t · -at · -et · -ot · -öt|Whom or what?|A diák egy *könyvet* olvas.|The student is reading a book.|Ask what the student reads. The book is the direct object. Könyv needs a linking e before t. After a vowel, try autó → autót.|I see a car.|Egy _ látok.|autót|autó|autóban
Dative|-nak · -nek|To whom?|A *diáknak* adok egy könyvet.|I give the student a book.|The student receives it, so diák takes -nak. The book is what changes hands, so könyvet is accusative. Compare Péternek (to Péter) and Péterhez (to Péter’s place).|I write a letter to Péter.|_ írok egy levelet.|Péternek|Péterhez|Pétertől
Inessive|-ban · -ben|Where inside?|A *házban* vagyok.|I’m in the house.|You are already inside. Ház takes the back-vowel form -ban. Kert (garden) takes -ben. Keep the final n in writing.|The dog is in the garden.|A kutya a _ van.|kertben|kertbe|kertből
Illative|-ba · -be|Into what?|Bemegyek a *házba*.|I go into the house.|Picture crossing the doorway. The destination is inside. Compare házhoz (up to the house) and házban (inside it).|I go into the garden.|Bemegyek a _.|kertbe|kertben|kertből
Elative|-ból · -ből|Out of what?|Kijövök a *házból*.|I come out of the house.|The starting point is inside. If you start by the front door outside, use háztól instead.|I come out of the garden.|Kijövök a _.|kertből|kerttől|kertbe
Superessive|-n · -on · -en · -ön|On what?|A kulcs az *asztalon* van.|The key is on the table.|The key rests on a surface. Compare széken (on a chair) and földön (on the ground). Some places also use this pattern, like Budapesten.|The book is on the chair.|A könyv a _ van.|széken|székre|székről
Sublative|-ra · -re|Onto what?|A kulcsot az *asztalra* teszem.|I put the key on the table.|English uses “on” for both resting and arriving. Here the key moves onto the surface, so use -ra. Once there, it is az asztalon.|I put the book on the chair.|A könyvet a _ teszem.|székre|széken|székről
Delative|-ról · -ről|Off what? About what?|Leveszem a kulcsot az *asztalról*.|I take the key off the table.|The key leaves a surface. The same ending can introduce a topic. A filmről beszélünk means we’re talking about the film.|I take the coat off the chair.|Leveszem a kabátot a _.|székről|székből|székre
Adessive|-nál · -nél|At whose place? By what?|A *kapunál* várok.|I’m waiting by the gate.|Use this for a nearby landmark or someone’s place. Péternél means at Péter’s place. There is no movement toward or away from him.|I’m at Péter’s place.|_ vagyok.|Péternél|Péterhez|Péternek
Allative|-hoz · -hez · -höz|Toward whom or what?|A *kapuhoz* sétálok.|I walk up to the gate.|The gate is your destination. This says nothing about going through it. Compare Péterhez (to Péter’s place) and tükörhöz (up to the mirror).|I walk up to the mirror.|A _ sétálok.|tükörhöz|tükörnél|tükörtől
Ablative|-tól · -től|Away from whom or what?|A *kaputól* indulok.|I start from the gate.|The gate is your starting point. A person can also be the source. Pétertől means from Péter, while Péternek marks him as the recipient.|I got a letter from Péter.|_ kaptam egy levelet.|Pétertől|Péternek|Péterhez
Instrumental|-val · -vel|With whom or what?|*Busszal* megyek.|I’m going by bus.|Use this for a means of travel, a tool or a companion. After a consonant the v copies that sound. Busz + val becomes busszal. After a vowel it stays, as in autóval.|I’m going with Péter.|_ megyek.|Péterrel|Péternek|Péternél
Causal-final|-ért|For what purpose?|*Kenyérért* megyek.|I’m going to get bread.|The bread is the goal of the trip. Compare kenyérért (to get bread) with Péternek (for Péter). One names the purpose and the other names the recipient.|I’m going to get milk.|_ megyek.|Tejért|Tejnek|Tejjel
Terminative|-ig|Until when? How far?|*Ötig* dolgozom.|I work until five.|This marks the end of a stretch of time or distance. Pair it with a starting point in kilenctől ötig (from nine to five).|I walk as far as the bridge.|A _ sétálok.|hídig|hídtól|hídon
Temporal|-kor|At what time?|*Ötkor* indulok.|I leave at five.|Use -kor to pinpoint a time. It stays the same after front and back vowels. Compare ötkor (at five) with ötig (until five).|We meet at six.|_ találkozunk.|Hatkor|Hatig|Hattól
Translative|-vá · -vé|What does it become?|A jég *vízzé* válik.|The ice turns into water.|Mark the result of a change. The v copies the final consonant, so víz + vé becomes vízzé. Compare vízbe (into water), which describes a destination.|The water turns into ice.|A víz _ válik.|jéggé|jégbe|jégből
Kinds of|-féle|How many kinds?|*Kétféle* kenyeret kérek.|I’d like two kinds of bread.|This builds a new word rather than marking a noun’s role. Két kenyér counts loaves. Kétféle kenyér counts varieties. Keep the noun singular after the number.|We have three kinds of tea.|_ teánk van.|Háromféle|Háromszor|Harmadik`,
  `Infinitive|-ni|What action?|Szeretek *olvasni*.|I like to read.|Olvasni names the action. Szeretek already tells you who likes it, so the second verb can stay in its “to read” form.|I like to cook.|Szeretek _.|főzni|főzök|főztem
Present tense|-ok · -ek · -ök|Who is doing it?|*Olvasok* egy könyvet.|I’m reading a book.|Olvas + ok tells you I’m reading. You can leave out én (I). Compare olvasol (you read) and olvasunk (we read). Use this indefinite form with egy könyvet.|We are reading a book.|_ egy könyvet.|Olvasunk|Olvasok|Olvasol
Definite conjugation|-om · -em · -öm|Which object?|*Olvasom* a könyvet.|I’m reading the book.|Compare olvasok egy könyvet (I read a book). The article a in a könyvet identifies a particular book, so the verb changes to olvasom. Both objects keep the accusative -t.|I see the dog.|_ a kutyát.|Látom|Látok|Látsz
Past tense|-t · -tt|What happened?|Tegnap *olvastam*.|I read yesterday.|In olvas + t + am, -t marks the past and -am tells you the speaker did the reading. Olvastam works with both a definite and an indefinite object.|I studied yesterday.|Tegnap _.|tanultam|tanulok|tanultál
Future tense|fog + infinitive|What will happen?|Holnap *olvasni fogok*.|I’ll read tomorrow.|Fogok carries the person ending. Olvasni names the action. A time word can also make a present form refer to the future, as in Holnap olvasok.|We’ll study tomorrow.|Holnap tanulni _.|fogunk|fogok|fogsz
Conditional|-nék|What would I do?|Szívesen *olvasnék*.|I’d love to read.|Use -nék to say “I would” with an indefinite object or no object, even after back vowels. With a specific book, use olvasnám a könyvet.|I’d love to study.|Szívesen _.|tanulnék|tanulok|tanultam
Imperative|-j and variants|What should someone do?|*Olvass* lassan!|Read slowly!|A command to one person often adds -j, as in tanulj. After the s in olvas, the sounds merge into ss. For a specific object, compare Olvasd el a könyvet! (Read the book!)|Study with me!|_ velem!|Tanulj|Tanulok|Tanultam`,
  `Manner|Hogyan?|How?|A diák *gyorsan* ír.|The student writes quickly.|Gyors describes a person or thing. Gyorsan describes the writing. Many adjectives add -an or -en. Some change more, like jó (good) → jól (well).|The student sings beautifully.|A diák _ énekel.|szépen|szép|szépség
Time|Mikor?|When?|*Ma* dolgozom.|I’m working today.|Ma locates the action in time. Swap it for holnap (tomorrow) or tegnap (yesterday). For yesterday, change the verb to the past too.|I worked yesterday.|_ dolgoztam.|Tegnap|Holnap|Itt
Place|Hol? Hová? Honnan?|Where?|*Itt* vagyok.|I’m here.|Itt means here at rest. Use ide for movement toward you and innen for movement away from here. These follow the same three directions as the place cases.|Come here!|Gyere _!|ide|itt|onnan
Frequency|Milyen gyakran?|How often?|*Gyakran* olvasok.|I often read.|Gyakran tells you how often something happens. Ritkán means rarely. To count occasions, use kétszer (twice) or háromszor (three times).|I rarely cook.|_ főzök.|Ritkán|Mindig|Kétszer
Degree|Mennyire?|How much?|*Nagyon* lassan beszél.|She speaks very slowly.|Lassan describes the speaking. Nagyon strengthens lassan. It can also strengthen an adjective, as in nagyon szép (very beautiful).|The tea is too hot.|A tea _ forró.|túl|holnap|itt
Language|-ul · -ül|In what language?|*Magyarul* tanulok.|I’m learning Hungarian.|Magyar names the language or describes a Hungarian thing. Magyarul tells you the language being used. Compare angolul (in English) and németül (in German).|I speak German.|_ beszélek.|Németül|Német|Németből`
 ].map(course=>course.split('\n').map(row=>row.split('|')));
 const titles=['Noun cases','Verbs','Adverbs','Word builder'];
 const introductions=[
  'A case tells you what job a noun does in a sentence. In “The student gives Anna a book,” the student acts, Anna receives and the book changes hands. Hungarian marks those jobs on the words themselves.',
  'A verb tells you what happens. Its endings can tell you who acts, when it happens and whether the speaker has a particular object in mind.',
  'An adverb adds detail to an action, a description or another adverb. Ask what changes when you remove the highlighted word.'
 ];
 const positions=[0,0,0];
 let section=0;
 lab.insertAdjacentHTML('beforebegin',`<div class="bar" id="guideTabs"></div><div id="guideBody"></div>`);
 const body=$('guideBody');
 function showGuide(){
  stopAudio();
  const builder=section===3;
  lab.hidden=builder===false;
  body.hidden=builder;
  controls('guideTabs',titles,section,i=>section=i,showGuide);
  if(builder){render();return}
  const rows=courses[section], pos=positions[section];
  const [title,suffix,question,hu,en,reason,prompt,gap,answer,...others]=rows[pos];
  const [start,focus,end]=hu.split('*');
  const groups=section===0?{0:'Sentence roles',3:'Inside',6:'On a surface',9:'Near a landmark',12:'Other relationships',17:'Word building'}:{};
  body.innerHTML=`<p class="guideIntro">${introductions[section]}</p>
   <div class="guideGrid"><div class="labControls">
    <label>Lesson ${pos+1} of ${rows.length}<select id="guidePick">${rows.map(([name,mark],i)=>
      (groups[i]?(i?'</optgroup>':'')+'<optgroup label="'+groups[i]+'">':'')+
      '<option value="'+i+'">'+name+' · '+mark+'</option>').join('')}${section===0?'</optgroup>':''}</select></label>
    <small>${suffix}</small><h2>${title}</h2><p>${reason}</p>
    ${section===1?'<button id="guideVerb">Explore conjugations →</button>':''}
   </div><div class="labCard">
    <small>${question}</small><h2 lang="hu">${start}<strong>${focus}</strong>${end}</h2>
    <p>${en}</p><button id="guideListen">▶ Listen</button><div class="guideTest"><small>Your turn</small><p>${prompt}</p>
    <b lang="hu" id="guideGap">${gap.replace('_','_____')}</b>
    <div class="bar" id="guideAnswers" lang="hu"></div><div role="status" id="guideResult"></div><button id="answerListen" hidden>▶ Listen to answer</button></div>
   </div></div>
   <div class="bar guideSteps"><button id="guideBack" ${pos?'':'disabled'}>← Previous</button><button class="primary" id="guideNext">${pos===rows.length-1?'Start again':'Next lesson →'}</button></div>
   ${section===0?'<details><summary>Compare all nine place cases</summary><p>Pick the relationship, then the direction. Select a form to see its lesson.</p><div class="guideMap"><b>Where?</b><b>Where to?</b><b>Where from?</b></div></details><p>Further reading · <a href="https://www.hungarianreference.com/Nouns/">HungarianReference noun cases</a></p>':''}`;
  $('guideListen').onclick=()=>playLines([hu.replaceAll('*','')],$('guideListen'));
  $('answerListen').onclick=()=>playLines([gap.replace('_',answer)],$('answerListen'));
  function move(i){
   positions[section]=i;
   showGuide();
   $('guidePick').focus({preventScroll:true});
   $('guidePick').scrollIntoView({block:'nearest'});
  }
  const select=$('guidePick');
  select.value=pos;
  select.onchange=()=>move(+select.value);
  $('guideBack').onclick=()=>move(pos-1);
  $('guideNext').onclick=()=>move((pos+1)%rows.length);
  if(section===1)$('guideVerb').onclick=()=>{mode=2;section=3;showGuide();$('labItem').focus()};
  if(section===0){
   ['házban|in','házba|into','házból|out of','asztalon|on','asztalra|onto','asztalról|off','kapunál|by','kapuhoz|up to','kaputól|away from'].forEach((item,i)=>{
    const b=document.createElement('button');
    b.innerHTML=item.replace('|','<br>');
    b.onclick=()=>move(i+3);
    body.querySelector('.guideMap').append(b);
   });
  }
  others.splice(Math.floor(Math.random()*3),0,answer);
  others.forEach(word=>{
   const b=document.createElement('button');
   b.textContent=word;
   b.onclick=()=>{
    const right=word===answer;
    b.disabled=true;
    $('guideResult').textContent=right?'Correct! '+title+' · '+question:'Try again. '+question+' '+suffix;
    if(right){
     $('answerListen').hidden=false;
     $('guideGap').textContent=gap.replace('_',answer);
     for(const choice of $('guideAnswers').children)choice.disabled=true;
    }
   };
   $('guideAnswers').append(b);
  });
 }
 showGuide();
})();
