// Single fixed police combat type, not part of recruitable mercenaries.
types.policeofficer=['Полицейский',4,8,3,3,5,1];
humanNotes.policeofficer='Подкрепление: 10% при гибели вызвать 2 полицейских (до 15 на поле)';
art96.policeofficer='game/media/barks/police.webp';
figure96.policeofficer='game/media/police/frame-01.webp';
hdBAnim.policeofficer={idle:[232701,232702,232703,232704],walk:[232705,232706,232707,232708],attack:[232709,232710,232711,232712],hit:[232713,232714,232715,232716],death:[232717,232718,232719,232720]};
for(let i=1;i<=20;i++)hdBExtra[232700+i]='game/media/police/frame-'+String(i).padStart(2,'0')+'.webp';
// A battle's random instance token plus unique unit ID yield a stable roll on transaction retry.
function policeRoll2327(b,u){
  const key=String(b.instance230||b.key||'police100')+':'+u.id;
  let h=2166136261;
  for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);
  h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
  return (h>>>0)/4294967296;
}
const damagePolice2327=damage;
damage=function(b,t,n,u){
  const was=!!(t&&t.hp>0);
  const result=damagePolice2327(b,t,n,u);
  if(was&&t.hp<=0&&t.k==='policeofficer'&&t.side==='e'&&b.police100&&!t.policeResolved2327){
    t.policeResolved2327=true;
    if(policeRoll2327(b,t)<.1)summon(b,t,'policeofficer',2);
  }
  return result;
};
window.modules230.add('police-combat');
