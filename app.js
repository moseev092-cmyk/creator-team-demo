'use strict';
const app=document.getElementById('app'),NB=' ';
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.filter(x=>x!=null&&x!==false));return e};
const sp=n=>Math.round(n).toLocaleString('ru-RU').replace(/\s/g,NB),day=s=>s?s.split('-').reverse().join('.'):'';
const rub=n=>n.toLocaleString('ru-RU',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}).replace(/\s/g,NB)+NB+'₽';
const short=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',').replace(',0','')+NB+'млн':n>=1e4?Math.round(n/1e3)+NB+'тыс.':sp(n);
const pl=(n,a,b,c)=>{const m=n%100,k=n%10;return m>10&&m<20?c:k===1?a:k>1&&k<5?b:c},rol=n=>sp(n)+NB+pl(n,'ролик','ролика','роликов');
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const btn=(c,t,f)=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b};
const link=(c,t,u)=>{const a=el('a',c,t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
const pic=(o,c,eager)=>{if(!o?.c)return el('span',c+' none',o?.t||'');const i=el('img',c);i.src='c/'+o.c;i.alt='';i.decoding='async';if(!eager)i.loading='lazy';return i};
const vw=n=>sp(n)+NB+pl(n,'просмотр','просмотра','просмотров');
let team=null,closeV=null,cur=null,teamY=0,tView=0,per='',ctry='';const CO={'РФ':'Россия','КЗ':'Казахстан'};const TD=new Date().toLocaleDateString('sv');
// ——— вход
async function unlock(id,code){
  const x=window.CAB.b[id];if(!x)throw 0;
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(x.s),iterations:window.CAB.it},k,{name:'AES-GCM',length:256},false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(x.i)},key,bytes(x.d))));
}
function login(bad){document.title='Страница креатора · Smart Beauty';app.className='';
  app.replaceChildren(el('div','nolink',el('h1','',bad?'Ссылка не открылась':'Нужна ваша личная ссылка'),el('p','mut',bad?'Возможно, она скопировалась не целиком. Откройте её ещё раз из сообщения или попросите новую в рабочем чате.':'Откройте её из сообщения, которое вам прислали. Если не нашли, напишите в рабочий чат.')))
}
async function go(id,code){
  id=id.trim().toUpperCase().replace(/\s/g,'').replace(/[ABCEHKMOPTX]/g,x=>'АВСЕНКМОРТХ'['ABCEHKMOPTX'.indexOf(x)]);code=code.toUpperCase().replace(/[^A-Z0-9]/g,'');let d;
  try{d=await unlock(id,code)}catch{return false}
  try{localStorage.setItem('cab',JSON.stringify([id,code]))}catch{}
  if(d.team){team=d;const c=history.state?.c;c&&d.creators[c]?openC(c,1):showTeam()}else show(d.creator,d.built);return true
}
const exit=()=>{cur=null;try{localStorage.removeItem('cab')}catch{}history.replaceState(null,'',location.pathname);login()};
// ——— доход
const step=(t,v)=>(t.steps.findLast(([a])=>v>=a)||[0,0])[1];
const bonus=(t,v)=>t.steps?step(t,v):Math.max(0,v-t.thr)*t.per1000/1000;
const stops=t=>t.steps?[0,...t.steps.map(s=>s[0])]:[0,t.thr,50000,75000,100000];
const pos=(S,v)=>{for(let i=1;i<S.length;i++)if(v<=S[i])return(i-1+(v-S[i-1])/(S[i]-S[i-1]))/(S.length-1);return 1};
const val=(S,p)=>{const x=p*(S.length-1),i=Math.min(S.length-2,Math.floor(x)),v=S[i]+(x-i)*(S[i+1]-S[i]);return v>=1e5?Math.round(v/1e4)*1e4:Math.round(v/1e3)*1e3};
function game(t,base){
  const S=stops(t),N=sum(t.plan,x=>x),each=!!t.steps;let v=Math.min(S.at(-1),Math.max(base||0,S[1]));
  const lev=el('span','lev'),big=el('b','huge'),txt=el('p','mut'),nxt=el('p','next'),r=el('input','rng'),tr=el('div','track'),fill=el('i');
  r.type='range';r.min=0;r.max=1000;r.step=1;r.setAttribute('aria-label',each?'Сколько набирает каждый ролик':'Сколько в среднем набирает ролик');
  const marks=S.map((s,i)=>{const m=el('button','mk',el('span','',i?short(s):'0'));m.type='button';m.style.left=i/(S.length-1)*100+'%';m.onclick=()=>{v=s;draw()};return m});
  if(base&&base<S.at(-1)){const n=el('span','now','сейчас');n.style.left=pos(S,base)*100+'%';tr.append(n)}
  tr.append(el('div','rail',fill),r,...marks);
  const draw=()=>{const p=pos(S,v),k=S.filter(s=>v>=s).length,q=N*t.rate,b=N*bonus(t,v),n=S[k];
    r.value=p*1000;r.setAttribute('aria-valuetext',sp(v)+' просмотров, доход '+rub(q+b));fill.style.width=p*100+'%';marks.forEach((m,i)=>m.classList.toggle('on',v>=S[i]));
    lev.textContent=`Уровень ${k} из ${S.length}`;big.textContent=rub(q+b);
    txt.textContent=`за квартал, если ${each?'каждый ролик наберёт':'ролик в среднем набирает'} ${sp(v)}. За ролики ${rub(q)}, за просмотры ${rub(b)}`;
    nxt.textContent=n?(k===1?`Ещё ${sp(n-v)} просмотров на ролик, и включится доплата`:`Ещё ${sp(n-v)} просмотров на ролик до уровня ${k+1}: ${rub(N*(t.rate+bonus(t,n)))}`):'Это верхний уровень на шкале'};
  r.oninput=()=>{v=val(S,r.value/1000);const k=r.value;draw();r.value=k};draw();
  return el('div','game',el('div','gh',el('h3','','Сколько можно заработать'),lev),big,txt,tr,nxt,el('p','mut',each?'Премия разовая, за каждый ролик, по самой высокой ступени.':`${rub(t.per1000)} за каждую 1${NB}000 просмотров выше ${sp(t.thr)} в среднем на ролик. Считаем по съёмке, через 30 дней после выхода последнего ролика.${base?' «Сейчас»: среднее с августа без самого удачного ролика.':''}`));
}
// ——— заработок по действующему договору
const line=(t,v,b,big)=>el('div','ln'+(big?' big':''),el('span','',t),b||el('span'),el('span','v',v)),DE=['Первая','Вторая','Третья','Четвёртая','Пятая','Шестая','Седьмая','Восьмая','Девятая','Десятая'];
const tenN=g=>g.size&&g.size!==10?'Первые '+rol(g.size):(DE[g.n-1]||g.n+'-я')+' десятка';
const kst=g=>g.paid?'Выплачено':late(g)?'К выплате':'Считаем';
function earn(o,c){
  if(c.demo)return[];
  const k=c.kpi,g=o.k&&k.groups.find(g=>g.n===o.k.g),ver=/-Р\d+\.\d+$/.test(o.id),r=k&&rateOf(o,c),a=[];
  if(!k)return[el('div','earn',line('Оплата съёмки','',badge(o.pay)))];
  if(r)a.push(ver?line('Версия ролика','',el('span','mut','входит в оплату съёмки')):line('За ролик',mon(r,c),badge(o.pay)));else a.push(line('Оплата съёмки','',badge(o.pay)));
  if(k.type==='none')return[el('div','earn',...a,el('p','mut',k.text))];
  if(!o.k)a.push(line('За просмотры','',el('span','mut','начнём считать после выхода')));
  else{a.push(line('За просмотры',rub(o.k.s),badge(kst(g))));if(r&&!ver)a.push(line('Всего за ролик',rub(r+o.k.s),null,1));
    const th=o.p.some(p=>p.pl==='Threads'&&p.v)?' Threads в расчёт не входит.':'';
    a.push(el('p','mut',k.type==='ladder'?(g.paid?`Это доля ролика в доплате за первую десятку: ${rub(g.s)} выплачены по просмотрам на ${day(g.end)}, десятка закрыта.`+(o.k.v?'':' Этот ролик вышел позже расчёта.'):`Доплата считается за каждые 10 роликов вместе. ${tenN(g)}: ${vw(g.v)}, доплата ${rub(g.s)}. Доля ролика по просмотрам.`+(g.end?` Итог ${day(g.end)}.`:'')):`${vw(o.k.v)} по ${rub(k.per1000)} за 1${NB}000. Считаем первые ${k.days} дней после выхода.`,g.paid?'':th))}
  return[el('div','earn',...a)]}
