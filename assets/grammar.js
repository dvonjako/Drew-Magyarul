(()=>{
 const lab=$('labRoot');
 lab.innerHTML=`<div class="bar" id="labModes"></div>
 <div class="numLayout"><div class="labCard">
 <small id="labLabel"></small><h2 lang="hu" id="labForm"></h2>
 <div id="labMeaning" aria-live="polite"></div>
 <div class="bar"><button id="labPlay">▶ Listen</button></div>
 <div id="labPieces"></div></div>
 <div class="labControls"><div class="bar" id="labBase"></div>
 <div class="bar" id="labChoice"></div><div class="bar" id="labExtra"></div>
 <p id="labWhy"></p><button id="labTry">Try another</button></div></div>
 <details><summary>Why do endings change?</summary><p>Back vowels include a, á, o, ó, u and ú. Front vowels include e, é, i, í, ö, ő, ü and ű. Many endings come in matching versions. Compare házban and kertben. With mixed vowels or only i or í, learn the ending with the word.</p></details>`;
 const words=study.Grammar.filter((_,i)=>i%3===0).map(r=>r[2]);
 let mode=0,noun=0,ending=0,person=0,tense=0,definite=0;
 function controls(id,items,index,select){
  const box=$(id);
  box.replaceChildren();
  items.forEach((label,i)=>{
   const b=document.createElement('button');
   b.textContent=label;
   b.setAttribute('aria-pressed',i===index);
   b.onclick=()=>{select(i);render();box.children[i].focus({preventScroll:true})};
   box.append(b);
  });
  box.hidden=!items.length;
 }
 function render(){
  stopAudio();
  controls('labModes',['Place & direction','Verb endings'],mode,i=>mode=i);
  let form,meaning,split,why;
  if(mode===0){
   controls('labBase',words,noun,i=>noun=i);
   controls('labChoice',['In','Into','Out of'],ending,i=>ending=i);
   controls('labExtra',[]);
   const [word,translation,stem,suffix]=study.Grammar[noun*3+ending];
   form=word;meaning=translation;split=stem+' + '+suffix;
   $('labLabel').textContent=['Where? · Hol?','Where to? · Hová?','Where from? · Honnan?'][ending];
   why=['Use this for a location inside something.','Use this for movement to the inside.','Use this for movement from the inside.'][ending]+
    ' '+stem+' takes the '+(noun<3?'back':'front')+'-vowel ending -'+suffix+'. Compare '+study.Grammar[((noun+3)%6)*3+ending][0]+'.';
  }else{
   controls('labBase',P,person,i=>person=i);
   controls('labChoice',['Present','Past'],tense,i=>tense=i);
   controls('labExtra',['A book','The book'],definite,i=>definite=i);
   const k=tense+definite*2;
   const v=V.findIndex(row=>row[0]==='olvasni');
   form=V[v][2][k][person];
   const info=guide[v][k][person];
   [meaning,split]=info;
   why=info[2]+' '+info[3];
   $('labLabel').textContent=P[person]+' · '+form+' '+F[v][definite];
  }
  $('labForm').textContent=form;
  $('labMeaning').textContent=meaning;
  $('labWhy').textContent=why;
  $('labPieces').textContent=split;
  $('labPlay').onclick=()=>playLines([form],$('labPlay'));
  animateIn($('labForm'),12);
 }
 $('labTry').onclick=()=>{
  if(mode){person=(person+1)%6;definite=1-definite}
  else{noun=(noun+1)%6;ending=(ending+1)%3}
  render();
 };
 render();
})();