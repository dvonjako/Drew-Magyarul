// Short, untimed rounds. Each board reuses the course words and recordings.
(()=>{
 const root=$('gameRoot');
 root.innerHTML=`
 <div class="bar"><button id="wordGame">Word match</button><button id="caseGame">Suffix challenge</button></div>
 <div class="studyBox">
  <div class="bar"><select id="gameTopic" aria-label="Word group"></select>
  <button id="newGame">New round</button><small id="gameScore"></small></div>
  <progress id="gameMeter" aria-label="Round progress"></progress>
  <p id="gameTask"></p><div id="gameBoard"></div>
  <p id="gameFeedback" role="status"></p>
  <div class="bar"><button id="gameListen" hidden>▶ Listen</button><button id="gameNext" class="active" hidden></button></div>
 </div>`;
 const topic=$('gameTopic'),board=$('gameBoard'),next=$('gameNext'),listen=$('gameListen');
 for(const name of ['Home','Food','Town','Greetings'])topic.add(new Option(name,name));
 let suffix=false,round,done,score;
 function button(container,label,fn){
   const b=document.createElement('button');
   b.textContent=label;
   b.onclick=()=>fn(b);
   container.append(b);
 }
 function update(){
   $('gameMeter').max=round.length;
   $('gameMeter').value=done;
   $('gameScore').textContent=suffix?score+' correct · '+done+' / '+round.length:done+' / '+round.length+' pairs · '+score+' tries';
   if(done===round.length){
     next.hidden=false;
     next.textContent='Play again';
     next.focus({preventScroll:true});
   }
 }
 function hear(word){
   listen.hidden=false;
   listen.onclick=()=>playLines([word],listen);
 }
 function match(){
   $('gameTask').textContent='Pair each Hungarian word or phrase with its English meaning. Start on either side.';
   const selected=[null,null];
   for(const side of [0,1]){
     const column=document.createElement('div');
     board.append(column);
     for(const pair of shuffle(round))button(column,pair[side],b=>{
       selected[side]?.b.setAttribute('aria-pressed','false');
       selected[side]={pair,b};
       b.setAttribute('aria-pressed','true');
       if(!side)hear(pair[0]);
       const [left,right]=selected;
       if(!left||!right)return;
       score++;
       const hit=left.pair===right.pair;
       if(hit){
         done++;
         hear(left.pair[0]);
       }
       for(const entry of selected){
         entry.b.setAttribute('aria-pressed','false');
         entry.b.disabled=hit;
         if(hit)entry.b.textContent='✓ '+entry.b.textContent;
       }
       $('gameFeedback').textContent=hit?left.pair.join(' — ')+(done===round.length?' · All matched!':''):left.pair[0]+' and “'+right.pair[1]+'” don’t match. Try another pair.';
       selected.fill(null);
       update();
     });
   }
 }
 function challenge(){
   const [word,meaning,stem,ending]=round[done];
   $('gameTask').textContent='Choose the ending that means “'+meaning+'”.';
   const title=document.createElement('h2'),options=document.createElement('div');
   title.lang='hu';
   title.textContent=stem+'…';
   options.className='bar';
   board.append(title,options);
   const endings=[...new Set(study.Grammar.map(row=>row[3]))];
   for(const choice of endings)button(options,'-'+choice,()=>{
     const hit=choice===ending;
     if(hit)score++;
     done++;
     title.textContent=word;
     for(const b of options.children){
       b.disabled=true;
       if(b.textContent==='-'+ending)b.className='active';
     }
     const harmony=['ban','ba','ból'].includes(ending)?'back':'front';
     $('gameFeedback').textContent=(hit?'Correct! ':'Look for -'+ending+'. ')+stem+' takes the '+harmony+'-vowel ending. '+word+' means “'+meaning+'”.';
     hear(word);
     next.textContent='Next →';
     next.hidden=false;
     update();
     next.focus({preventScroll:true});
   });
 }
 function draw(){
   stopAudio();
   next.hidden=listen.hidden=true;
   $('gameFeedback').textContent='';
   board.replaceChildren();
   board.className=suffix?'suffixBoard':'pairBoard';
   if(suffix)challenge();else match();
   update();
 }
 function start(){
   done=score=0;
   topic.hidden=suffix;
   $('wordGame').setAttribute('aria-pressed',!suffix);
   $('caseGame').setAttribute('aria-pressed',suffix);
   round=shuffle(suffix?study.Grammar:study[topic.value]).slice(0,suffix?6:5);
   draw();
 }
 $('wordGame').onclick=()=>{suffix=false;start()};
 $('caseGame').onclick=()=>{suffix=true;start()};
 topic.onchange=$('newGame').onclick=start;
 next.onclick=()=>{
   if(done===round.length)start();else draw();
   board.querySelector('button').focus({preventScroll:true});
 };
 start();
})();