function track(S,v){const p=pos(S.map(x=>x[0]),v),f=el('i');f.style.width=p*100+'%';return el('div','track st0',el('div','rail',f),...S.map(([a,r],i)=>{const m=el('div','mk'+(v>=a?' on':''),el('span','',i?short(a):'0'),el('span','',i?sp(r)+NB+'₽':''));m.style.left=i/(S.length-1)*100+'%';return m}))}
function ten(g,k,c){
  const L=c.out.filter(o=>o.k?.g===g.n).sort((a,b)=>b.k.v-a.k.v),T=k.type==='ladder',one=!k.group;
  const d=el('details','',el('summary','',T?'Просмотры каждого ролика':'Сколько принёс каждый ролик'),...L.map((o,i)=>{const b=btn('kr','',()=>video(L,i,c));b.append(pic(o,'mini'),el('span','',el('b','',o.t),el('span','mut',sid(o.id))),el('span','v',T?sp(o.k.v):rub(o.k.s)));return b}));
  const when=g.filed&&!g.paid?`Сумма согласована, ${g.filed}. Ждём перевода`+(k.months&&g.s<k.cap&&g.end?`. Просмотры считаем до ${day(g.end)}`:''):g.paid?`Выплачено, ${g.act}. Десятка закрыта, новые просмотры доплаты не добавляют`:g.end?`Просмотры считаем до ${day(g.end)}, `+(g.pay&&g.pay!==g.end?'платим до '+day(g.pay):'потом подписываем отчёт и платим'):`Вышло ${g.c} из ${k.group}. Итог подведём ${T?(k.months===3?'через 3 месяца':'через месяц')+' после выхода десятого':`через ${k.days} дней после выхода десятого`}`;
  return el('section','ten',el('div','gh',el('h3','',one?L[0].t:tenN(g)),badge(kst(g))),el('b','huge',rub(g.s)),el('p','mut',`${rol(g.c)}, ${g.a===g.b?'вышел '+day(g.a):'вышли '+day(g.a)+' – '+day(g.b)}. ${vw(g.v)}${g.paid?' на '+day(g.end):''}`),!g.paid&&T&&track(k.stops,g.v),g.need&&!g.filed&&el('p','next',`Ещё ${vw(g.need)} на всю десятку, и доплата вырастет на ${rub(g.add)}`),el('p','mut',when),d)}
const RULE=k=>k.type==='ladder'?[...k.steps.map(([a,b,s,r])=>line(a?(b?`от ${short(a)} до ${short(b)}`:`больше ${short(a)}`):`до ${short(b)}`,'+'+rub(r),el('span','mut','за каждые '+short(s)))),el('p','mut',`Складываем просмотры десяти роликов подряд в Instagram, YouTube, TikTok и ВКонтакте. Неполные 10 тыс. и 100 тыс. не считаются. Предел ${rub(k.cap)} за десятку.${k.months===3?' Просмотры считаем 3 месяца после выхода десятого ролика.':''}`)]
  :[el('p','',`${rub(k.per1000)} за каждую 1${NB}000 просмотров в Instagram, YouTube, TikTok и ВКонтакте за первые ${k.days} дней после выхода.`+(k.group?(k.sizes?` Первые ${rol(k.sizes[1])} оплачиваем отдельно, дальше за каждые ${k.group} роликов.`:` Платим, когда выйдут ${k.group} роликов и закончится счёт по последнему.`):''))];
const ksum=(k,f)=>sum((k?.groups||[]).filter(f),g=>g.s),ssum=(c,st)=>sum(c.shoots.filter(s=>s.pay===st&&s.sum),s=>s.sum[0]+s.sum[1]);
function money(c,go){
  if(c.demo)return[el('p','empty','В пробной версии суммы скрыты. Здесь креатор увидит оплату съёмок и доплату за просмотры')];
  const k=c.kpi,a=[],pd=ssum(c,'Оплачено')+ksum(k,g=>g.paid)+sum(c.extra.filter(x=>x.st==='Оплачено'),x=>x.sum),wt=ssum(c,'Счёт на оплате'),pre=ksum(k,g=>!g.paid);
  
  const Z=total(c);if(Z.n)a.push(...[Z.acc>0&&el('p','mut',`Накоплено ${mon(Z.acc,c)}: за ролики ${mon(Z.a,c)}`+(k.type==='none'?'.':`, за просмотры ${mon(Z.b,c)}. Сумма за просмотры предварительная, пока идёт счёт.`)),Z.paid>0&&el('p','mut sp',`Оплачено ${mon(Z.paid,c)}: за ролики ${mon(Z.pa,c)}`+(k.type==='none'?'.':`, за просмотры ${mon(Z.pb,c)}.`)+' Расходы на съёмку сюда не входят.'),Z.chk>0&&el('p','mut sp',`Сверяем ${mon(Z.chk,c)}: проверяем, оплачены ли эти ролики.`),el('p','mut sp','Предварительный расчёт по нашей договорённости. Увидели неточность, напишите в рабочий чат.')].filter(Boolean));
  a.push(el('h3','',k?.type==='none'?'Условия':'Доплата за просмотры'));
  if(!k)a.push(el('p','mut','Условия доплаты по этому договору ещё не внесены'));
  else if(k.type==='none')a.push(el('p','mut',k.text));
  else{a.push(...(k.groups.length?[...k.groups].sort((x,y)=>(!!x.paid-!!y.paid)||x.n-y.n).map(g=>ten(g,k,c)):[el('p','mut','Начнём считать, когда выйдет первый ролик')]),el('details','rule',el('summary','','Как считается доплата'),...RULE(k)))}
  if(c.shoots.length)a.push(el('h3','','Оплата съёмок'),...c.shoots.map(s=>payRow(s,rolls(c).some(o=>shootOf(o.id)===s.id)&&go)));
  if(c.extra.length)a.push(el('h3','','Доплаты'),...c.extra.map(x=>el('div','row',el('div','',el('b','',x.t)),badge(x.st),el('span','v',rub(x.sum)))));
  return a}
