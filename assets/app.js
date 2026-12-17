const $=x=>document.getElementById(x);
// Keep one media element for the entire queue, including on mobile Safari.
const player=new Audio();
player.preload='none';
let playback=0,playingButton=null;
function stopAudio(){
 cancelSpeech();
 playback++;
 player.onended=player.onerror=null;
 player.pause();
 if(playingButton){
   playingButton.removeAttribute('aria-pressed');
   if(playingButton.id==='listenScene')playingButton.textContent='▶ Listen';
   playingButton=null;
 }
 $('voice').hidden=true;
}
function playLines(lines,button){
 const toggle=button===playingButton;
 stopAudio();
 if(toggle)return;
 const token=playback;
 playingButton=button;
 if(button.id==='listenScene')button.textContent='■ Stop';
 button.setAttribute('aria-pressed','true');
 function fail(){
   if(token!==playback)return;
   stopAudio();
   const status=$('voice');
   (button.closest('.row,.bar')||button).after(status);
   status.textContent='Audio couldn’t load. Check your connection or offline files and tap Play again.';
   status.hidden=false;
 }
 function next(i){
   if(token!==playback)return;
   if(i===lines.length){stopAudio();return}
   const key=clips[lines[i]];
   if(!key){fail();return}
   player.onended=()=>next(i+1);
   player.onerror=fail;
   player.src='./audio/'+key+'.mp3';
   player.play().catch(fail);
 }
 // Start synchronously from the tap, without a network or voice lookup first.
 next(0);
}
function playAll(button){
 playLines(data[+$('sel').value][1].slice(5).map(pair=>pair[0]),button);
}
function row(el,[hu,en]){let d=document.createElement('div');d.className='row';let b=document.createElement('b'),e=document.createElement('span'),p=document.createElement('button');b.lang='hu';b.className='hu';e.className='en';p.textContent='▶';p.ariaLabel='Play Hungarian';p.onclick=()=>playLines([hu],p);b.append(p,hu);e.textContent=en;d.append(b,e);el.append(d)}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
function remember(key,value){try{localStorage.setItem(key,value)}catch{}}
function recall(key){try{return localStorage.getItem(key)}catch{return null}}
function theme(dark){
 root.classList.toggle('dark',dark);
 $('theme').textContent=dark?'☀':'☾';
 $('theme').setAttribute('aria-pressed',dark);
}
theme((recall('look')|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark');
$('theme').onclick=()=>{
 const dark=!root.classList.contains('dark');
 const swap=()=>{theme(dark);remember('look',dark?'dark':'light')};
 if(!document.startViewTransition||reduced.matches)return swap();
 const r=$('theme').getBoundingClientRect();
 root.style.setProperty('--point',(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px');
 document.startViewTransition(swap);
};
let page='today';
function animateIn(el,dx=0){
 if(reduced.matches)return;
 el.getAnimations().forEach(a=>a.cancel());
 el.animate([{opacity:0,transform:'translate('+dx+'px,14px) scale(.985)'},{opacity:1,transform:'none'}],
 {duration:el.id==='question'?220:420,easing:'cubic-bezier(.2,.8,.2,1)'});
}
function home(){
 refreshPath();
 const records=Object.values(progress);
 const due=records.filter(x=>x.due<=Date.now()).length;
 $('due').textContent=records.length?due+' due · '+records.length+' forms tried':'60 verbs · 8 topics';
 for(const [key,id] of [['course','resume'],['read','book']]){
  const saved=recall(key);
  if(saved && data[saved]) $(id).textContent='Resume · '+data[saved][0];
 }
}
function navigate(target,unit){
 stopAudio();
 page=target;
 const id=page==='read'?'course':page;
 document.querySelectorAll('main>section').forEach(el=>el.hidden=el.id!==id);
 document.querySelectorAll('nav button').forEach(el=>{
  if(el.dataset.page===(target==='daily'?'today':['today','verbs','grammar'].includes(target)?target:'explore'))el.setAttribute('aria-current','page');
  else el.removeAttribute('aria-current');
 });
 if(id==='course'){
  const reading=page==='read';
  const start=reading?59:0;
  $('sel').replaceChildren();
  const ids=reading?data.map((_,i)=>i).slice(59):[...new Set([
    ...weeks.flatMap(w=>w.slice(2).map(scene=>scene[0]-1)),
    ...data.map((_,i)=>i).filter(i=>i<59&&i!==0&&i!==6),0,6])];
  ids.forEach(i=>$('sel').add(new Option(data[i][0],i)));
  $('sel').value=unit ?? (recall(page)|| (reading?start:7));
  if($('sel').selectedIndex<0)$('sel').selectedIndex=0;
  $('course').classList.toggle('reading',reading);
  render();
 }
 if(id==='today')home();
 if(id==='numbers')showRange(numberRange);
 if(id==='verbs'&&!staged)opt();
 window.scrollTo(0,0);
 const heading=$(id).querySelector('h1');
 heading.tabIndex=-1;heading.focus({preventScroll:true});
 animateIn($(id));
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
function mode(s){
 $('course').classList.remove('hidehu','hideen');
 if(s)$('course').classList.add(s);
 document.querySelectorAll('#course button[onclick^="mode"]').forEach((b,i)=>b.setAttribute('aria-pressed',i===['','hideen','hidehu'].indexOf(s)));
 animateIn($('lines'));
}
function turn(n){render();animateIn($('lines'),n*36);animateIn($('title'),n*18)}
function go(n){$('sel').selectedIndex+=n;turn(n)}
function render(){stopAudio();const select=$('sel');
$('prev').disabled=select.selectedIndex===0;
$('next').disabled=select.selectedIndex===select.length-1;
remember(page,select.value);
let j=+select.value,[t,a,h]=data[j];speechBox('readerMic',a.slice(5).map(x=>x[0]));$('days').textContent=(j<59?'Conversation':'Short reading');$('title').textContent=t;$('note').textContent=h;$('lines').replaceChildren();$('words').replaceChildren();a.forEach((x,i)=>row($(i<5?'words':'lines'),x))}

let a=data[0][1],b=data[1][1],c=data[2][1];
for(let [t,arr] of [['Open a present',[a[5],a[7],a[8],a[9],a[10]]],['Ask about their collection',[a[11],a[12],a[13],a[14],b[9],b[11]]],['Play a round',[b[13],c[5],c[7],c[8],c[12],c[13]]],['If they talk too fast',extraLines]]){let h=document.createElement('h2');h.textContent=t;$('sheet').append(h);arr.forEach(x=>row($('sheet'),x))}


const topics = {
  'All verbs': V.map((_,i)=>i),
  'Everyday conversations': [13,25,26,28,34,36,37,39,4,7,8,18],
  'Meals & home': [16,17,22,29,30,31,32,33,41,47,48,49],
  'Errands & plans': [0,1,2,5,14,15,20,21,27,35,40,44],
  'Games & hobbies': [3,6,12,24,37,38,55,56],
  'Work & technology': [23,50,51,52,53,54],
  'Sports & leisure': [42,43,44,45,46,59],
  'Study & research': [9,10,11,23,50,57,58],
  'Books, TV & Hungarian': [9,11,19,24,26,36,59]
};
for(const name of Object.keys(topics)) $('topic').add(new Option(name,name));
function selectTopic(){
  const ids=topics[$('topic').value];
  $('verb').replaceChildren(new Option(ids.length===V.length?'Mix all verbs':'Mix this topic',-1));
  for(const i of ids) $('verb').add(new Option(V[i][0]+' · '+V[i][1],i));
}
selectTopic();
$('topic').onchange=()=>{selectTopic();opt()};
T.forEach((t,i)=>$('tense').add(new Option(t,i)));$('verb').value='11';
let progress={},persistent=true,cur,prior,correct,alt,pool,staged=false;
try{progress=JSON.parse(localStorage.getItem('magyarulVerbs1')||'{}')}catch{persistent=false}
function save(){try{localStorage.setItem('magyarulVerbs1',JSON.stringify(progress))}catch{persistent=false}}
function opt(){let i=+$('verb').value;for(let k of [2,3])$('tense').options[k].disabled=(i>=0?[i]:topics[$('topic').value]).every(n=>V[n][2].length<4);if((i>=0?[i]:topics[$('topic').value]).every(n=>V[n][2].length<4)&&+$('tense').value>=2)$('tense').value=0;nextQ()}
function explainForm(i,k,j){
 const panel=$('explain');
 panel.replaceChildren();
 function line(tag,text){
   const node=document.createElement(tag);
   node.textContent=text;
   panel.append(node);
   return node;
 }
 if(i===undefined){
   const table=$('kind').selectedIndex===4;
   line('h3',table?'Explore a form':'What changes?');
   if(table)line('p','Tap any hidden cell to see its meaning and compare related forms.');
   else{
     line('p',T[k]+(k%2?' · The action happened earlier.':' · The action happens now or regularly.'));
     line('p',k>=2?'Look for a definite object, such as “the book”.':'Use this pattern with no object or an indefinite one, such as “a book”.');
     line('button','Explain this answer').onclick=()=>showA(false);
   }
   return;
 }
 const [meaning,split,why,reason,compare]=guide[i][k][j];
 const word=V[i][2][k][j];
 line('h3',P[j]+' · '+word).lang='hu';
 line('strong',meaning);
 line('div',split).className='breakdown';
 line('p',why);
 line('p',reason);
 line('small','Compare');
 line('div',compare).className='compare';
 const controls=line('div','');
 controls.className='bar';
 function swap(text,target){
   const button=document.createElement('button');
   button.textContent=text;
   button.onclick=()=>explainForm(i,target,j);
   controls.append(button);
 }
 swap(k%2?'See present':'See past',k^1);
 if(V[i][2].length===4)swap(k>=2?'See indefinite':'See definite',k^2);
 animateIn(panel,8);
}
Array.from($('kind').options).forEach((option,i)=>{
 const button=document.createElement('button');
 button.textContent=option.textContent;
 button.onclick=()=>{
  if($('kind').selectedIndex===i)return;
  $('kind').selectedIndex=i;
  opt();
 };
 $('exerciseOptions').append(button);
});
function nextQ(){
 Array.from($('exerciseOptions').children).forEach((button,i)=>{
  button.setAttribute('aria-pressed',i===$('kind').selectedIndex);
 });
 cancelSpeech();
 $("verbMic").replaceChildren();$("verbStatus")?.remove();
animateIn($('question'),22);
let v=+$('verb').value,k=+$('tense').value,m=$('kind').selectedIndex;
explainForm(undefined,k);
pool=[];V.forEach(([inf,en,r],i)=>{if((v<0?topics[$('topic').value].includes(i):v===i)&&r[k])P.forEach((p,j)=>pool.push([i,k,j]))});
let due=pool.filter(x=>progress[x]&&progress[x].due<=Date.now()),fresh=pool.filter(x=>!progress[x]);
$('stats').textContent=due.length+' due · '+fresh.length+' new · '+(pool.length-due.length-fresh.length)+' scheduled in this selection. '+(!persistent?'Storage unavailable. Session only.':!due.length&&!fresh.length?'Caught up! Extra practice is optional.':'')
$('grid').hidden=m!==4;$('drill').hidden=m===4;
if(m===4){let i=v<0?pool[0][0]:v;let g=$('grid');g.innerHTML='<h2>'+V[i][0]+'</h2><p>Tap a cell to reveal it. Choose a verb above to switch tables.</p>';let table=document.createElement('table');let head=table.insertRow();['Person',...T.slice(0,V[i][2].length)].forEach(t=>head.insertCell().textContent=t);P.forEach((p,j)=>{let row=table.insertRow();row.insertCell().textContent=p;V[i][2].forEach(r=>{let b=document.createElement('button');b.textContent='•••';b.ariaLabel=P[j]+' · '+T[V[i][2].indexOf(r)];
b.onclick=()=>{
 const reveal=b.textContent==='•••';
 b.textContent=reveal?r[j]:'•••';
 b.ariaLabel=reveal?P[j]+' '+r[j]:P[j]+' · '+T[V[i][2].indexOf(r)];
 if(reveal)explainForm(i,V[i][2].indexOf(r),j);
 else explainForm(undefined,k);
};row.insertCell().append(b)})});g.append(table);return}
let order=[...due,...fresh];let choices=order.filter(x=>String(x)!==prior);if(!choices.length)choices=order.length?order:pool.filter(x=>String(x)!==prior);
cur=choices[Math.floor(Math.random()*Math.min(choices.length,due.length>1?due.length:6))];let [i,_,j]=cur,[inf,en,r]=V[i],p=P[j],a=r[k][j],cue=F[i][k>>1];
correct=m===1?p:a;alt=m!==1&&k===0?({játszom:'játszok',eszem:'eszek',iszom:'iszok',alszom:'alszok',dolgozom:'dolgozok'})[a]:null;
$('label').textContent=T[k]+' · '+inf+' / '+en;
$('question').textContent=[p+' + '+inf,a+' → which pronoun?',p+' ___ '+cue,r[k^1][j]+' → '+T[k].split(' ')[0]+' ('+p+')'][m];
speechBox('verbMic',[],true);
$('typed').value='';$('typed').placeholder=m===1?'én, te, ő, mi, ti or ők':'Your answer';$('answer').textContent='';$('before').hidden=false;$('after').hidden=true;$('typed').disabled=false;staged=false
}
function showA(check){cancelSpeech();let val=speechText($('typed').value);if(check&&!val)return;let right=val===correct||val===alt;let [i,k,j]=cur;let a=V[i][2][k][j],cue=F[i][k>>1];$('answer').textContent=(check?(right?'Correct! ':'Compare your answer. '):'')+correct+(alt?' (also '+alt+')':'')+' · '+P[j]+' '+(i===0?cue+' '+a:a+' '+cue);$('before').hidden=true;$('after').hidden=false;$('typed').disabled=true;$('verbMic').replaceChildren();$('verbStatus')?.remove();staged=true;explainForm(i,k,j);animateIn($('answer'));$(check&&!right?'again':'got').focus()}
function grade(ok){if(!staged)return;prior=String(cur);let n=ok?Math.min(5,(progress[cur]?.n||0)+1):0;progress[cur]={n,due:Date.now()+[0,1,3,7,14,30][n]*86400000};save();nextQ();$('typed').focus()}
for(let id of ['verb','kind','tense'])$(id).onchange=opt;
$('again').onclick=()=>grade(false);$('got').onclick=()=>grade(true);$('check').onclick=()=>showA(true);$('reveal').onclick=()=>showA(false);
$('typed').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();showA(!!e.target.value.trim())}};
for(let c of 'áéíóöőúüű'){let b=document.createElement('button');b.textContent=c;b.onclick=()=>{let t=$('typed');if(!t.disabled){t.setRangeText(c,t.selectionStart,t.selectionEnd,'end');t.focus()}};$('marks').append(b)}
$('practiceCard').onclick=()=>{
 const pending=Object.entries(progress).filter(([,record])=>record.due<=Date.now())
   .sort((a,b)=>a[1].due-b[1].due);
 if(pending.length&&!staged){
  const [verb,tense]=pending[0][0].split(',');
  $('topic').selectedIndex=0;
  selectTopic();
  $('verb').value=verb;
  $('tense').value=tense;
  if($('kind').selectedIndex===4)$('kind').selectedIndex=0;
 }
 navigate('verbs');
};
initPath();
for(const [unit,label] of [[5,'At a café'],[15,'Making plans'],[23,'Shopping'],[24,'Directions'],[25,'Taking a train'],[44,'On the phone'],[48,'Cooking']]){
 const b=document.createElement('button');
 b.textContent=label;
 b.onclick=()=>navigate('course',unit);
 $('routes').append(b);
}
navigate('today');