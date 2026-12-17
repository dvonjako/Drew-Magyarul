const numberRanges = [
 ['0–10',0,10],['11–20',11,20],['21–30',21,30],['31–50',31,50],
 ['51–75',51,75],['76–100',76,100],['Hundreds & beyond',200,1000000]
];
let numberRange=0,group=[],position=0,rounds=[],score=0;
const digits=n=>n.toLocaleString('en-US');
function numberButton(parent,label,action){
 const button=document.createElement('button');
 button.textContent=label;
 button.onclick=action;
 $(parent).append(button);
 return button;
}
function shuffle(items){
 const result=items.slice();
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
function showRange(index){
 numberRange=index;
 const [,start,end]=numberRanges[index];
 group=numbers.filter(([n])=>n>=start&&n<=end);
 Array.from($('ranges').children).forEach((button,i)=>button.setAttribute('aria-pressed',index===i));
 $('numActions').hidden=false;
 $('numExit').hidden=$('numAdvance').hidden=true;
 $('numResult').textContent='';
 $('numCaption').textContent='Choose a number';
 $('numList').replaceChildren();
 group.forEach(([n],i)=>numberButton('numList',digits(n),()=>showNumber(i,true)));
 showNumber(0,false);
}
function numberFace(item,hidden=false){
 const [n,word,hint]=item;
 $('numeral').textContent=hidden?'?':digits(n);
 $('numWord').textContent=hidden?'What did you hear?':word;
 $('numHint').textContent=hidden?'Choose the number you hear. Replay as often as you like.':hint;
 $('numPlay').onclick=()=>playLines([word],$('numPlay'));
 animateIn($('numeral'),10);
}
function showNumber(i,play){
 stopAudio();
 position=i;
 numberFace(group[i]);
 $('numPrompt').textContent='Say it aloud';
 $('numPrev').disabled=i===0;
 $('numNext').disabled=i===group.length-1;
 Array.from($('numList').children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
 if(play)$('numPlay').click();
}
function question(){
 stopAudio();
 const answer=rounds[position];
 numberFace(answer,true);
 $('numPrompt').textContent='Listening · '+(position+1)+' of '+rounds.length;
 $('numCaption').textContent='Pick what you heard';
 $('numAdvance').hidden=true;
 $('numResult').textContent='';
 $('numList').replaceChildren();
 const others=shuffle(group.filter(item=>item!==answer)).slice(0,3);
 for(const choice of shuffle([answer,...others])){
  numberButton('numList',digits(choice[0]),()=>{
   const right=choice===answer;
   if(right)score++;
   for(const b of $('numList').children){
    b.disabled=true;
    if(b.textContent===digits(answer[0]))b.classList.add('active');
   }
   numberFace(answer);
   const last=position===rounds.length-1;
   $('numResult').textContent=(right?'Correct! ':'You heard '+digits(answer[0])+'. ')+(last?'Final score ':'Score ')+score+' / '+(position+1);
   $('numAdvance').hidden=false;
   $('numAdvance').textContent=last?'Play again':'Next →';
   $('numAdvance').focus({preventScroll:true});
  });
 }
 $('numPlay').click();
}
$('numQuiz').onclick=()=>{
 position=score=0;
 rounds=shuffle(group).slice(0,5);
 $('numActions').hidden=true;
 $('numExit').hidden=false;
 question();
};
$('numAdvance').onclick=()=>{if(++position===rounds.length)$('numQuiz').click();else question()};
$('numExit').onclick=()=>showRange(numberRange);
$('numPrev').onclick=()=>showNumber(position-1,true);
$('numNext').onclick=()=>showNumber(position+1,true);
numberRanges.forEach(([label],index)=>numberButton('ranges',label,()=>showRange(index)));