// ——— кварталы
const qOf=d=>d?d.slice(0,4)+'-'+(Math.floor((+d.slice(5,7)-1)/3)+1):null,QN=['Январь–март','Апрель–июнь','Июль–сентябрь','Октябрь–декабрь'],qName=q=>QN[q.slice(5)-1]+' '+q.slice(0,4);
const prog=(a,b,t)=>{const i=el('i');i.style.width=(b?Math.min(100,a/b*100):0)+'%';return el('div','prog',el('div','ph',el('span','',t),el('b','',`${sp(a)} из ${sp(b)}`)),el('div','rail',i))};
function planView(c){
  const box=el('div'),tabs=el('div','chips'),Q=[...new Set([...c.shoots.map(s=>qOf(s.date)),...c.out.map(o=>qOf(o.d))].filter(q=>q&&q!==c.next?.q))].sort().reverse();
  const opt=[...(c.next?['next']:[]),...Q.slice(0,4)];let q=c.next?'next':Q[0];
  const draw=()=>{
    tabs.replaceChildren(...opt.map(k=>{const b=btn('',k==='next'?c.next.title:qName(k),()=>{q=k;draw()});b.setAttribute('aria-pressed',k===q);return b}));
    if(q==='next'){const t=c.next,N=sum(t.plan,x=>x);
      box.replaceChildren(...[!t.approved&&el('p','draft','Предварительно: план и условия ещё не утверждены. Креатор этот блок не видит.'),prog(sum(c.shoots.filter(s=>qOf(s.date)===t.q),s=>Math.max(s.ready,s.done)),N,'Готово роликов из плана'),
        el('div','nums',...t.plan.map((n,i)=>el('div','',el('b','',sp(n)),el('span','',['январь','февраль','март'][i])))),t.rate?game(t,c.base):el('p','mut','Доход посчитаем, когда согласуем ставку')].filter(Boolean));return}
    const H=c.shoots.filter(s=>qOf(s.date)===q),O=c.out.filter(o=>qOf(o.d)===q),R=sum(H,s=>Math.max(s.ready,s.done));
    box.replaceChildren(...[el('div','nums',...[[sp(R),pl(R,'новый ролик готов','новых ролика готовы','новых роликов готовы')],[sp(O.length),pl(O.length,'ролик вышел','ролика вышло','роликов вышло')],[short(sum(O,o=>o.v)),'просмотров у вышедших']].map(([n,t])=>el('div','',el('b','',n),el('span','',t))))].filter(Boolean))};
  draw();
  const rest=c.shoots.filter(s=>!s.done&&!s.ready);
  return [tabs,box,...(rest.length?[el('h3','','Съёмки в работе'),...rest.map(s=>el('div','row r2',el('b','',(s.n?'Съёмка '+s.n+' · ':'')+s.brand),el('span','mut',(s.date?day(s.date):'дата не назначена')+' · '+s.st)))]:[])];
}
const STG=['Идеи','Сценарии','Съёмка','Проверка','Выход'],AT={'Знакомимся':0,'Запланирована':0,'Собираем идеи':0,'Согласуем идеи':0,'Готовим сценарии':1,'Согласуем сценарии':1,'Ждёт съёмки':2,'Проверяем монтаж':3},YOU=['идеи','сценарии','съёмка','ролики'],WE=['согласуем идеи','согласуем сценарии','готовим съёмку','проверяем ролики'];
function nextView(c){
  const W=c.shoots.filter(s=>s.st in AT).map(s=>({...s,k:AT[s.st],you:s.turn==='Креатор'})).sort((a,b)=>b.you-a.you||b.k-a.k),up=c.wait.filter(o=>o.d&&o.d>=TD),nd=c.wait.length-up.length,a=[];
  a.push(el('h3','h0','Съёмки в работе'));
  if(!W.length)a.push(el('p','mut','Сейчас новых съёмок нет'));
  W.forEach(s=>{const st=el('ol','steps',...STG.map((t,i)=>{const l=el('li',i<s.k?'dn':i===s.k?'nw':'',el('i'),el('span','',t));if(i===s.k)l.setAttribute('aria-current','step');return l}));
    const when=s.k===2?(s.date&&s.date>=TD?'Дата съёмки '+day(s.date):'Дату съёмки согласуем'):'',due=s.due&&s.due>=TD?'Срок '+day(s.due):'';
    a.push(el('section','job',el('div','gh',el('b','',s.brand+(s.n?', съёмка '+(+s.n):'')),el('span','bd '+(s.you?'wt':''),s.you?(team?'Ждём креатора':'Ход за вами'):team&&s.turn?'Ждём: '+s.turn:'Работаем мы')),st,
      el('p','jt',s.you?(team?'От креатора: ':'От вас: ')+YOU[s.k]:(team?WE[s.k][0].toUpperCase()+WE[s.k].slice(1):'От вас ничего не нужно, '+WE[s.k])),(when||due)&&el('p','mut',[when,due].filter(Boolean).join(' · '))))});
  a.push(el('h3','','Скоро выйдут'));
  if(up.length)a.push(el('div','soon',...up.slice(0,6).map((o,i)=>{const b=btn('kr','',()=>video(up.map(x=>({...x,w:1})),i,c));b.append(pic(o,'mini'),el('span','',el('b','',o.t),el('span','mut',o.b)),el('span','v',soon(o.d)));return b})));
  const mo=up.length-6;if(mo>0)a.push(el('p','mut sp','Ещё '+rol(mo)+' с датой смотрите во вкладке «Ролики», «Не выложены».'));
  if(nd)a.push(el('p','mut sp',(up.length?'И ещё ':'')+rol(nd)+' пока без даты. Её назначает SMM.'));
  if(!c.wait.length)a.push(el('p','mut','Готовых роликов в очереди нет'));
  const P=planView(c).slice(0,2);if(P[0].children.length)a.push(el('details','rule',el('summary','','Итоги по кварталам'),...P));
  return a}
