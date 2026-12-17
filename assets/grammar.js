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
 <p><b>Olvastam</b> means I read in the past. The -t marks past time and -am identifies the speaker. Compare <b>olvasom</b>, I read it in the present. Start with the kind of word and the pieces before the ending.</p>
 <p><b>Házamban</b> adds -ban after ownership. For more than one house, compare házak (houses), házaim (my houses) and házaimban (in my houses).</p></details>
 <details><summary>Why do endings change?</summary><p>Back vowels include a, á, o, ó, u and ú. Front vowels include e, é, i, í, ö, ő, ü and ű. Many endings come in matching versions. Compare házban and kertben. With mixed vowels or only i or í, learn the ending with the word.</p></details>`;
 const words=study.Grammar.filter((_,i)=>i%3===0).map(r=>r[2]);
 let mode=0,owner=0,plural=0,base=0,relation=0,verb=11,category=0,entry=0,noun=0,ending=0,person=0,tense=0,definite=0;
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
   options(matches.length+' endings',matches,entry,i=>entry=i);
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
 render();
})();