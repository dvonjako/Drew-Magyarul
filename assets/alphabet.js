(() => {
 const root=$('alphaRoot');
 const letters=study.Alphabet.map(([word,meaning,note])=>{
   const [letter,tip]=note.split(' · ');
   return {letter,tip,word,meaning};
 });
 const key='magyarulAlphabet1';
 let done=new Set();
 try{done=new Set(JSON.parse(recall(key)||'[]'))}catch{}
 const groups=[
   ['Vowels','A Á E É I Í O Ó Ö Ő U Ú Ü Ű','Hold the accented vowels longer. Listen for the change in sound from a to á and e to é.'],
   ['Consonants','B C D F G H J K L M N P R S T V Z','Repeat each word with stress on its first syllable. Listen for s, which sounds like English sh.'],
   ['Letter teams','Cs Dz Dzs Gy Ly Ny Sz Ty Zs','Two or three characters can make a single letter. Find dz in the middle of bodza.'],
   ['Borrowed letters','Q W X Y','These letters appear mostly in names and borrowed words. Their pronunciation depends on the word.']
 ];
 root.innerHTML=`<div class="bar" id="alphaTabs"></div>
 <div class="alphaLayout"><div id="alphaFace"></div>
 <div id="alphaShelf"><small id="alphaCount"></small>
 <progress id="alphaProgress" aria-label="Letters practiced"></progress>
 <p id="alphaTip"></p><div id="alphaKeys"></div>
 <div class="bar"><button id="alphaQuiz">Listening practice →</button></div></div></div>`;
 const face=$('alphaFace');
 let set=[],index=0;
 function progress(){
   const count=letters.filter(x=>done.has(x.letter)).length;
   $('alphaCount').textContent=count+' of '+letters.length+' practiced';
   $('alphaProgress').max=letters.length;
   $('alphaProgress').value=count;
 }
 function mark(item){
   done.add(item.letter);
   remember(key,JSON.stringify([...done]));
   progress();
 }
 function keys(){
   $('alphaKeys').replaceChildren();
   set.forEach(({letter},i)=>{
     const b=document.createElement('button');
     b.textContent=letter+(done.has(letter)?' ✓':'');
     b.setAttribute('aria-pressed',i===index);
     b.onclick=()=>show(i);
     $('alphaKeys').append(b);
   });
 }
 function show(i){
   stopAudio();
   index=i;
   const item=set[i];
   keys();
   face.innerHTML=`<small>Listen and repeat</small>
   <div class="alphaGlyph" lang="hu">${item.letter} ${item.letter.toLowerCase()}</div>
   <h2 lang="hu">${item.word}</h2><div>${item.meaning}</div>
   <div class="bar"><button id="alphaListen">▶ Listen</button>
   <button id="alphaNext" class="active">Practiced ✓</button></div>
   <p>${item.tip}</p>`;
   $('alphaListen').onclick=()=>playLines([item.word],$('alphaListen'));
   $('alphaNext').onclick=()=>{
     mark(item);
     if(i+1<set.length)show(i+1);
     else {keys();$('alphaNext').textContent='Group end · Review again';$('alphaNext').onclick=()=>show(0)}
   };
   animateIn(face);
 }
 function quiz(){
   const queue=shuffle(set).slice(0,5);
   let score=0;
   function ask(i){
     stopAudio();
     const item=queue[i];
     face.innerHTML=`<small>Sound check · ${i+1} of ${queue.length}</small>
     <h2>Which letter is in the word?</h2>
     <div class="bar"><button id="alphaReplay">▶ Replay</button></div>
     <div class="bar" id="alphaAnswers"></div><p id="alphaFeedback" role="status"></p>
     <button id="alphaContinue" hidden></button>`;
     const replay=$('alphaReplay');
     replay.onclick=()=>playLines([item.word],replay);
     const others=set.filter(x=>!item.word.toLowerCase().includes(x.letter.toLowerCase()));
     for(const choice of shuffle([item,...shuffle(others).slice(0,3)])){
       const b=document.createElement('button');
       b.textContent=choice.letter;
       $('alphaAnswers').append(b);
       b.onclick=()=>{
         const correct=choice===item;
         if(correct){score++;mark(item);keys()}
         for(const option of $('alphaAnswers').children)option.disabled=true;
         $('alphaFeedback').textContent=(correct?'Correct! ':'Listen again. ')+item.letter+' · '+item.word+' ('+item.meaning+') · '+score+' / '+(i+1);
         const next=$('alphaContinue');
         next.hidden=false;
         next.textContent=i+1===queue.length?'Back to letters':'Next →';
         next.onclick=()=>i+1===queue.length?show(index):ask(i+1);
       };
     }
     replay.click();
   }
   ask(0);
 }
 $('alphaQuiz').onclick=quiz;
 for(const [title,labels,tip] of groups){
   const button=document.createElement('button');
   button.textContent=title;
   button.onclick=()=>{
     for(const tab of $('alphaTabs').children)tab.setAttribute('aria-pressed',tab===button);
     set=labels.split(' ').map(label=>letters.find(x=>x.letter===label));
     $('alphaTip').textContent=tip;
     show(Math.max(0,set.findIndex(x=>!done.has(x.letter))));
   };
   $('alphaTabs').append(button);
 }
 progress();
 $('alphaTabs').firstElementChild.click();
})();
