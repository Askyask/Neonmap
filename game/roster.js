// 2.3.33 — visible catalogue metadata; all entries have existing game effects.
// Later equipment can extend this catalogue without changing the storage format.
const itemMeta2333 = {
  scrap:   ['Металлолом','loot','common','Обычный городской хлам. Можно продать.',0],
  chip:    ['Старый чип','loot','uncommon','Электронный лом. Можно продать.',1],
  rare:    ['Редкий модуль','loot','rare','Ценный технический модуль. Можно продать.',2],
  med:     ['Аптечка','consumable','common','Восстанавливает до 5 HP бойцу в рюкзаке, бою или больнице.',3],
  drink:   ['Энергетик','consumable','common','Добавляет 3 дополнительных шага в текущем ходе.',4],
  bigmed:  ['Большая аптечка','consumable','uncommon','Восстанавливает до 15 HP бойцу в рюкзаке, бою или больнице.',5],
  repair:  ['Ремкомплект','consumable','uncommon','До +10 HP роботу в бою.',6],
  grenade: ['Граната','consumable','uncommon','Наносит 1 урон противникам в выбранной игровой области.',7],
  emp:     ['ЭМИ','consumable','rare','Оглушает вражеских роботов в бою.',8],
  stim:    ['Стимулятор','consumable','uncommon','Даёт выбранному бойцу +2 к атаке на 2 действия.',9],
  battery: ['Батарея','consumable','rare','Добавляет 2 энергии в бою, до общего предела 10.',10],
  shield:  ['Щит','consumable','rare','Поглощает следующий удар по выбранному бойцу.',11],
  antidote:['Антидот','consumable','common','Снимает яд и кислоту с выбранного бойца в бою.',12],
  pills:['Таблетки','consumable','rare','+1 атака всем наёмникам до конца боя, включая резерв.',13],
  helmet:['Каска','consumable','rare','+1 HP всем наёмникам до конца боя, включая резерв.',14],
  pistol:['Пистолет','consumable','uncommon','2 урона выбранному противнику в игре.',15],
  adrenaline:['Адреналин','consumable','epic','Возвращает погибшего наёмника с 1 HP до конца боя. После боя его гибель учитывается.',16],
  defib:['Дефибриллятор','consumable','epic','Возвращает погибшего наёмника с 1 HP. Если выживет, останется в отряде.',17],
  smoke:['Дымовая шашка','consumable','uncommon','Защищает одного бойца от прямых атак до следующего раунда.',18],
  energyshield:['Энергетический щит','consumable','rare','Поглощает суммарно до 3 единиц урона выбранному бойцу.',19],
  cocktail:['Боевой коктейль','consumable','rare','+2 атаки, −1 HP выбранному бойцу до конца боя.',20],
  joker:['Карта джокера','consumable','legendary','Автоматически расходуется, когда один наёмник должен исчезнуть навсегда; боец отправляется в больницу.',21],
  sneakers:['Кроссовки','consumable','rare','+3 шага в текущем и четырёх следующих собственных ходах. Не складываются.',22],
  leg:['Имплант ноги','implant','epic','+6 шагов с начала следующего собственного хода.',23],
  stride:['Бионические сухожилия','implant','legendary','Две клетки за один шаг. Маршрут всё равно учитывает препятствия.',24],
  neurochip:['Нейрочип','implant','rare','+10% получаемого опыта.',25],
  heart:['Искусственное сердце','implant','legendary','+1 к запасу жизней. Израсходованный заряд можно восстановить покупкой жизни, но не переустановкой.',26],
  eye:['Бионический глаз','implant','rare','+1 клетка к радиусу обзора.',27],
  luck:['Имплант удачи','implant','rare','5% шанс, что обычный ресурс при поиске станет редким.',28],
  processor:['Тактический процессор','implant','epic','+1 стартовая энергия в каждом бою.',29],
  stabilizer:['Нейростабилизатор','implant','epic','−5 процентных пунктов к шансу окончательной гибели наёмника.',30],
  detector:['Металлоискатель','implant','rare','При сборе городского лута получаешь дополнительно 15% его продажной стоимости.',31],
  casinochip:['Счастливый чип','consumable','uncommon','+5 процентных пунктов к шансу выигрыша на красном или чёрном в одной игре казино. Включается перед ставкой до 2000 кредитов.',32],
  condom:['Презерватив','consumable','common','Автоматически спасает одного наёмника от больницы при неблагоприятном исходе свидания. Не защищает от полиции.',33]
};
const rarity2333={common:'Обычный',uncommon:'Необычный',rare:'Редкий',epic:'Эпический',legendary:'Легендарный'};
const category2333={loot:'Лут',consumable:'Расходник',implant:'Имплант',other:'Предмет'};
const meta2333=k=>Object.prototype.hasOwnProperty.call(itemMeta2333,k)?itemMeta2333[k]:[Object.prototype.hasOwnProperty.call(goods,k)?goods[k].name:'Неизвестный предмет','other','common','Предмет из прежней версии игры.',-1];
function bagNode2333(parent,tag,cls,label){
  const n=document.createElement(tag);if(cls)n.className=cls;if(label!=null)n.textContent=label;if(parent)parent.append(n);return n;
}
function bagIcon2333(parent,k){
  const i=meta2333(k)[4], n=bagNode2333(parent,'span','bag2333-icon'+(i<0?' unknown':''));
  n.setAttribute('aria-hidden','true');
  if(i>=0)n.style.backgroundPosition=(i/33*100)+'% 0';
  else n.textContent='?';
  return n;
}
let bagView2333=null;
inventory=function(){
  if(!g||!mySlot||!g.started||!g[mySlot])return;
  const actor=mySlot, p=g[actor], room=ref;
  const ownTurn=g.turn===actor&&!g.battle&&!p.police&&!g.resultG&&(p.lives??10)>0;
  const sameContext=()=>mySlot===actor&&ref===room&&g?.turn===actor&&!g.battle&&!g[actor]?.police;
  if(panel!=='inventory'||bagView2333?.actor!==actor||bagView2333?.room!==room)bagView2333={actor,room,filter:'all',key:null,confirm:null};
  const view=bagView2333;
  panel='inventory';
  const root=openPanel('РЮКЗАК'), wrap=bagNode2333(root,'div','bag2333');
  const owned=bagKeys2333(p), capacity=owned.length;
  // Stable, deterministic ordering (including any retained legacy stacks).
  owned.sort((a,b)=>(meta2333(a)[4]<0?999:meta2333(a)[4])-(meta2333(b)[4]<0?999:meta2333(b)[4])||a.localeCompare(b));
  const status=bagNode2333(wrap,'div','bag2333-status');
  bagNode2333(status,'strong',capacity>=BAG_LIMIT2333?'bag2333-full':'',capacity+' / '+BAG_LIMIT2333+' ЯЧЕЕК');
  bagNode2333(status,'span','',p.cash+' ¢');
  if(p.sneakerTurns2334>0||p.sneakerBonusDay2334===g.day)bagNode2333(wrap,'p','bag2333-hint','Кроссовки: +3 шага · будущих ходов: '+(p.sneakerTurns2334||0));
  const meter=bagNode2333(wrap,'div','bag2333-meter');
  meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Заполненность рюкзака');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(BAG_LIMIT2333));meter.setAttribute('aria-valuenow',String(Math.min(capacity,BAG_LIMIT2333)));
  for(let i=0;i<BAG_LIMIT2333;i++)bagNode2333(meter,'i',i<capacity?'filled':'');
  if(capacity>=BAG_LIMIT2333)bagNode2333(wrap,'p','bag2333-warning',capacity>BAG_LIMIT2333?'Старые предметы сохранены. Освободите ячейки, чтобы брать новые виды.':'Рюкзак заполнен. Одинаковые предметы можно складывать.');
  const pending=trophyCount2336(p);
  if(pending){
    const section=bagNode2333(wrap,'section','bag2336-trophies');
    bagNode2333(section,'strong','','ТРОФЕИ НА МЕСТЕ БОЯ · '+pending);
    const location=trophyKey2336(p),here=trophyItems2336(p,location);
    bagNode2333(section,'small','bag2333-hint',here.length?'Освободи ячейку, чтобы забрать находки.':'Вернись к месту победы. Трофеи отмечены на карте в зоне обзора.');
    for(const k of here){
      const row=bagNode2333(section,'div','bag2336-trophyrow'),n=p.trophies2336[location][k];
      bagIcon2333(row,k);bagNode2333(row,'span','',''+goods[k].name+' ×'+n);
      const b=bagNode2333(row,'button','bag2333-use',canReceive2333(p,k)?'Забрать':'Рюкзак полон');
      b.type='button';b.disabled=!ownTurn||!canReceive2333(p,k);
      b.onclick=()=>{if(sameContext()){update(v=>claimTrophy2336(v,actor,location,k,n)?v:undefined);inventory();}};
    }
  }
  const equipped=implantSlots2335(p);
  const safeRemove=k=>k!=='heart'||!(p.heartCharge2335>0&&(p.lives??10)<=1);
  const gear=bagNode2333(wrap,'section','bag2333-gear');
  bagNode2333(gear,'strong','','ИМПЛАНТЫ · '+[0,1,2].filter(i=>equipped[i]).length+' / '+IMPLANT_LIMIT2333);
  const gearGrid=bagNode2333(gear,'div','bag2333-gearslots');
  for(let i=0;i<IMPLANT_LIMIT2333;i++){
    const k=equipped[i], tile=bagNode2333(gearGrid,'div','bag2333-gearcell');
    if(k){
      tile.className+=' bag2335-equipped';
      bagIcon2333(tile,k);bagNode2333(tile,'span','',meta2333(k)[0]);
      const remove=bagNode2333(tile,'button','bag2335-unequip',!safeRemove(k)?'Последняя жизнь':!canReceive2333(p,k)?'Рюкзак полон':'Снять');
      remove.type='button';remove.setAttribute('aria-label','Снять '+meta2333(k)[0]);
      remove.disabled=!ownTurn||!canReceive2333(p,k)||!safeRemove(k);
      remove.onclick=()=>{if(sameContext()){update(v=>implantChange2335(v,actor,i,null,k)?v:undefined);inventory();}};
    }
    else {bagNode2333(tile,'span','bag2333-socket','⊕');bagNode2333(tile,'span','','Свободно');}
  }
  const tabs=bagNode2333(wrap,'nav','bag2333-tabs');
  const filters={all:'Все',consumable:'Расходники',loot:'Лут',implant:'Импланты'};
  for(const [k,name] of Object.entries(filters)){
    const b=bagNode2333(tabs,'button',view.filter===k?'active':'',name);b.type='button';
    b.setAttribute('aria-pressed',String(view.filter===k));
    b.onclick=()=>{view.filter=k;view.confirm=null;inventory();};
  }
  const visible=owned.filter(k=>view.filter==='all'||meta2333(k)[1]===view.filter);
  if(!visible.includes(view.key)){view.key=visible[0]||null;view.confirm=null;}
  const grid=bagNode2333(wrap,'div','bag2333-grid');
  for(const k of visible){
    const [name,,quality]=meta2333(k), count=bagCount2333(p,k);
    const b=bagNode2333(grid,'button','bag2333-slot '+quality+(view.key===k?' selected':''));
    b.type='button';b.setAttribute('aria-label',name+', '+rarity2333[quality]+', количество '+count);
    b.setAttribute('aria-pressed',String(view.key===k));bagIcon2333(b,k);
    bagNode2333(b,'span','bag2333-name',name);
    bagNode2333(b,'span','bag2333-qty','×'+count);
    b.onclick=()=>{view.key=k;view.confirm=null;inventory();};
  }
  if(view.filter==='all')for(let i=capacity;i<BAG_LIMIT2333;i++){
    const e=bagNode2333(grid,'div','bag2333-slot empty');e.setAttribute('aria-hidden','true');bagNode2333(e,'span','','·');
  }
  else if(!visible.length)bagNode2333(grid,'p','bag2333-empty','В этой категории нет предметов.');
  if(!view.key){
    if(view.filter==='all')bagNode2333(wrap,'p','bag2333-empty','Рюкзак пуст.');
    return;
  }
  const k=view.key,count=bagCount2333(p,k),[name,category,quality,description]=meta2333(k);
  const detail=bagNode2333(wrap,'section','bag2333-detail '+quality);
  const head=bagNode2333(detail,'div','bag2333-detailhead');bagIcon2333(head,k);
  const words=bagNode2333(head,'div','');
  bagNode2333(words,'strong','',name+' ×'+count);
  bagNode2333(words,'small','bag2333-rarity',rarity2333[quality]+' · '+category2333[category]);
  bagNode2333(detail,'p','',description);
  if(Number.isFinite(goods[k]?.sell))bagNode2333(detail,'small','bag2333-sell','Продажа: '+goods[k].sell+' ¢ / шт.');
  const actions=bagNode2333(detail,'div','bag2333-actions');
  if(k==='drink'||k==='sneakers'){
    const already=k==='sneakers'&&(p.sneakerTurns2334>0||p.sneakerBonusDay2334===g.day);
    const use=bagNode2333(actions,'button','bag2333-use',k==='drink'?'Выпить':already?'Уже действуют':'Использовать');use.type='button';use.disabled=!ownTurn||already;
    use.onclick=()=>{if(sameContext())update(v=>cityItem2334(v,actor,k)?v:undefined);};
  }else if(k==='med'||k==='bigmed'){
    const records=healthRecords(p),injured=records.map((z,i)=>({z,i})).filter(({z})=>!z.until&&z.hp<types[z.k][2]);
    if(ownTurn&&injured.length){
      const select=bagNode2333(actions,'select','bag2333-target');
      select.setAttribute('aria-label','Выбрать раненого бойца');
      for(const {z,i} of injured){const opt=bagNode2333(select,'option','',types[z.k][0]+' · '+z.hp+'/'+types[z.k][2]+' HP');opt.value=String(i);}
      select.value=String(injured[0].i);
      const healBtn=bagNode2333(actions,'button','bag2333-use','Лечить');healBtn.type='button';
      healBtn.onclick=()=>{if(sameContext()){const i=Number(select.value),expected=records[i];update(v=>cityItem2334(v,actor,k,i,expected)?v:undefined);}};
    }else bagNode2333(detail,'small','bag2333-hint',ownTurn?'Нет раненых бойцов вне больницы.':'Доступно в свой ход или через меню расходников в бою.');
  }else if(k==='joker'){
    bagNode2333(detail,'small','bag2333-hint','Срабатывает автоматически при расчёте потерь.');
  }else if(k==='casinochip'){
    bagNode2333(detail,'small','bag2333-hint','Включи чип на панели ставки в казино.');
  }else if(k==='condom'){
    bagNode2333(detail,'small','bag2333-hint','Расходуется только если наёмник должен попасть в больницу.');
  }else if(category==='implant'){
    if(hasImplant2335(p,k))bagNode2333(detail,'small','bag2333-hint','Такой имплант уже установлен.');
    else{
      const select=bagNode2333(actions,'select','bag2333-target');
      select.setAttribute('aria-label','Выбрать слот импланта');
      const available=[];
      equipped.forEach((old,i)=>{
        const option=bagNode2333(select,'option','','Слот '+(i+1)+': '+(old?meta2333(old)[0]:'свободен'));
        option.value=String(i);option.disabled=!!old&&(!safeRemove(old)||!canReceive2333(p,old,k));
        if(!option.disabled)available.push(i);
      });
      const first=available.find(i=>!equipped[i])??available[0];
      if(first!=null)select.value=String(first);
      select.disabled=!ownTurn||!available.length;
      const equip=bagNode2333(actions,'button','bag2333-use','Установить');equip.type='button';
      equip.disabled=!ownTurn||!available.length;
      equip.onclick=()=>{if(sameContext()){const i=Number(select.value);if(available.includes(i)){update(v=>implantChange2335(v,actor,i,k,equipped[i])?v:undefined);inventory();}}};
      if(!available.length)bagNode2333(detail,'small','bag2333-hint','Освободите ячейку рюкзака или безопасный слот.');
      else if(!ownTurn)bagNode2333(detail,'small','bag2333-hint','Установка доступна в свой ход вне боя.');
      else bagNode2333(detail,'small','bag2333-hint','При замене старый имплант возвращается в рюкзак.');
    }
  }else if(category==='consumable'){
    bagNode2333(detail,'small','bag2333-hint','Используется через меню расходников в бою.');
  }
  if(ownTurn){
    if(view.confirm===k){
      bagNode2333(actions,'span','bag2333-confirm','Выбросить всю стопку ×'+count+'?');
      const yes=bagNode2333(actions,'button','bag2333-danger','Выбросить');yes.type='button';
      const cancel=bagNode2333(actions,'button','','Отмена');cancel.type='button';
      cancel.onclick=()=>{view.confirm=null;inventory();};
      yes.onclick=()=>{
        if(mySlot!==actor||ref!==room||g?.turn!==actor||view.confirm!==k)return;
        view.confirm=null;
        update(v=>{
          const owner=v[actor];
          if(v.turn!==actor||v.battle||owner?.police||bagCount2333(owner,k)!==count)return;
          delete owner.bag[k];
          return v;
        });
        inventory();
      };
    }else{
      const drop=bagNode2333(actions,'button','bag2333-drop','Выбросить стопку');drop.type='button';
      drop.onclick=()=>{view.confirm=k;inventory();};
    }
  }
};
const mercsBase171 = mercs;
mercs = function () {
  if (!g || !mySlot || !g.started) return;
  panel = 'mercs';
  const p = g[mySlot],
    records = healthRecords(p),
    roster = getRoster(p),
    root = openPanel('НАЁМНИКИ  (' + roster.length + '/' + cap60(p) + ')');
  root.classList.add('concept-mercs171');
  const summary = document.createElement('div');
  summary.className = 'mercs-summary171';
  summary.innerHTML = '<span>ОТРЯД ' + roster.length + ' / ' + cap60(p) + '</span><span>♥ ЖИЗНИ ГЕРОЯ ' + (p.lives ?? 10) + '</span>';
  root.append(summary);
  const layout = document.createElement('div');
  layout.className = 'mercs-layout171';
  const list = document.createElement('div');
  list.className = 'mercs-list171';
  const feature = document.createElement('article');
  feature.className = 'merc-feature171';
  layout.append(list, feature);
  root.append(layout);
  let chosen = -1;
  function showUnit(k, i, rec) {
    chosen = i;
    list.querySelectorAll('.recruit-card').forEach((b, n) => b.classList.toggle('selected', n === i));
    feature.replaceChildren();
    const src = figure96 && figure96[k] || art96 && art96[k];
    if (src) {
      const img = document.createElement('img');
      img.className = 'merc-feature-image171';
      img.src = src;
      img.alt = types[k][0];
      feature.append(img);
    }
    const title = document.createElement('h3');
    title.textContent = types[k][0].toUpperCase();
    feature.append(title);
    const role = document.createElement('p');
    role.className = 'merc-role171';
    role.textContent = humanNotes[k] || unitPassive(k);
    feature.append(role);
    const stats = [['ЗДОРОВЬЕ', rec.hp, types[k][2]], ['УРОН', types[k][1], 10], ['ЗАЩИТА', k === 'brute' ? 2 : 1, 5], ['МОБИЛЬНОСТЬ', types[k][5], 10]];
    stats.forEach(([label, value, max]) => {
      const row = document.createElement('div');
      row.className = 'merc-stat171';
      const name = document.createElement('span');
      name.textContent = label;
      const bar = document.createElement('i'),
        fill = document.createElement('b');
      fill.style.width = Math.max(8, Math.min(100, Number(value) / Math.max(1, Number(max)) * 100)) + '%';
      bar.append(fill);
      row.append(name, bar);
      feature.append(row);
    });
    const state = document.createElement('small');
    state.className = 'merc-state171';
    state.textContent = '⚡ ' + types[k][3] + ' ЭНЕРГИЯ · ГИБЕЛЕЙ ' + (rec.deaths || 0) + (rec.until ? ' · ГОСПИТАЛЬ ДО ДНЯ ' + rec.until : '');
    feature.append(state);
  }
  roster.forEach((k, i) => {
    const rec = records[i] || {
      hp: types[k][2],
      deaths: 0
    };
    unitButton(list, k, '♥ ' + Math.round(rec.hp / types[k][2] * 100) + '% · АТК ' + types[k][1], () => showUnit(k, i, rec));
    if (i === 0) showUnit(k, i, rec);
  });
  if (!roster.length) {
    const empty = document.createElement('p');
    empty.className = 'inventory-empty171';
    empty.textContent = 'Отряд пока пуст.';
    list.append(empty);
    feature.textContent = 'Найми бойцов в баре или в своём убежище.';
  }
  const footer = document.createElement('div');
  footer.className = 'mercs-footer171';
  const composition = document.createElement('span');
  composition.textContent = '👥 СОСТАВ ОТРЯДА · ' + roster.length + '/' + cap60(p);
  const hire = document.createElement('button');
  hire.type = 'button';
  hire.textContent = '＋ НАНЯТЬ';
  hire.onclick = () => {
    if (home60(g, p)) baseMenu60();else if (nearBar(p)) bar();else gameToast('Найм доступен в баре или своём убежище');
  };
  footer.append(composition, hire);
  root.append(footer);
};
const previewDiagBase171 = runControllerPreviewDiagnostics104;
runControllerPreviewDiagnostics104 = function () {
  const r = previewDiagBase171();
  const assetCount = Object.values(art96 || {}).filter(v => typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('assets/'))).length;
  r.push({
    group: 'Интерфейс концепта',
    name: 'Инвентарь: каталог и 4 фильтра',
    expected: true,
    actual: Object.keys(goods).every(k=>Object.prototype.hasOwnProperty.call(itemMeta2333,k))&&BAG_LIMIT2333===12,
    ok: Object.keys(goods).every(k=>Object.prototype.hasOwnProperty.call(itemMeta2333,k))&&BAG_LIMIT2333===12
  });
  r.push({
    group: 'Интерфейс концепта',
    name: 'Наёмники: портреты для списка бойцов',
    expected: 'не менее 40',
    actual: assetCount,
    ok: assetCount >= 40
  });
  return r;
};
// Portrait thumbnails in the live battle reserve rail.
const battleRenderConcept171 = battleRender;
battleRender = function () {
  battleRenderConcept171();
  if (!$('pad').classList.contains('fighting')) return;
  $('reserves').querySelectorAll('button').forEach(button => {
    if (button.dataset.portrait171) return;
    const k = Object.keys(types).find(key => button.textContent.startsWith(types[key][0]));
    if (!k) return;
    const label = button.textContent;
    button.replaceChildren();
    const image = document.createElement('img');
    image.src = art96[k] || '';
    image.alt = '';
    const text = document.createElement('span');
    text.textContent = label;
    button.append(image, text);
    button.dataset.portrait171 = '1';
    button.setAttribute('aria-label', label);
  });
};
;
window.modules230.add("roster");
