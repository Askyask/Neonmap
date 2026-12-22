// District, then the clinic, shop and bar. Coordinates identify real doors, not repeated art.
const services234 = (() => {
  const sites=new Map();
  function add(zone,service,[x,y,title,style]){
    const key=x+','+y;
    if(sites.has(key))throw Error('Duplicate door '+key);
    sites.set(key,{zone,service,title,style,note:''});
  }
  [
    [[43,50,'Больница «Старый госпиталь»'],[29,57,'Магазин «Старая лавка»'],[55,31,'Бар «Последний рейс»',2]],
    [[179,11,'Больница института'],[192,45,'Магазин «Снабжение»'],[218,32,'Бар «Орбита»',3]],
    [[365,20,'Больница при мотеле'],[352,32,'Магазин «Караванный ряд»'],[352,11,'Бар «Кактус»',0]],
    [[69,129,'Больница «Ночная смена»'],[30,129,'Магазин «Ночной рынок»'],[53,151,'Бар «Дыра»',2]],
    [[181,129,'Больница «Гранд»'],[217,142,'Магазин «Полночь»'],[163,142,'Бар Pink Palace',1]],
    [[302,116,'Заводская больница'],[350,142,'Магазин «Склад № 8»'],[327,142,'Бар The Wrench',0]],
    [[57,213,'Районная больница'],[20,200,'Магазин «У дома»'],[42,200,'Бар «Вечерний двор»',1]],
    [[218,200,'Портовая больница'],[191,200,'Магазин «Морская лавка»'],[179,200,'Бар «Краб»',0]],
    [[341,190,'Лесная больница'],[314,222,'Магазин «У мастерской»'],[364,222,'Бар «Сторожка»',2]]
  ].forEach((row,i)=>row.forEach((spec,j)=>add(i,['hospital','shop','bar'][j],spec)));
  add(4,'casino',[191,119,'Казино «Алмаз»']);
  add(4,'premium',[205,119,'Магазин «Премиум»']);
  add(4,'blackmarket',[191,151,'Чёрный рынок «Аркада»']);
  const old={N3:'Бывший игорный зал',N18:'Медицинский архив',S8:'Санитарная станция',S12:'Чайная на крыше',D5:'Придорожная закусочная',H20:'Медицинский корпус',M0:'Администрация клиники',H4:'Пункт выдачи',N13:'Торговая галерея',A0:'Корпус старого госпиталя'};
  const symbol={hospital:['#ff83bb','✚'],shop:['#61f5d0','М'],bar:['#ffbf64','Б'],premium:['#ffe667','★'],casino:['#ff9494','♦'],blackmarket:['#e7a4ff','Ч']};
  function assign(d){
    const a=sites.get(d.x+','+d.y);
    if(a)Object.assign(d,a);
    else if(d.service!=='dungeon'){
      d.service='closed';
      if(old[d.code]){d.title=old[d.code];d.note=''}
    }
  }
  // Essentials and basic combat supplies are available in each district.
  // The central premium store offers the full catalogue, excluding scrap.
  const localStock=new Set([...lootBasic2336,'bigmed']);
  function offers(p,key){
    if(!Object.prototype.hasOwnProperty.call(goods,key)||!goods[key].buy)return false;
    if(!Number.isInteger(p?.cityX))return true;
    const kind=sites.get(p.cityX+','+p.cityY)?.service;
    return kind==='premium'||kind==='shop'&&localStock.has(key);
  }
  return {assign,symbol,offers,localStock};
})();
window.modules230.add('services');
