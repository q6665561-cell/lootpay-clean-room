Object.assign(sample,{
 'Аккаунты':['Начальный уровень • европейский регион','Основное издание • открыты все режимы','Продвинутый профиль • коллекция предметов','Стартовый комплект • регион СНГ'],
 'Предметы':['Набор для новичка','Коллекция сезонных предметов','Редкое оформление профиля'],
 'Подписка':['Индивидуальный план на месяц','Продление подписки на 3 месяца','Годовой тариф'],
 'Услуги':['Помощь с первоначальной настройкой','Индивидуальная консультация • 30 минут','Разбор вопросов • 1 час'],
 'Донат':['Малый набор','Стартовый набор','Большой набор'],
 'Игры':['Стандартное издание • ПК','Издание со всеми дополнениями','Набор для двоих'],
 'Карты':['Карта для выживания','Авторский мир • горный биом','Мини-игра для команды']
})
function offers(g,c){
 const [name,cats]=all[g],cat=cats[c]
 const list=db.lots.filter(i=>i.g===g&&i.c===c)
 if(g>=games.length)return list
 const variants=sample[cat]||[cat+' • стандарт',cat+' • расширенный набор',cat+' • индивидуальный подбор']
 const qty=8+(g*3+c*5)%9
 for(let k=0;k<qty;k++){
 const s=(g+c+k)%sellers.length,prime=k%3!==0,rating=3500+k*1200
 const region=['Европа','СНГ','Все регионы'][k%3]
 const title=g===0&&c===0?`CS2  •  ${prime?'Prime':'Без Prime'}  •  ${rating} CS Rating  •  ${k%2?'FACEIT':'Competitive'}`:
 `${name}  •  ${variants[k%variants.length]}  ·  ${['RU','EU','Global','СНГ','RU + EU'][k%5]}`
 const p=(cat==='Пополнение'?[109,535,1070]:[129,249,499,790])[k%(cat==='Пополнение'?3:4)]+(g*13+c*11+k*7)%89
 list.push({g,c,id:k,t:title,p,s,prime,rating,inventory:k%2===0,online:s%3!==2,auto:k%3===0,mode:k%2+1,type:k%3===2?2:1,desc:`${cat} для ${name}. ${k%3===0?'Автоматическая выдача сразу после оформления.':'Перед оформлением уточните у продавца наличие и срок выполнения.'}\n\nРегион предложения — ${region}. ${g===0&&c===0?(k%2?'Без инвентаря.':'В комплекте есть инвентарь.'):''}\n\nЕсли у вас остались вопросы об этом предложении, напишите в чат справа.`})
 }
 return list
}
function art(g){
 const [name,,type,,image]=all[g]
 return `<div class="art ${e(type)}">${image?`<img src="${e(image)}" alt="">`:''}
 <svg viewBox="0 0 800 800"><defs><path id="arc" d="M398 46 A354 354 0 0 0 46 400"/></defs>
 <text font-family="Arial Black,Arial" font-size="${Math.min(46,800/name.length)}" font-weight="900" fill="white"><textPath href="#arc" startOffset="6%">${e(name)}</textPath></text></svg></div>`
}
const tabs=(id,labels)=>`<div class="tabs" id="${id}">${labels.map((v,k)=>`<button class="${k?'':'active'}" onclick="setTab('${id}',${k})">${v}</button>`).join('')}</div>`
function marketPage(g,c){
 const [name,cats,,description]=all[g]
 const title=e(cats[c]+' '+name)
 document.title=cats[c]+' '+name+' — LootPay'
 if(!featured.includes(g)||db.recent?.length){
 db.recent=[g,...(db.recent||[]).filter(n=>n!==g)].slice(0,8);save()
 }
 const order=categoryOrder(g)
 return `<section class="wrap market">${art(g)}
 <div class="market-top"><h1>${title}</h1>
 <p>${e(description||'Сравните предложения игроков в разделе «'+cats[c]+'» для '+name+'. Посмотрите рейтинг продавца, изучите условия и задайте вопросы в чате до оформления заказа.')} <b>Подтвердите получение после проверки заказа.</b> <a href="help.html">Помощь</a></p>
 <nav class="categories ${order.length>4?'many':''}">${order.map((k,j)=>`<a href="${marketURL(g,k)}" class="category ${k===c?'active':''}" style="--d:${order.length===3?[110,125,190][j]:order.length>4?94:126}px"><span>${e(cats[k])}</span><small>${offers(g,k).length}</small></a>`).join('')}</nav></div>
 <div class="sheet">
 <div class="toolbar">
 <label class="toggle">Только продавцы онлайн<input type="checkbox" id="online" onchange="applyFilters()"></label>
 <label class="toggle"><span><span class="link">ϟ</span> Автоматическая доставка</span><input type="checkbox" id="auto" onchange="applyFilters()"></label>
 <input id="description" type="search" class="field" placeholder="Поиск по описанию" oninput="applyFilters()">
 <button class="link" id="more" onclick="$('filters').hidden=!$('filters').hidden">Фильтры <i class="caret"></i></button>
 <button class="btn border sell" onclick="sell(${g},${c})">Продать ${e(cats[c].toLowerCase())}</button></div>
 <div id="filters" class="filters" ${g===0&&c===0?'':'hidden'}>
 ${g===0&&c===0?`${tabs('typeTabs',['Все','Продажа','Аренда'])}
 <select class="field" id="inventory" onchange="applyFilters()"><option value="">Инвентарь</option><option value="1">С инвентарём</option><option value="0">Без инвентаря</option></select>
 <select class="field" id="prime" onchange="applyFilters()"><option value="">Prime</option><option value="1">С Prime</option><option value="0">Без Prime</option></select>
 <div class="range"><input class="field" id="rmin" type="number" min="0" placeholder="Рейтинг от" oninput="applyFilters()"><input class="field" id="rmax" type="number" min="0" placeholder="до" oninput="applyFilters()"></div>
 ${tabs('modeTabs',['Все','Competitive','FACEIT'])}`:''}
 <select id="sort" class="field" onchange="applyFilters()"><option value="0">По умолчанию</option><option value="1">Сначала дешевле</option><option value="2">Сначала дороже</option><option value="3">По рейтингу продавца</option></select>
 <input id="maxPrice" class="field" type="number" min="0" placeholder="Макс. цена, ₽" oninput="applyFilters()">
 <a href="${marketURL(g,c)}">Сбросить фильтры</a></div>
 <div class="offers-head"><span>Описание</span><button onclick="$('sort').value=3;applyFilters()">Продавец</button><button id="price" onclick="$('sort').value=$('sort').value==='1'?2:1;applyFilters()">Цена ↕</button></div>
 <div id="offers"></div>
 <p class="small">Тестовые предложения. Оплата отключена.</p></div></section>`
}
function applyFilters(){
 const val=id=>$(id)?.value||''
 const sort=val('sort')
 const list=offers(...args).filter(i=>(!filterType||i.type===filterType)&&(!filterMode||i.mode===filterMode)&&(!val('inventory')||Number(i.inventory)===+val('inventory'))&&(!val('prime')||Number(i.prime)===+val('prime'))&&(!val('rmin')||i.rating>=+val('rmin'))&&(!val('rmax')||i.rating<=+val('rmax'))&&(!$('online').checked||i.online)&&(!$('auto').checked||i.auto)&&(!val('maxPrice')||i.p<=+val('maxPrice'))&&norm(i.t+' '+(i.desc||'')).includes(norm(val('description'))))
 list.sort((a,b)=>sort==1?a.p-b.p:sort==2?b.p-a.p:sort==3?avg(b.s)-avg(a.s):0)
 $('price').textContent='Цена '+(sort==1?'↑':sort==2?'↓':'↕')
 $('offers').innerHTML=list.map(i=>{
 const url=link('offer',{g:i.g,c:i.c,id:i.id})
 const s=i.s
 return `<div class="offer"><a class="offer-title" href="${url}">${i.auto?'<strong class="link" title="Автоматическая доставка">ϟ </strong>':''}${e(i.t)}</a>
 <a href="${link('profile',{id:s})}" class="seller ${i.online?'here':'away'}"><span class="face">${avatar(s,36)}</span><span><b>${e(s<0?db.nick:sellers[s][0])}</b>
 ${s<0?'<small>Мой лот</small>':`<small><span class="stars">${stars(Math.round(avg(s)))}</span>${reviews(s).length}</small><small>на сайте ${s+2} мес.</small>`}</span></a>
 <a href="${url}" class="offer-price">${money(i.p)}</a></div>`
 }).join('')||`<div class="empty">Подходящих предложений нет. <a href="${marketURL(...args)}">Сбросить фильтры</a></div>`
}
function offerPage(g,c){
 const i=offers(g,c).find(x=>String(x.id)===query.get('id'))
 if(!i)return missing()
 const [name,cats]=all[g]
 return `<div class="wrap checkout">${art(g)}
 <a class="return" href="${marketURL(g,c)}"><span>‹</span> ${e(cats[c])} ${e(name)}</a>
 <section class="summary"><h1>Оформление заказа</h1>
 <h2>Краткое описание</h2><p>${e(i.t)}</p>
 <h2>Подробное описание</h2><p>${e(i.desc)}</p>
 ${i.s<0?'<a class="btn primary full" href="sales.html">Мои объявления</a>':`<h2>Способ оплаты</h2>
 <div class="payment">Демо-заказ <b id="total">${money(i.p)}</b></div>
 <details class="qty"><summary>Купить несколько штук</summary><label>Количество <input id="units" type="number" value="1" min="1" max="99" oninput="$('total').textContent=money(${i.p}*this.value)"></label></details>
 <button class="btn primary full" onclick="buy()">Купить</button>
 <p class="muted">Тестовая покупка без списания денег. После получения заказа вы сможете оставить отзыв.</p>
 ${reviewSection(i.s)}`}</section>
 ${i.s<0?'':chatPanel(i.s)}</div>`
}
function buy(){
 const i=offers(...args).find(x=>String(x.id)===query.get('id'))
 if(!i||i.s<0)return
 const qty=+$('units').value
 if(!Number.isInteger(qty)||qty<1||qty>99){$('units').closest('details').open=true;toast('Укажите от 1 до 99 штук');return}
 db.orders.unshift({...i,t:i.t+(qty>1?' × '+qty:''),p:i.p*qty,number:uid(),date:today(),done:false,review:null})
 if(save())go('orders')
}