const badge=t=>el('span','bd '+({'Оплачено':'ok','Счёт на оплате':'wt','Считаем':'pr','К выплате':'wt','Выплачено':'ok'}[t]||''),t||'Счёта ещё нет');
const payRow=(s,go)=>{const r=el(go?'button':'div','row'+(go?' lk':''),el('div','',el('b','',(s.n?'Съёмка '+s.n+' · ':'')+s.brand),el('div','mut',[s.date?day(s.date):'дата не назначена',s.sum?'ролики '+rub(s.sum[0])+(s.sum[1]?' и расходы '+rub(s.sum[1]):''):s.ready?rol(s.ready):s.st].join(' · '))),badge(s.pay),el('span','v',s.sum?rub(s.sum[0]+s.sum[1]):''));if(go){r.type='button';r.onclick=()=>go(s.id);r.setAttribute('aria-label',`Съёмка ${s.n}, показать ролики`)}return r};
// ——— лента
const sid=id=>(id.match(/-((?:С|СТ)[\d.]+-.+)$/)||[0,id])[1],shootOf=id=>id.replace(/-[^-]+$/,''),isPaid=p=>p==='Оплачено',notPaid=p=>['Счёт на оплате','Счёта ещё нет'].includes(p);
// в поиске можно писать латиницей, без тире и без нуля: c3p7 = С03-Р07
const norm=t=>t.toLowerCase().replace(/ё/g,'е').replace(/[cpt]/g,x=>({c:'с',p:'р',t:'т'})[x]).replace(/(^|[^\d.])(\d)(?=\D|$)/g,'$10$2').replace(/[^a-zа-я0-9.]/g,'');
const hit=(o,q)=>!q||norm(o.id).includes(norm(q))||o.t.toLowerCase().replace(/ё/g,'е').includes(q.trim().toLowerCase().replace(/ё/g,'е'));
const rolls=c=>{const paid=new Map(c.shoots.map(s=>[s.id,s.pay]));return[...c.out,...c.wait.map(w=>({...w,w:1}))].map(o=>Object.assign(o,{pay:paid.get(shootOf(o.id))}))};
const soon=d=>d===TD?'сегодня':day(d).slice(0,5);
const isV=o=>/-Р\d+\.\d+$/.test(o.id);
const mon=(n,c)=>rub(n).replace('₽',c?.kpi?.cur||'₽'),rateOf=(o,c)=>{const k=c.kpi;return k?.rates?.[shootOf(o.id)]||k?.rate||0};
function cash(o,c){c=o.own||c;if(c.demo)return null;const k=c.kpi;if(!k)return{q:'Оплату уточняем'};if(isV(o)&&!o.k?.s||!k.rate)return{q:'Входит в оплату съёмки'};
  const g=o.k&&k.groups?.find(g=>g.n===o.k.g),a=isV(o)?0:rateOf(o,c),b=o.k?.s||0,A=isPaid(o.pay),U=!A&&!notPaid(o.pay),B=!!g?.paid;return{paid:(A?a:0)+(B?b:0),acc:(A||U?0:a)+(B?0:b),chk:U?a:0,a:A||U?0:a,b:B?0:b,pa:A?a:0,pb:B?b:0}}
const total=c=>{const L=rolls(c).map(o=>cash(o,c)).filter(x=>x&&!x.q),S=f=>sum(L,x=>x[f]);return{n:L.length,acc:S('acc'),paid:S('paid'),chk:S('chk'),a:S('a'),b:S('b'),pa:S('pa'),pb:S('pb')}};
const nextPay=c=>(c.kpi?.groups||[]).filter(g=>!g.paid&&g.end&&g.end>=TD).map(g=>g.end).sort()[0];
const BC={'Biorepair®':['bio','Biorepair'],'«Предгорья Белухи»':['pb','ПБ'],'Blanx':['bl','BlanX']},brand=o=>{const[k,t]=BC[o.b]||['','' +o.b];return el('span','br '+k,t)};
const shN=o=>{const m=shootOf(o.id).match(/-(СТ|С)0*([\d.]+)$/);return m?(m[1]==='СТ'?'Сторис ':'Съёмка ')+m[2]:''};
const stat=o=>o.w?(o.d?el('span','ss pl',o.d===TD?'Выйдет сегодня':'Выйдет '+soon(o.d)):el('span','ss no','Не выложен')):el('span','ss ok','Выложен '+day(o.d).slice(0,5));
function tile(o,click,full,c){const m=cash(o,c||{demo:true}),b=btn('tile'+(o.w?' wait':''),'',click);b.setAttribute('aria-label',[shN(o),o.b,o.t,o.w?'не выложен':'выложен',!o.w&&vw(o.v),m&&!m.q&&'накоплено '+mon(m.acc,o.own||c)+', оплачено '+mon(m.paid,o.own||c)].filter(Boolean).join(', '));
  b.append(el('span','pc',pic(o,'cv'),!o.w&&el('span','ov',o.m?'▶'+NB+short(o.v):'Считаем')),el('span','lb',brand(o),el('span','sh',shN(o))));
  const who=o.own||full;if(who)b.append(el('span','wh',who.name+(who.city?', '+who.city:'')));
  b.append(el('span','tt',o.t),stat(o));
  if(m)b.append(m.q?el('span','mn q',m.q):el('span','mn',m.acc>0&&el('span','ac',el('b','',mon(m.acc,o.own||c)),' накоплено'),m.paid>0&&el('span','pa',el('b','',mon(m.paid,o.own||c)),' оплачено'),m.chk>0&&el('span','ck',el('b','',mon(m.chk,o.own||c)),' сверяем оплату')));
  return b}
