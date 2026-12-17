;(() => {
  const tips = {
    Time: 'Count toward the next hour. At 7:15, negyed nyolc means a quarter of the way to eight. Fél is half and háromnegyed is three quarters.',
    Dates: 'Say the month first, then the day. The first day is elseje. In writing, the year comes before the month and day.',
    Money: 'Ft stands for forint. Keep forint singular after a number, as in ötszáz forint. Before a noun, use két for two.',
    Greetings: 'Szia is informal. Try Jó napot when greeting someone you don’t know. Use Jó éjszakát when saying good night.',
    Home: 'Point to something in your room and name it. Then ask where it is. Hol van a kulcs? means “Where is the key?”',
    Food: 'Practice ordering with Kérek… (“I’d like…”). The item changes form when it’s the object. Víz becomes vizet in Kérek vizet.',
    Town: 'Give directions with balra (left) and jobbra (right). Say the words as you trace a familiar route.'
  };
  $('everyRoot').innerHTML = `
    <div class="bar" id="everyTopics"></div>
    <div class="everySplit">
      <div>
        <div class="everyFace">
          <small id="everyCount"></small>
          <div id="everyClock" aria-hidden="true"><i></i><i></i></div>
          <div aria-live="polite">
            <p id="everyEnglish"></p>
            <h2 id="everyWord" lang="hu"></h2>
          </div>
          <div class="bar">
            <button id="everyListen">▶　Listen</button>
            <button id="everyReveal" class="active">Show answer</button>
          </div>
        </div>
        <div class="bar">
          <button id="everyPrev" aria-label="Previous card">←</button>
          <button id="everyMode"></button>
          <button id="everyNext" aria-label="Next card">→</button>
        </div>
        <aside id="everyTip"></aside>
      </div>
      <div class="everyIndex"><small>Choose a card</small><div id="everyChoices"></div></div>
    </div>`;

  let topic, position, recallMode = false;
  function show(index) {
    stopAudio();
    position = index;
    const entries = study[topic];
    const [word, meaning] = entries[index];
    $('everyCount').textContent = topic+' · '+(index+1)+' of '+entries.length;
    $('everyEnglish').textContent = meaning;
    $('everyWord').textContent = recallMode ? '' : word;
    $('everyReveal').hidden = !recallMode;
    $('everyMode').textContent = recallMode ? 'Browse cards' : 'Practice recall';
    $('everyMode').setAttribute('aria-pressed',recallMode);
    $('everyPrev').disabled = !index;
    $('everyNext').disabled = index === entries.length-1;
    $('everyChoices').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed', i===index));
    const clock = $('everyClock');
    clock.hidden = topic !== 'Time' || !/^\d+:\d+$/.test(meaning);
    if (!clock.hidden) {
      const [h,m] = meaning.split(':').map(Number);
      clock.style.setProperty('--hour',(h*30+m/2)+'deg');
      clock.style.setProperty('--minute',(m*6)+'deg');
    }
    animateIn($('everyEnglish'));
  }

  function choose(name) {
    topic = name;
    $('everyTopics').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', b.textContent===name));
    $('everyTip').textContent = tips[name];
    $('everyChoices').replaceChildren();
    study[name].forEach(([,meaning],i)=>{
      const b=document.createElement('button');
      b.textContent=meaning;
      b.onclick=()=>show(i);
      $('everyChoices').append(b);
    });
    show(name==='Time'?2:0);
  }
  Object.keys(tips).forEach(name=>{
    const b=document.createElement('button');
    b.textContent=name;
    b.onclick=()=>choose(name);
    $('everyTopics').append(b);
  });
  $('everyMode').onclick=()=>{recallMode=!recallMode;show(position)};
  $('everyPrev').onclick=()=>show(position-1);
  $('everyNext').onclick=()=>show(position+1);
  $('everyListen').onclick=()=>playLines([study[topic][position][0]],$('everyListen'));
  $('everyReveal').onclick=()=>{
    $('everyWord').textContent=study[topic][position][0];
    $('everyReveal').hidden=true;
    animateIn($('everyWord'));
  };
  choose('Time');
})();
