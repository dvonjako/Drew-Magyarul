const $=x=>document.getElementById(x);
let voice=null;
function voices(){voice=window.speechSynthesis?.getVoices().find(v=>/^hu(-|_|$)/i.test(v.lang));$('voice').textContent=voice?'Audio • '+voice.name:'Audio needs a Hungarian speech voice in this browser. All text works offline.'}
if(window.speechSynthesis){speechSynthesis.onvoiceschanged=voices}voices()
function stopAudio(){window.speechSynthesis?.cancel()}
function speak(s){if(!voice){$('voice').scrollIntoView();return}let a=new SpeechSynthesisUtterance(s);a.lang='hu-HU';a.voice=voice;a.rate=.86;speechSynthesis.speak(a)}
function playAll(){stopAudio();data[$('sel').selectedIndex][1].slice(5).forEach(x=>speak(x[0]))}
function row(el,[hu,en]){let d=document.createElement('div');d.className='row';let b=document.createElement('b'),e=document.createElement('span'),p=document.createElement('button');b.lang='hu';b.className='hu';e.className='en';p.textContent='▶';p.ariaLabel='Play Hungarian';p.onclick=()=>{stopAudio();speak(hu)};b.append(p,hu);e.textContent=en;d.append(b,e);el.append(d)}
function show(q){$('verbs').hidden=true;$('openverbs').classList.remove('active');stopAudio();$('xmas').hidden=!q;$('course').hidden=q;$('quick').classList.toggle('active',q);$('lesson').classList.toggle('active',!q)}
function mode(s){$('course').className=s}
function go(n){let s=$('sel');s.selectedIndex=Math.min(72,Math.max(0,s.selectedIndex+n));render()}
function render(){stopAudio();let j=$('sel').selectedIndex,[t,a,h]=data[j];$('days').textContent='Days '+(j*5+1)+'–'+(j*5+5)+'  /  '+(j<59?'Conversation':'Short reading');$('title').textContent=t;$('note').textContent=h;$('lines').replaceChildren();$('words').replaceChildren();a.forEach((x,i)=>row($(i<5?'words':'lines'),x))}
data.forEach(([t],i)=>$('sel').add(new Option((i+1)+' · '+t,i)))
let a=data[0][1],b=data[1][1],c=data[2][1];
for(let [t,arr] of [['Open a present',[a[5],a[7],a[8],a[9],a[10]]],['Ask about their collection',[a[11],a[12],a[13],a[14],b[9],b[11]]],['Play a round',[b[13],c[5],c[7],c[8],c[12],c[13]]],['If they talk too fast',[['Egy kicsit lassabban, kérlek!','A little slower, please!'],['Mit jelent az, hogy „ritka”?','What does “rare” mean?'],['Megmutatod még egyszer?','Will you show me one more time?']]]]){let h=document.createElement('h2');h.textContent=t;$('sheet').append(h);arr.forEach(x=>row($('sheet'),x))}
render();show(true)