const find=(v,f,ph)=>{const i=el('input','find');i.type='search';i.placeholder=ph;i.value=v;i.setAttribute('aria-label',ph);i.autocapitalize='off';i.oninput=()=>f(i.value);return i};
const pick=(L,v,f,n)=>{const e=el('select','',...L.map(([k,t])=>{const o=el('option','',t);o.value=k;return o}));e.value=v;e.setAttribute('aria-label',n);e.classList.toggle('on',v!==L[0][0]);e.onchange=()=>f(e.value);return e};
function feed(c,shoot=''){
  const all=c.all||rolls(c),S={k:'all',q:'',s:shoot,p:'',o:'d'};let n=30;if(!all.length)return[el('p','empty','Здесь появятся ролики, как только мы примем первую съёмку')];
  const chips=el('div','chips'),sel=el('div','sel'),grid=el('div','grid'),no=el('p','empty','Ничего не нашлось'),more=btn('more','',()=>{n+=60;draw()}),set=(k,v)=>{S[k]=v;n=30;draw()};
  const K=[['all','Все',()=>1],['out','Выложены',o=>!o.w],['wait','Не выложены',o=>o.w]],P=[['','Любая оплата',()=>1],['y','Оплачены',o=>isPaid(o.pay)],['n','Не оплачены',o=>notPaid(o.pay)],['u','Оплата уточняется',o=>!isPaid(o.pay)&&!notPaid(o.pay)]];
  const O={d:(a,b)=>(!!a.w-!!b.w)||(a.w?(a.d||'9').localeCompare(b.d||'9'):(b.d||'').localeCompare(a.d||'')),v:(a,b)=>(b.v||0)-(a.v||0),i:(a,b)=>sid(a.id).localeCompare(sid(b.id),'ru',{numeric:true})};
  const sh=(c.all?[]:c.shoots).filter(s=>all.some(o=>shootOf(o.id)===s.id)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const draw=()=>{
    const base=all.filter(o=>hit(o,S.q)&&(!S.s||shootOf(o.id)===S.s)&&P.find(p=>p[0]===S.p)[2](o)),L=base.filter(K.find(k=>k[0]===S.k)[2]).sort(O[S.o]);
    chips.replaceChildren(...K.map(([k,t,f])=>{const b=btn('',t+' ',()=>set('k',k));b.append(el('span','cnt',sp(base.filter(f).length)));b.setAttribute('aria-pressed',k===S.k);return b}));
    sel.replaceChildren(...(c.all?[]:[pick([['','Все съёмки'],...sh.map(s=>[s.id,`С${s.n} · ${s.brand}${s.date?' · '+day(s.date):''}`])],S.s,v=>set('s',v),'Съёмка')]),...(c.demo?[]:[pick(P.filter(p=>!p[0]||all.some(p[2])),S.p,v=>set('p',v),'Оплата')]),pick([['d','Сначала новые'],['v','Больше просмотров'],['i','По номеру ID']],S.o,v=>set('o',v),'Порядок'));
    grid.replaceChildren(...L.slice(0,n).map((o,i)=>tile(o,()=>video(L,i,c),0,c)));no.hidden=!!L.length;more.hidden=n>=L.length;more.textContent='Показать ещё '+Math.min(60,L.length-n)};
  const tools=el('div','tools',find('',v=>set('q',v),'Название или номер ролика'),sel),tg=btn('lnk tg','Поиск и сортировка',()=>{tools.hidden=!tools.hidden;tg.setAttribute('aria-expanded',!tools.hidden)});tools.hidden=!shoot;tg.hidden=!!c.all;tg.setAttribute('aria-expanded',!tools.hidden);
  draw();return[chips,tg,tools,grid,no,more];
}
// ——— ролик
async function src(f){const q=new URLSearchParams({public_key:f[0],fields:'file'});if(f[1])q.set('path',f[1]);const r=await fetch('https://cloud-api.yandex.net/v1/disk/public/resources?'+q,{referrerPolicy:'no-referrer'});if(!r.ok)throw 0;return(await r.json()).file}
const idb=o=>{const b=btn('idb','',async()=>{try{await navigator.clipboard.writeText(o.id);m.textContent='Скопировано'}catch{m.textContent='Не вышло, выделите ID'}setTimeout(()=>m.textContent='Копировать',1800)}),m=el('span','mut','Копировать');b.append(el('b','',o.id),m);return b};
function video(L,i,c0){
  closeV?.();const D=el('dialog','dlg'),from=document.activeElement;let tok=0,x0=null;
  const draw=()=>{const o=L[i],c=o.own||c0,my=++tok,stage=el('div','stage',pic(o,'bg',1)),msg=el('p','msg','');
    if(o.f){const v=el('video');v.controls=true;v.playsInline=true;v.preload='metadata';if(o.c)v.poster='c/'+o.c;stage.replaceChildren(v,msg);
      const bad=()=>{if(my!==tok)return;msg.replaceChildren('Здесь не открылся. ',link('','Смотреть на Яндекс.Диске',f1(o.f)))};
      v.onerror=()=>v.src&&bad();src(o.f).then(u=>{if(my!==tok)return;v.src=u;v.play().catch(()=>{})}).catch(bad)}
    const info=el('div','info',team&&idb(o),el('div','lb',brand(o),el('span','sh',shN(o)),stat(o)),el('h2','',o.t));
    if(o.w)info.append(el('p','mid',o.d?'Выйдет '+day(o.d):'Ждёт выхода'),el('p','mut',o.d?'Дата по плану, может сдвинуться':'Дату уточняем'));
    else info.append(el('b','huge',o.m?sp(o.v):'Считаем'),el('p','mut',(o.m?pl(o.v,'просмотр','просмотра','просмотров')+' · ':'')+'вышел '+day(o.d)+' · '+sp(o.p.length)+NB+pl(o.p.length,'публикация','публикации','публикаций')));
    info.append(...earn(o,c));
    if(!o.w)info.append(...[el('h3','','Где опубликован'),el('div','posts',...o.p.map(p=>{const k=[el('span','',el('b','',p.pl),el('span','mut',p.acc+(p.m?' · на '+day(p.m).slice(0,5):''))),el('span','v',p.m?sp(p.v):'считаем')];
      if(!p.url)return el('div','post',...k,el('span'));const a=link('post','',p.url);a.append(...k,el('span','go','↗'));a.setAttribute('aria-label',`${p.pl}, ${p.acc}, открыть публикацию`);return a}))].filter(Boolean));
    if(!team)info.append(el('p','mut idh','Номер ролика, если нужно написать нам'),idb(o));
    const nav=(t,d,l)=>{const b=btn('nv '+(d<0?'pv':'nx'),t,()=>{i+=d;draw()});b.disabled=!L[i+d];b.setAttribute('aria-label',l);return b},x=btn('x','×',()=>D.close());x.setAttribute('aria-label','Закрыть');
    D.setAttribute('aria-label',o.t);D.replaceChildren(stage,info,el('div','navs',nav('‹',-1,'Предыдущий ролик'),nav('›',1,'Следующий ролик')),x);D.scrollTop=0};
  D.onkeydown=e=>{if(e.target.tagName==='VIDEO')return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&L[i+d]){i+=d;draw();D.focus()}};
  D.onclick=e=>{if(e.target===D)D.close()};
  D.ontouchstart=e=>{x0=e.target.closest('video')?null:[e.touches[0].clientX,e.touches[0].clientY]};D.ontouchend=e=>{if(!x0)return;const d=e.changedTouches[0].clientX-x0[0],y=e.changedTouches[0].clientY-x0[1];if(Math.abs(d)>70&&Math.abs(d)>2*Math.abs(y)&&L[i+(d<0?1:-1)]){i+=d<0?1:-1;draw()}};
  const pop=()=>D.close();D.onclose=()=>{tok++;D.remove();removeEventListener('popstate',pop);closeV=null;if(history.state?.v)history.back();from?.focus?.()};
  closeV=()=>D.close();document.body.append(D);draw();D.showModal();history.pushState({...history.state,v:1},'');addEventListener('popstate',pop);
}
const f1=f=>f[0]+(f[1]?encodeURI(f[1]):'');
// ——— профиль
const top_=c=>[...c.out,...c.wait].find(o=>o.id===c.ava&&o.c)||[...c.out].sort((a,b)=>b.v-a.v).find(o=>o.c)||c.wait.find(o=>o.c);
const ava=(c,s)=>{const t=top_(c);return t?pic(t,'ava '+s,1):el('span','ava '+s+' none',c.name[0])};
function top2(c,go){const Z=c.demo?null:total(c),D=nextPay(c),W=c.shoots.filter(s=>s.st in AT&&s.turn==='Креатор'),last=c.demo?1:2;
  const row=(k,t,b,m,f)=>{const x=btn('tp '+k,'',f);x.append(el('span','l',t),b,m&&el('span','mut',m),el('span','go','›'));return x};
  return el('div','top2',
    Z&&(Z.n?row('mo',Z.acc?'Накоплено':Z.chk?'Сверяем оплату':'Оплачено',el('b','big2',mon(Z.acc||Z.chk||Z.paid,c)),[Z.paid&&(Z.acc||Z.chk)&&'Уже оплачено '+mon(Z.paid,c),Z.acc&&Z.chk&&'сверяем '+mon(Z.chk,c),D&&'ближайший расчёт '+day(D)].filter(Boolean).join(' · '),()=>go(1)):row('mo','Оплата',el('b','',c.kpi?.text?'За съёмку целиком':'Условия уточняем'),c.kpi?.text||'',()=>go(1))),
    W.length?row('do',team?'Ждём креатора':'Ход за вами',el('b','',W.map(s=>YOU[AT[s.st]]+(s.n?', съёмка '+(+s.n):'')).join('; ')),W.map(s=>s.due&&s.due>=TD&&'Срок '+day(s.due)).filter(Boolean).join(' · '),()=>go(last)):row('do ok2','Сейчас',el('b','',team?'Ход за нами':'От вас ничего не нужно'),'',()=>go(last)))}