const topics = {
  'All verbs': V.map((_,i)=>i),
  'Talking with family': [13,25,26,28,34,36,37,39,4,7,8,18],
  'Meals & home': [16,17,22,29,30,31,32,33,41,47,48,49],
  'Errands & plans': [0,1,2,5,14,15,20,21,27,35,40,44],
  'Pokémon & tabletop games': [3,6,12,24,37,38,55,56],
  'Godot & programming': [23,50,51,52,53,54],
  'Exercise & soccer': [42,43,44,45,46,59],
  'Thesis & lab': [9,10,11,23,50,57,58],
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
T.forEach((t,i)=>$('tense').add(new Option(t,i)));$('verb').value='3';
let progress={},persistent=true,cur,prior,correct,alt,pool,staged=false;
try{progress=JSON.parse(localStorage.getItem('magyarulVerbs1')||'{}')}catch{persistent=false}
function save(){try{localStorage.setItem('magyarulVerbs1',JSON.stringify(progress))}catch{persistent=false}}
function opt(){let i=+$('verb').value;for(let k of [2,3])$('tense').options[k].disabled=(i>=0?[i]:topics[$('topic').value]).every(n=>V[n][2].length<4);if((i>=0?[i]:topics[$('topic').value]).every(n=>V[n][2].length<4)&&+$('tense').value>=2)$('tense').value=0;nextQ()}
function nextQ(){
let v=+$('verb').value,k=+$('tense').value,m=$('kind').selectedIndex;
pool=[];V.forEach(([inf,en,r],i)=>{if((v<0?topics[$('topic').value].includes(i):v===i)&&r[k])P.forEach((p,j)=>pool.push([i,k,j]))});
let due=pool.filter(x=>progress[x]&&progress[x].due<=Date.now()),fresh=pool.filter(x=>!progress[x]);
$('stats').textContent=due.length+' due · '+fresh.length+' new · '+(pool.length-due.length-fresh.length)+' scheduled in this selection. '+(!persistent?'Storage unavailable. Session only.':!due.length&&!fresh.length?'Caught up! Extra practice is optional.':'')
$('grid').hidden=m!==4;$('drill').hidden=m===4;
if(m===4){let i=v<0?pool[0][0]:v;let g=$('grid');g.innerHTML='<h2>'+V[i][0]+'</h2><p>Tap a cell to reveal it. Choose a verb above to switch tables.</p>';let table=document.createElement('table');let head=table.insertRow();['Person',...T.slice(0,V[i][2].length)].forEach(t=>head.insertCell().textContent=t);P.forEach((p,j)=>{let row=table.insertRow();row.insertCell().textContent=p;V[i][2].forEach(r=>{let b=document.createElement('button');b.textContent='•••';b.onclick=()=>b.textContent=b.textContent==='•••'?r[j]:'•••';row.insertCell().append(b)})});g.append(table);return}
let order=[...due,...fresh];let choices=order.filter(x=>String(x)!==prior);if(!choices.length)choices=order.length?order:pool.filter(x=>String(x)!==prior);
cur=choices[Math.floor(Math.random()*Math.min(choices.length,due.length>1?due.length:6))];let [i,_,j]=cur,[inf,en,r]=V[i],p=P[j],a=r[k][j],cue=F[i][k>>1];
correct=m===1?p:a;alt=m!==1&&k===0?({játszom:'játszok',eszem:'eszek',iszom:'iszok',alszom:'alszok',dolgozom:'dolgozok'})[a]:null;
$('label').textContent=T[k]+' · '+inf+' / '+en;
$('question').textContent=[p+' + '+inf,a+' → which pronoun?',p+' ___ '+cue,r[k^1][j]+' → '+T[k].split(' ')[0]+' ('+p+')'][m];
$('typed').value='';$('typed').placeholder=m===1?'én, te, ő, mi, ti or ők':'Type or answer aloud';$('answer').textContent='';$('before').hidden=false;$('after').hidden=true;$('typed').disabled=false;staged=false
}
function showA(check){let val=$('typed').value.trim().toLowerCase().normalize('NFC');if(check&&!val)return;let right=val===correct||val===alt;let [i,k,j]=cur;let a=V[i][2][k][j],cue=F[i][k>>1];$('answer').textContent=(check?(right?'Correct! ':'Compare your answer. '):'')+correct+(alt?' (also '+alt+')':'')+' · '+P[j]+' '+(i===0?cue+' '+a:a+' '+cue);$('before').hidden=true;$('after').hidden=false;$('typed').disabled=true;staged=true;$(check&&!right?'again':'got').focus()}
function grade(ok){if(!staged)return;prior=String(cur);let n=ok?Math.min(5,(progress[cur]?.n||0)+1):0;progress[cur]={n,due:Date.now()+[0,1,3,7,14,30][n]*86400000};save();nextQ();$('typed').focus()}
for(let id of ['verb','kind','tense'])$(id).onchange=opt;
$('again').onclick=()=>grade(false);$('got').onclick=()=>grade(true);$('check').onclick=()=>showA(true);$('reveal').onclick=()=>showA(false);
$('typed').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();showA(!!e.target.value.trim())}};
for(let c of 'áéíóöőúüű'){let b=document.createElement('button');b.textContent=c;b.onclick=()=>{let t=$('typed');if(!t.disabled){t.setRangeText(c,t.selectionStart,t.selectionEnd,'end');t.focus()}};$('marks').append(b)}
$('openverbs').onclick=()=>{show(false);$('lesson').classList.remove('active');$('course').hidden=true;$('verbs').hidden=false;$('openverbs').classList.add('active');opt()};opt();