function show(c,built,back){
  document.title=c.name+' · Smart Beauty';const P=sum(c.out,o=>o.p.length),V=sum(c.out,o=>o.v);
  const NN=c.out.length+c.wait.length,up=c.out.length,st=[[sp(NN),pl(NN,'ролик готов','ролика готово','роликов готово')],[sp(up),pl(up,'вышел','вышло','вышло')],[short(V),'просмотров']];
  const tabs=el('div','tabs'),body=el('div');tabs.setAttribute('role','tablist');
  const T=[['Ролики',x=>feed(c,x)],...(c.demo?[]:[['Оплата',()=>money(c,id=>{open(0,id);tabs.scrollIntoView()})]]),['Что дальше',()=>nextView(c)]],open=(k,x)=>{tabs.replaceChildren(...T.map(([t],i)=>{const b=btn('',t,()=>open(i));b.setAttribute('role','tab');b.setAttribute('aria-selected',i===k);return b}));body.replaceChildren(...T[k][1](x))};
  app.replaceChildren(el('header','me',ava(c,'l'),el('div','who',el('div','nm',el('h1','',c.name),back||''),el('p','mut',[c.city,c.id].filter(Boolean).join(' · '))),el('div','st',...st.map(([n,t])=>el('div','',el('b','',n),el('span','',t))))),
    top2(c,k=>open(k)),
    tabs,body,el('p','foot mut',`${c.measured?'Большинство просмотров на '+day(c.measured)+', точная дата у каждой ссылки. ':''}Нашли ошибку? Напишите в рабочий чат и приложите номер ролика.`));open(0);scrollTo(0,0)}
const MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function openC(id,stay){if(!stay){teamY=scrollY;history.pushState({c:id},'')}cur=id;show(team.creators[id],team.built,btn('lnk bk','‹ Все креаторы',()=>{closeV?.();history.replaceState(null,'');cur=null;showTeam(teamY)}))}
addEventListener('popstate',()=>{if(!team)return;const id=history.state?.c||null;if(id===cur)return;if(id)openC(id,1);else{cur=null;showTeam(teamY)}});
function showTeam(y=0){
  document.title='Креаторы · Smart Beauty';const AA=Object.values(team.creators),A=AA.filter(c=>!ctry||c.co===ctry),all=A.flatMap(c=>c.out),wt=A.flatMap(c=>c.wait),nod=L=>L.filter(o=>!o.d).length;
  const months=[...new Set(all.map(o=>(o.d||'').slice(0,7)).filter(Boolean))].sort().reverse().slice(0,3),inP=o=>!per||(o.d||'').startsWith(per);
  const res=el('div','grid'),no=el('p','empty','Ничего не нашлось'),main=el('div'),chips=el('div','chips'),nums=el('div','nums'),cmp=el('div','team'),list=el('div','team');no.hidden=true;
  const look=q=>{q=q.trim();const L=q.length>1?A.flatMap(c=>rolls(c).filter(o=>hit(o,q)).map(o=>[o,c])).slice(0,60):[];main.hidden=q.length>1;no.hidden=q.length<2||!!L.length;res.replaceChildren(...L.map(([o,c])=>tile(o,()=>video([o],0,c),c,c)))};
  const draw=()=>{
    chips.replaceChildren(...[['','Всё время'],...months.map(m=>[m,MN[m.slice(5)-1]])].map(([k,t])=>{const b=btn('',t,()=>{per=k;draw()});b.setAttribute('aria-pressed',k===per);return b}));
    const O=all.filter(inP),n=nod(wt);
    nums.replaceChildren(...[[sp(O.length),pl(O.length,'ролик вышел','ролика вышло','роликов вышло')],[short(sum(O,o=>o.v)),per?'просмотров у этих роликов':'просмотров'],[sp(wt.length),'ждут выхода сейчас',n&&'без даты '+sp(n)]].map(([b,t,w])=>el('div','',el('b','',b),el('span','',t),w?el('span','warn',w):null)));
    cmp.replaceChildren(...(ctry?[]:[el('h3','','По странам'),...Object.entries(CO).map(([k,t])=>{const L=AA.filter(c=>c.co===k),o=L.flatMap(c=>c.out).filter(inP),v=sum(o,x=>x.v),b=btn('card co','',()=>{ctry=k;showTeam()});
      b.append(el('span','ct',el('b','',t),el('span','mut',L.length+NB+pl(L.length,'креатор','креатора','креаторов')),el('span','mut','Ждут выхода '+sp(sum(L,c=>c.wait.length)))),el('span','cv2',el('b','',o.length?short(v):'—'),el('span','mut',o.length?rol(o.length):'не выходили'),o.length?el('span','mut','в среднем '+short(v/o.length)+' на ролик'):null));return b})]));
    list.replaceChildren(...A.map(c=>{const o=c.out.filter(inP);return{c,n:o.length,v:sum(o,x=>x.v)}}).sort((a,b)=>b.v-a.v||b.n-a.n).map(({c,n,v})=>{const b=btn('card','',()=>openC(c.id)),w=c.wait.length,z=nod(c.wait);
      b.append(ava(c,'m'),el('span','ct',el('b','',c.name),el('span','mut',c.city||c.id),w?el('span','mut wq','Ждут выхода '+w,z?el('span','warn','Без даты '+z):null):null),el('span','cv2',el('b','',n?short(v):'—'),el('span','mut',n?rol(n):'не выходили'),!c.demo&&(z=>z?el('span','acc',z.due?mon(Math.round(z.due),c)+' к выплате':z.calc?'считаем '+mon(z.calc,c):'всё выплачено'):el('span','mut','оплату уточняем'))(states(c))));return b}))};
  const cs=el('div','chips cos',...[['','Обе страны'],...Object.entries(CO)].map(([k,t])=>{const b=btn('',t+' ',()=>{ctry=k;showTeam(scrollY);app.querySelector('.cos [aria-pressed=true]').focus({preventScroll:true})});b.append(el('span','cnt',sp(AA.filter(c=>!k||c.co===k).length)));b.setAttribute('aria-pressed',k===ctry);return b}));cs.setAttribute('role','group');cs.setAttribute('aria-label','Страна');
  draw();const tb=el('div','tabs'),box=el('div'),every=()=>feed({all:A.flatMap(c=>rolls(c).map(o=>Object.assign(o,{own:c}))),demo:A.every(c=>c.demo),shoots:[],out:[],wait:[]}),go=k=>{tView=k;tb.replaceChildren(...['Креаторы','Все ролики'].map((t,i)=>{const b=btn('',t,()=>go(i));b.setAttribute('role','tab');b.setAttribute('aria-selected',i===k);return b}));box.replaceChildren(...(k?every():[chips,nums,cmp,el('h3','','По креаторам'),list]))};
  main.append(cs,tb,box);go(tView);
  app.replaceChildren(el('header','nm th',el('h1','','Креаторы')),find('',look,'Найти ролик'),res,no,main,el('p','foot mut','Данные из реестра на '+day(team.built)+'. Просмотры считаем по всем площадкам.'));scrollTo(0,y)}
// ——— версия 5: три состояния денег, съёмки с количеством, номера роликов
const uniq=(c,id)=>rolls(c).filter(o=>shootOf(o.id)===id&&!isV(o)).length,vers=(c,id)=>rolls(c).filter(o=>shootOf(o.id)===id&&isV(o)).length;
const planN=(c,s)=>Math.max(c.plan?.[s.id]||0,uniq(c,s.id)),allN=c=>sum(c.shoots,s=>planN(c,s));
const late=g=>!g.paid&&(g.filed||g.end&&g.end<TD),open_=c=>(c.kpi?.groups||[]).filter(g=>!g.paid&&!late(g));
function states(c){if(c.demo||!c.kpi||!c.led)return null;const L=c.led;return{calc:sum(open_(c),g=>g.s),due:sum(L.due,x=>x.sum)+sum((c.kpi.groups||[]).filter(late),g=>g.s),paid:sum(L.paid,x=>x.sum)}}
const PS={'Оплачено':['ok','выплачено'],'Счёт на оплате':['du','к выплате']},rateSt=o=>PS[o.pay]||['','оплату уточняем'];
function near(c){const g=open_(c).filter(g=>g.end).sort((a,b)=>a.end.localeCompare(b.end))[0],w=open_(c).find(g=>!g.end),k=c.kpi;
  if(g)return`${g.pay&&g.pay!==g.end?'Ближайшая выплата '+day(g.pay):'Ближайший расчёт '+day(g.end)}: около ${mon(g.s,c)} за просмотры${k.type==='ladder'?', '+tenN(g).toLowerCase():''}`;
  if(w)return`Доплату считаем за каждые ${k.group} роликов. Вышло ${w.c}, до расчёта ещё ${k.group-w.c}`;return''}
const doWhat=W=>{const m={};W.forEach(s=>(m[YOU[AT[s.st]]]??=[]).push(+s.n||s.n));return Object.entries(m).map(([k,n])=>{n=n.filter(Boolean).sort((a,b)=>a-b);return k+(n.length>1?': съёмки '+n.slice(0,-1).join(', ')+' и '+n.at(-1):n.length?': съёмка '+n[0]:'')}).join('; ')};
function top2(c,go){const Z=c.demo?null:states(c),W=c.shoots.filter(s=>s.st in AT&&s.turn==='Креатор'),last=c.demo?1:2,box=el('div','top2');
  if(Z){const b=btn('st3','',()=>go(1)),n=near(c);b.append(...[['Считаем',Z.calc,'сумма ещё меняется','ca'],['К выплате',Z.due,'сумма точная','du'],['Выплачено',Z.paid,'уже у '+(team?'креатора':'вас'),'ok']].map(([t,v,m,k])=>el('span','s '+k,el('span','l',t),el('b','',mon(Math.round(v),c)),el('span','mut',m))));box.append(b);if(n)box.append(el('p','nr',n))}
  else if(!c.demo){const b=btn('tp mo','',()=>go(1));b.append(el('span','l','Оплата'),el('b','',c.kpi?.text?'Статус оплаты уточняем':'Условия уточняем'),c.kpi?.text?el('span','mut',c.kpi.text):'',el('span','go','›'));box.append(b)}
  const d=btn('tp do'+(W.length?'':' ok2'),'',()=>go(last)),due=[...new Set(W.map(s=>s.due&&s.due>=TD&&'Срок '+day(s.due)).filter(Boolean))].join(' · ');
  d.append(el('span','l',W.length?(team?'Ждём креатора':'Ход за вами'):'Сейчас'),el('b','',W.length?doWhat(W):team?'Ход за нами':'От вас ничего не нужно'),due?el('span','mut',due):'',el('span','go','›'));box.append(d);return box}
function pay2(o,c){c=o.own||c;if(c.demo)return'';const k=c.kpi,m=el('span','mn');if(!k)return el('span','mn q','Оплату уточняем');
  const row=(v,[cl,t])=>m.append(el('span','ac',el('b','',v),' ',el('span','ps '+cl,t)));
  if(isV(o))m.append(el('span','q','Версия, входит в оплату съёмки'));else if(rateOf(o,c))row(mon(rateOf(o,c),c),rateSt(o));
  const g=o.k&&k.groups?.find(g=>g.n===o.k.g);if(g&&k.type!=='ladder'&&o.k.s)row('+ '+mon(o.k.s,c),g.paid?PS['Оплачено']:['ca','считаем']);
  return m}
function tile(o,click,full,c){c=c||{demo:true};const b=btn('tile'+(o.w?' wait':''),'',click),who=o.own||full;b.setAttribute('aria-label',[sid(o.id),o.b,o.t,o.w?'не выложен':'выложен, '+vw(o.v)].join(', '));
  b.append(el('span','pc',pic(o,'cv'),!o.w&&el('span','ov',o.m?'▶'+NB+short(o.v):'Считаем')),el('span','lb',brand(o),el('span','sh',sid(o.id))),who?el('span','wh',who.name+(who.city?', '+who.city:'')):'',el('span','tt',o.t),stat(o),pay2(o,c));return b}
function feed(c,shoot=''){
  const all=c.all||rolls(c),S={k:'all',q:'',o:'d'};let n=30;if(!all.length&&!c.shoots.length)return[el('p','empty','Здесь появятся ролики, как только мы примем первую съёмку')];
  const chips=el('div','chips'),out=el('div'),more=btn('more','',()=>{n+=60;draw()}),set=(k,v)=>{S[k]=v;n=30;draw()};
  const K=[['all','Все',()=>1],['out','Выложены',o=>!o.w],['wait','Не выложены',o=>o.w]],O={d:(a,b)=>(!!a.w-!!b.w)||(a.w?(a.d||'9').localeCompare(b.d||'9'):(b.d||'').localeCompare(a.d||'')),v:(a,b)=>(b.v||0)-(a.v||0),i:(a,b)=>sid(a.id).localeCompare(sid(b.id),'ru',{numeric:true})};
  const tools=el('div','tools',find('',v=>set('q',v),'Название или номер ролика'),el('div','sel',pick([['d',c.all?'Сначала новые':'По съёмкам'],['v','Больше просмотров'],['i','По номеру']],'d',v=>set('o',v),'Порядок'))),tg=btn('lnk tg','Поиск и сортировка',()=>{tools.hidden=!tools.hidden;tg.setAttribute('aria-expanded',!tools.hidden)});tools.hidden=true;tg.setAttribute('aria-expanded',false);
  const G=L=>el('div','grid',...L.map((o,i)=>tile(o,()=>video(L,i,c),0,c)));
  const sh=[...c.shoots].sort((a,b)=>(b.date||(b.st in AT?'9':'0')).localeCompare(a.date||(a.st in AT?'9':'0'))||b.id.localeCompare(a.id));
  const sec=(s,i)=>{const L=all.filter(o=>shootOf(o.id)===s.id&&K.find(k=>k[0]===S.k)[2](o)).sort(O.i),N=planN(c,s),V=vers(c,s.id),have=uniq(c,s.id),up=all.filter(o=>shootOf(o.id)===s.id&&!isV(o)&&!o.w).length;if(!L.length&&(S.k!=='all'||!(s.st in AT)))return'';
    const t=have?(up===N?'все вышли':`вышло ${up} из ${N}`):s.st in AT&&AT[s.st]===3?(s.turn==='Креатор'?'ждём ролики':'ролики на проверке'):s.st.toLowerCase();
    const h=el('span','sg',el('b','',`Съёмка ${+s.n||s.n}`),brand({b:s.brand}),el('span','sn',N?rol(N)+(V?` и ${V} ${pl(V,'версия','версии','версий')}`:''):'количество уточним'),el('span','mut',[s.date&&s.date<=TD&&day(s.date),t].filter(Boolean).join(' · ')));
    if(!L.length)return el('div','sc none',h);const d=el('details','sc',el('summary','',h));const fill=()=>{if(d.open&&!d.dataset.f){d.dataset.f=1;d.append(G(L))}};d.ontoggle=fill;if(s.id===shoot||!shoot&&(i<3||S.k!=='all'&&L.length<13)){d.open=true;fill()}return d};
  const draw=()=>{const base=all.filter(o=>hit(o,S.q)),L=base.filter(K.find(k=>k[0]===S.k)[2]).sort(O[S.o]),flat=c.all||S.q||S.o!=='d';
    chips.replaceChildren(...K.map(([k,t,f])=>{const b=btn('',t+' ',()=>set('k',k));b.append(el('span','cnt',sp(base.filter(f).length)));b.setAttribute('aria-pressed',k===S.k);return b}));
    if(flat){const g=G(L);[...g.children].slice(n).forEach(x=>x.remove());out.replaceChildren(L.length?g:el('p','empty','Ничего не нашлось'))}else out.replaceChildren(...sh.map(sec).filter(Boolean));more.hidden=!flat||n>=L.length;more.textContent='Показать ещё '+Math.min(60,L.length-n)};
  draw();return[chips,tg,tools,out,more]}
function earn(o,c){if(c.demo)return[];const k=c.kpi,g=o.k&&k?.groups?.find(g=>g.n===o.k.g),r=k&&!isV(o)?rateOf(o,c):0,a=[],bd=([cl,t])=>el('span','ps '+cl,t);
  if(!k)return[el('div','earn',el('p','mut','Оплату по этому ролику уточняем'))];
  if(isV(o))a.push(line('Версия ролика','',el('span','mut','входит в оплату съёмки')));else if(r)a.push(line('За ролик',mon(r,c),bd(rateSt(o))));
  if(k.type==='ladder'){a.push(g?line('Доплата за просмотры','',el('span','mut',tenN(g).toLowerCase())):line('Доплата за просмотры','',el('span','mut','после выхода')));if(g)a.push(el('p','mut',`Доплата общая за десять роликов подряд. ${tenN(g)}: ${vw(g.v)}, ${g.paid?'выплачено':late(g)?'к выплате':'пока'} ${rub(g.s)}.${g.end&&!g.paid&&!late(g)?' Итог '+day(g.end)+'.':''}`))}
  else if(k.type==='per1000'){if(!o.k)a.push(line('За просмотры','',el('span','mut','начнём считать после выхода')));else{a.push(line('За просмотры',rub(o.k.s),bd(g.paid?PS['Оплачено']:['ca','считаем'])));if(r)a.push(line('Итого',rub(r+o.k.s),null,1));a.push(el('p','mut',`${vw(o.k.v)} по ${rub(k.per1000)} за 1${NB}000. Считаем первые ${k.days} дней после выхода.`))}}
  else a.push(el('p','mut',k.text));
  return[el('div','earn',...a)]}
function money(c){const k=c.kpi,Z=states(c),a=[];if(!k)return[el('p','mut','Условия оплаты уточняем. Как только внесём, здесь появятся суммы.')];
  if(Z){a.push(el('dl','ex',el('dt','','Считаем'),el('dd','','доплата за просмотры, сумма меняется, пока идёт счёт'),el('dt','','К выплате'),el('dd','','есть счёт и акт, сумма точная, ждём перевода'),el('dt','','Выплачено'),el('dd','','деньги отправлены')));
    const DU=[...(k.groups||[]).filter(late).map(g=>({t:'Доплата, '+tenN(g).toLowerCase(),d:g.filed||'',sum:g.s})),...c.led.due];if(DU.length)a.push(el('h3','','К выплате'),...DU.map(x=>hist(x,c,['du','к выплате'])));
    a.push(el('h3','','История выплат'),...(c.led.paid.length?c.led.paid.map(x=>hist(x,c,PS['Оплачено'])):[el('p','mut','Выплат пока не было')]))}
  const fut=c.shoots.filter(s=>s.st in AT&&!(c.led?.due||[]).some(e=>e.t.startsWith(`Съёмка ${+s.n},`))&&rateOf({id:s.id+'-Р01'},c)&&planN(c,s));if(fut.length)a.push(el('h3','','После приёмки роликов'),...fut.map(s=>el('div','hs',el('div','',el('b','',`Съёмка ${+s.n}, ${rol(planN(c,s))}`),el('span','mut',`${planN(c,s)} × ${mon(rateOf({id:s.id+'-Р01'},c),c)}`)),el('b','v',mon(planN(c,s)*rateOf({id:s.id+'-Р01'},c),c)))));
  if(k.groups){a.push(el('h3','','Доплата за просмотры'),...(k.groups.length?[...k.groups].sort((x,y)=>(!!x.paid-!!y.paid)||x.n-y.n).map(g=>ten(g,k,c)):[el('p','mut','Начнём считать, когда выйдет первый ролик')]),el('details','rule',el('summary','','Как считается доплата'),...RULE(k)))}else a.push(el('h3','','Условия'),el('p','',k.text));
  a.push(el('p','mut sp','Предварительный расчёт по нашей договорённости. Увидели неточность, напишите в рабочий чат.'));return a}
const hist=(x,c,[cl,t])=>el('div','hs',el('div','',el('b','',x.t),el('span','mut',[x.d,...(x.p||[]).map(([n,v])=>n+' '+mon(v,c))].filter(Boolean).join(' · '))),el('span','hv',el('b','v',mon(x.sum,c)),el('span','ps '+cl,t)));
(async()=>{let p=null;const h=decodeURIComponent(location.hash.slice(1)).split('.');if(h.length===2){p=h;history.replaceState(null,'',location.pathname)}else try{p=JSON.parse(localStorage.getItem('cab'))}catch{}
  if(p){app.replaceChildren(el('p','mut','Открываем…'));if(await go(...p))return}login(h.length===2)})();

addEventListener('hashchange',()=>{if(location.hash.includes('.'))location.reload()});
