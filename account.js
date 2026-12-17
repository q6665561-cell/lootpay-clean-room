function ordersPage(){
return `<section class="wrap section"><h1>Покупки</h1>
${db.orders.map((o,k)=>`<article class="order">
<div class="row between"><b>№${String(o.number).slice(-7)}</b><b>${money(o.p)}</b></div>
<p>${e(o.t)}</p><p class="small">${e(catalog()[o.g][0])} · ${o.date}</p>
<button class="link" onclick="go('profile',${o.s})">${sellers[o.s][0]}</button>
<p style="color:${o.done?'#81bd2b':'#da891b'}">${o.done?'Завершён':'Ожидает подтверждения'}</p>
${o.done?`${o.review?`<div class="stars">${stars(o.review.n)}</div><p>${e(o.review.text)}</p>`:''}<button class="btn ${o.review?'border':'primary'}" onclick="reviewForm(${k})">${o.review?'Изменить отзыв':'Оставить отзыв'}</button>`:`<button class="btn primary" onclick="finishOrder(${k})">Подтвердить получение</button>`}
<button class="btn" onclick="go('chat',${o.s})">Чат</button>
<button class="link" style="margin:10px 5px" onclick="ticketForm(${k})">Помощь</button></article>`).join('')||'<div class="empty">У вас пока нет покупок.<br><button class="btn primary" onclick="go(\'home\')">Перейти в каталог</button></div>'}
<div class="notice">Все заказы демонстрационные.</div></section>`
}
function finishOrder(k){
let o=db.orders[k];if(!o||o.done)return
o.done=true;save();render();reviewForm(k)
}
function stars(n){return '★'.repeat(n)+`<span style="color:#ddd">${'★'.repeat(5-n)}</span>`}
function reviewForm(k){
let o=db.orders[k];if(!o?.done)return
chosenStars=o.review?.n||0
modal(o.review?'Изменить отзыв':'Оставить отзыв',`<div class="row">${avatar(o.s,45)}<div><b>${sellers[o.s][0]}</b><div class="muted">${e(o.t)} · ${money(o.p)}</div></div></div>
<form onsubmit="submitReview(event,${k})">
<label>Оценка продавца</label><div class="rate-input" id="rateInput">${[1,2,3,4,5].map(n=>`<button type="button" class="${n<=chosenStars?'lit':''}" aria-label="${n} из 5" onclick="chooseRating(${n})">★</button>`).join('')}</div>
<div class="small" id="rateLabel">${chosenStars?chosenStars+' из 5':'Выберите оценку'}</div>
<label>Комментарий</label>
<textarea class="field" id="reviewText" maxlength="1000" placeholder="Расскажите о покупке">${e(o.review?.text||'')}</textarea>
<button class="btn primary full">Сохранить отзыв</button>
${o.review?`<button class="btn full red" type="button" onclick="deleteReview(${k})">Удалить отзыв</button>`:''}
<button class="btn full" type="button" onclick="closeModal()">Позже</button></form>`)
}
function chooseRating(n){
chosenStars=n
Array.from($('rateInput').children).forEach((el,k)=>el.classList.toggle('lit',k<n))
$('rateLabel').textContent=['','Очень плохо','Плохо','Нормально','Хорошо','Отлично'][n]
$('rateLabel').style.color='#777'
}
function submitReview(ev,k){
ev.preventDefault()
let o=db.orders[k]
if(!o?.done)return
if(chosenStars<1||chosenStars>5){$('rateLabel').textContent='Сначала выберите оценку';$('rateLabel').style.color='#c80020';return}
o.review={n:chosenStars,text:$('reviewText').value.trim(),date:today()}
save();closeModal();go('profile',o.s)
}
function deleteReview(k){
if(!db.orders[k]?.review)return
db.orders[k].review=null;save();closeModal();render();toast('Отзыв удалён')
}
function reviews(s){
if(s<0)return[]
let own=db.orders.map((o,k)=>({o,k})).filter(({o})=>o.s===s&&o.done&&o.review).map(({o,k})=>({...o.review,product:o.t,p:o.p,k,mine:true}))
let comments=['Отличная работа, все детали учтены.','Получил заказ вовремя.','Всё соответствует описанию.','Быстро ответили на вопросы.','Хорошее качество.','Потребовалось немного больше времени.']
let demo=Array.from({length:8+s},(_,i)=>({n:i===4?4:i===6&&s%2===0?3:5,text:comments[(i+s)%comments.length],date:'В этом месяце',product:games[(i+s)%games.length][0],p:100+i*50,mine:false}))
return [...own,...demo]
}
function avg(s){
let r=reviews(s);return r.length?r.reduce((a,b)=>a+b.n,0)/r.length:0
}
function myReviews(){
let list=db.orders.map((o,k)=>({o,k})).filter(({o})=>o.review)
return `<section class="wrap section"><h1>Мои отзывы</h1>${list.map(({o,k})=>`<div class="order"><button class="row" onclick="go('profile',${o.s})">${avatar(o.s,38)}<b>${sellers[o.s][0]}</b></button><p>${e(o.t)}</p><div class="stars">${stars(o.review.n)}</div><p>${e(o.review.text)}</p><button class="btn border" onclick="reviewForm(${k})">Изменить отзыв</button></div>`).join('')||'<div class="empty">Вы ещё не оставляли отзывы.<br><button class="btn primary" onclick="go(\'orders\')">Мои покупки</button></div>'}</section>`
}
function cover(){
return `<div class="cover"><svg viewBox="0 0 380 120" preserveAspectRatio="xMidYMid slice">
<defs><radialGradient id="forest"><stop stop-color="#6caac0"/><stop offset=".5" stop-color="#274352"/><stop offset="1" stop-color="#080e19"/></radialGradient></defs>
<rect width="380" height="120" fill="url(#forest)"/>
<path d="M0 108 39 62 72 91 103 49 144 87 170 75 193 100 249 56 281 85 310 48 380 98V120H0Z" fill="#1c2b36"/>
<path d="M0 110 53 89 108 104 153 94 194 108 260 94 340 78 380 103V120H0Z" fill="#111821"/>
<g fill="none" stroke="#152632" stroke-linecap="round">
<path d="M197 103Q172 82 189 61Q207 37 181-8M185 67Q163 34 129 25T83 0M192 59Q223 41 234 12L270-11" stroke-width="12"/>
<path d="M180 64 147 50 108 51 77 31M151 45 120 8 95 0M194 57 242 46 281 12M222 37 202 7 217-10M174 22 154 12 144-6M130 28 100 33 64 14" stroke-width="5"/>
</g>
<g fill="#172c38" opacity=".78">${Array.from({length:48},(_,k)=>`<circle cx="${75+k*37%233}" cy="${-8+k*13%44}" r="${7+k%12}"/>`).join('')}</g>
<path d="M182 100 146 108 121 111 99 120H282L235 107Z" fill="#2f414a"/>
${[156,178,205].map((x,i)=>`<g transform="translate(${x} ${95+i%2*4})" fill="#0a111a"><circle cy="-12" r="3"/><path d="M-3-10H3L5 0 3 9H1V1H-1V9H-3L-5 0Z"/></g>`).join('')}
${Array.from({length:50},(_,i)=>`<circle cx="${32+i*43%323}" cy="${i*19%108}" r="${.3+i%3*.25}" fill="#f6a359" opacity=".8"/>`).join('')}
</svg></div>`
}
function profilePage(id=-1){
let own=id<0
let n=own?db.nick:sellers[id][0]
return `<section class="profile-top ${own?'personal':''}">
${cover()}<div class="profile-avatar">${avatar(id,70)}</div>
<div class="profile-name"><h1>${e(n)}</h1></div>
${own||id%3!==2?'<div class="online">Онлайн</div>':'<div class="muted">Был в сети недавно</div>'}
<div class="registered"><div class="section-label">Дата регистрации</div><div>${own?'12 декабря 2026':'14 февраля 2025, 12:30'}</div></div>
${own?'<button class="link" onclick="go(\'settings\')">Настройки профиля</button>':`<button class="btn primary" style="margin-bottom:20px" onclick="go('chat',${id})">Написать сообщение</button>`}
</section>${own?'':reviewSection(id)}`
}
function reviewSection(id){
let r=reviews(id)
return `<section class="review-section"><div class="review-wrap">
<div class="section-label">Отзывы</div><div class="review-box">
<div class="section-label" style="font-weight:400;margin:0">Рейтинг продавца</div>
<div class="rating-row"><div class="rating-big">${avg(id).toFixed(1)} <small>из 5</small></div>
<div class="rating-chart">${[5,4,3,2,1].map(n=>`<div class="chart-line"><span class="chart-stars">${'★'.repeat(n)}</span><span class="chart-bar"><i style="width:${r.filter(x=>x.n===n).length/r.length*100}%"></i></span></div>`).join('')}</div></div>
<div class="review-count">${r.length} отзывов</div>
<select class="review-filter" onchange="$('reviewList').innerHTML=reviewRows(${id},+this.value)">
<option value="0">Все отзывы</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} из 5</option>`).join('')}</select>
<div id="reviewList" style="margin-top:20px">${reviewRows(id,0)}</div></div></div></section>`
}
function reviewRows(id,filter){
return reviews(id).filter(r=>!filter||r.n===filter).map(r=>`<article class="review"><div class="review-head">${avatar(r.mine?-1:-2,40)}<div><div>${r.mine?'Ваш отзыв · ':''}${e(r.date)}</div><div class="review-product">${e(r.product)}, ${money(r.p)}</div><div class="stars">${stars(r.n)}</div></div></div><p>${e(r.text)}</p>${r.mine?`<button class="link" style="margin-top:8px" onclick="reviewForm(${r.k})">Изменить</button>`:''}</article>`).join('')||'<div class="empty">Таких отзывов нет</div>'
}
function messagesPage(){
let n=unreadCount()
let ids=Object.keys(db.threads).map(Number).sort((a,b)=>db.threads[b].stamp-db.threads[a].stamp)
return `<div class="chat-heading"><h1>Сообщения</h1>${n?`<span class="pill blue">${n}</span>`:''}</div>
<div class="contact-list">${ids.map(id=>{
let t=db.threads[id],last=t.messages.at(-1)
return `<button class="contact ${t.unread?'unread':''}" onclick="go('chat',${id})">${avatar(id,50)}
<div class="contact-body"><div class="contact-heading"><b>${sellers[id][0]}</b><time>${e(last?.time||'')}</time></div><div class="preview">${last?.mine?'Вы: ':''}${e(last?.text||'Начать диалог')}</div></div></button>`
}).join('')}</div>
<div class="wrap" style="margin-top:18px"><button class="link" onclick="demoMessage()">Получить тестовое сообщение</button><p class="small" style="margin-top:9px">Оранжевый фон обозначает непрочитанные сообщения. Все собеседники вымышлены.</p></div>`
}
function getThread(id){
db.threads[id]??={unread:0,stamp:Date.now(),messages:[]}
return db.threads[id]
}
function salesPage(){
return `<section class="wrap section"><div class="row between"><h1>Продажи</h1><button class="btn primary" onclick="sell()">Добавить</button></div>
${db.lots.map((i,k)=>`<article class="order"><div class="row between"><b>${e(i.t)}</b><b>${money(i.p)}</b></div><p>${e(catalog()[i.g][0])} · ${e(catalog()[i.g][1][i.c])}</p><p>${e(i.desc)}</p><button class="btn border" onclick="go('market',${i.g},${i.c})">В каталог</button> <button class="btn red" onclick="removeLot(${k})">Снять с продажи</button></article>`).join('')||'<div class="empty">У вас пока нет объявлений.</div>'}</section>`
}
function sell(g=0,c=0){
modal('Новое предложение',`<form onsubmit="saveLot(event)">
<label>Игра</label><select class="field" id="lotGame" onchange="lotCategories()">${catalog().map(([n],k)=>`<option value="${k}" ${g===k?'selected':''}>${e(n)}</option>`).join('')}</select>
<label>Категория</label><select class="field" id="lotCategory"></select>
<label>Название объявления</label><input id="lotName" class="field" required minlength="3" maxlength="90">
<label>Описание</label><textarea class="field" id="lotDesc" required maxlength="800"></textarea>
<label>Цена в рублях</label><input class="field" id="lotPrice" type="number" min="1" max="1000000" required>
<div class="notice">Лот будет сохранён в локальном каталоге.</div>
<button class="btn primary full">Разместить объявление</button></form>`)
lotCategories(c)
}
function lotCategories(c=0){
$('lotCategory').innerHTML=catalog()[+$('lotGame').value][1].map((v,i)=>`<option value="${i}" ${i===c?'selected':''}>${e(v)}</option>`).join('')
}
function saveLot(ev){
ev.preventDefault()
let t=$('lotName').value.trim(),desc=$('lotDesc').value.trim()
if(t.length<3||!desc)return
db.lots.unshift({id:uid(),g:+$('lotGame').value,c:+$('lotCategory').value,t,desc,p:+$('lotPrice').value,s:-1,auto:false,online:true,type:1,prime:false,inventory:false,mode:1,rating:0})
if(!save())return;go('sales');toast('Объявление сохранено')
}
function removeLot(k){
modal('Снять объявление?',`<p>${e(db.lots[k].t)}</p><button class="btn full red" onclick="db.lots.splice(${k},1);save();closeModal();render()">Снять с продажи</button><button class="btn full" onclick="closeModal()">Отмена</button>`)
}
function supportPage(){
return `<section class="wrap section"><h1>Поддержка</h1>
<p class="muted" style="margin:12px 0 20px">Создайте обращение или посмотрите ответы по предыдущим вопросам.</p>
<button class="btn primary" onclick="ticketForm()">Написать в поддержку</button>
<div class="notice">Обращения сохраняются в демоверсии. Ответить на них можно через локальную панель поддержки.</div>
<h3>Мои обращения</h3>${db.tickets.map((t,k)=>ticketCard(t,k,false)).join('')||'<div class="empty">У вас пока нет обращений.</div>'}
<button class="link" onclick="go('suggest')">Предложить новую страницу</button></section>`
}
function ticketCard(t,k,admin){
return `<div class="ticket"><div class="row between"><b>№${String(t.id).slice(-6)}</b><span class="status">${e(t.status)}</span></div><p><strong>${e(t.title)}</strong></p><p class="small">${e(t.category)} · ${e(t.date)}</p><p>${e(t.messages.at(-1).text)}</p><button class="btn border" onclick="openTicket(${k},${admin})">Открыть обращение</button></div>`
}
function ticketForm(order=-1){
let o=db.orders[order]
modal('Написать в поддержку',`<form onsubmit="createTicket(event)">
<label>Тема обращения</label><select id="ticketCategory" class="field"><option>Вопрос по заказу</option><option>Проблема с продавцом</option><option>Ошибка сайта</option><option>Предложение</option><option>Другое</option></select>
<label>Заголовок</label><input class="field" id="ticketTitle" required maxlength="100" minlength="3" value="${o?'Заказ №'+String(o.number).slice(-7):''}">
<label>Сообщение</label><textarea class="field" id="ticketText" required maxlength="2000" placeholder="Опишите ситуацию..."></textarea>
<div class="notice">Не указывайте пароли, банковские данные и коды подтверждения. Обращение останется в демоверсии.</div>
<button class="btn primary full">Создать обращение</button></form>`)
}
function createTicket(ev){
ev.preventDefault()
let title=$('ticketTitle').value.trim(),text=$('ticketText').value.trim()
if(title.length<3||!text)return
db.tickets.unshift({id:uid(),title,category:$('ticketCategory').value,date:today(),status:'Открыто',messages:[{staff:false,text,time:now()}]})
if(!save())return;go('support');toast('Обращение создано')
}
function openTicket(k,admin=false){
let t=db.tickets[k]
modal('Обращение №'+String(t.id).slice(-6),`<h3>${e(t.title)}</h3><p class="small">${e(t.category)} · ${e(t.status)}</p>
${t.messages.map(m=>`<div class="msg"><div class="msg-content"><strong class="${m.staff?'link':''}">${m.staff?'Поддержка':e(db.nick)}</strong><time>${e(m.time)}</time><p>${e(m.text)}</p></div></div>`).join('')}
${t.status!=='Закрыто'?`<form onsubmit="replyTicket(event,${k},${admin})"><textarea class="field" id="ticketReply" required maxlength="2000" placeholder="${admin?'Ответ сотрудника поддержки':'Дополнить обращение'}"></textarea><button class="btn primary full">Ответить</button></form><button class="btn full" onclick="closeTicket(${k})">Закрыть обращение</button>`:'<p class="muted">Обращение закрыто.</p>'}`)
}
function replyTicket(ev,k,admin){
ev.preventDefault()
let t=db.tickets[k],text=$('ticketReply').value.trim()
if(!text||t.status==='Закрыто')return
t.messages.push({staff:admin,text,time:now()})
t.status=admin?'Получен ответ':'Открыто'
save();render();openTicket(k,admin)
}
function closeTicket(k){
db.tickets[k].status='Закрыто';save();closeModal();render()
}
function suggestPage(){
return `<section class="wrap section"><h1>Предложить страницу</h1>
<p class="muted" style="margin:12px 0 20px">Предложите добавить игру, сервис или новую категорию в каталог.</p>
<button class="btn primary" onclick="suggestForm()">Создать предложение</button>
<div class="notice">После одобрения в демонстрационной панели новая страница появится на главной.</div>
<h3>Мои предложения</h3>${db.suggestions.map((s,k)=>suggestionCard(s,k,false)).join('')||'<div class="empty">Предложений ещё нет.</div>'}</section>`
}
function suggestForm(){
proposalImage=''
modal('Предложение страницы',`<form onsubmit="saveSuggestion(event)">
<label>Название игры или сервиса</label><input id="suggestName" class="field" required minlength="2" maxlength="50" placeholder="Например, Terraria">
<label>Категории через запятую</label><input id="suggestCats" class="field" required maxlength="250" placeholder="Ключи, Карты, Обучение">
<label>Описание страницы</label><textarea id="suggestDesc" class="field" required maxlength="700" placeholder="Какие товары будут на этой странице?"></textarea>
<label>Картинка для страницы</label><input type="file" id="suggestFile" accept="image/png,image/jpeg,image/webp" class="field" onchange="readPicture(this,'proposal')">
<img id="suggestPreview" class="file-preview" hidden alt="Предпросмотр">
<label>Стиль стандартной иллюстрации</label>
<select class="field" id="suggestArt"><option value="tech">Технологии</option><option value="mine">Кубический мир</option><option value="steam">Фэнтези</option><option value="star">Игровая звезда</option><option value="cs">Киберспорт</option></select>
<div class="notice">Если картинка не загружена, будет использована выбранная иллюстрация.</div>
<button class="btn primary full" id="sendProposal">Предложить страницу</button></form>`)
}
function readPicture(input,kind){
let f=input.files[0];if(!f)return
if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8000000){toast('Выберите изображение до 8 МБ');return}
let img=new Image(),url=URL.createObjectURL(f)
if(kind==='proposal')$('sendProposal').disabled=true
img.onload=()=>{
let canvas=document.createElement('canvas'),s=kind==='proposal'?600:200
canvas.width=canvas.height=s
let size=Math.min(img.width,img.height)
canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,s,s)
let data=canvas.toDataURL('image/jpeg',.78)
URL.revokeObjectURL(url)
if(kind==='proposal'){
proposalImage=data
if($('suggestPreview')){$('suggestPreview').src=data;$('suggestPreview').hidden=false;$('sendProposal').disabled=false}
}else{
db.avatar=data;save();render();toast('Аватарка изменена')
}
}
img.onerror=()=>{URL.revokeObjectURL(url);if($('sendProposal'))$('sendProposal').disabled=false;toast('Ошибка загрузки изображения')}
img.src=url
}
function saveSuggestion(ev){
ev.preventDefault()
let name=$('suggestName').value.trim(),description=$('suggestDesc').value.trim()
let categories=[...new Set($('suggestCats').value.split(',').map(t=>t.trim()).filter(Boolean))].slice(0,20)
if(name.length<2||!description||!categories.length)return
if(catalog().some(g=>g[0].toLowerCase()===name.toLowerCase())){
$('suggestName').setCustomValidity('Такая страница уже существует')
$('suggestName').reportValidity()
$('suggestName').oninput=()=>$('suggestName').setCustomValidity('')
return
}
db.suggestions.unshift({name,categories,description,art:$('suggestArt').value,image:proposalImage,status:'На рассмотрении',date:today()})
if(!save())return;go('suggest');toast('Предложение сохранено')
}
function suggestionCard(s,k,admin){
return `<article class="ticket"><div class="row between"><h3>${e(s.name)}</h3><span class="status">${e(s.status)}</span></div>
<p>${e(s.description)}</p><p class="small">${e(s.categories.join(' · '))}</p>
${s.image?`<img src="${e(s.image)}" class="file-preview" alt="Картинка страницы">`:''}
${s.status==='Одобрено'?`<button class="btn border" onclick="go('market',${s.pageId},0)">Открыть страницу</button>`:''}
${admin&&s.status==='На рассмотрении'?`<div class="row"><button class="btn primary" onclick="approvePage(${k})">Одобрить</button><button class="btn red" onclick="rejectPage(${k})">Отклонить</button></div>`:''}</article>`
}
function approvePage(k){
let s=db.suggestions[k]
if(s.status!=='На рассмотрении')return
if(catalog().some(g=>g[0].toLowerCase()===s.name.toLowerCase())){toast('Страница уже существует');return}
s.pageId=catalog().length
db.pages.push([s.name,s.categories,s.art,s.description,s.image])
s.status='Одобрено'
save();render();toast('Страница добавлена в каталог')
}
function rejectPage(k){db.suggestions[k].status='Отклонено';save();render()}
function adminPage(){
return `<section class="wrap section"><h1>Панель поддержки</h1>
<div class="notice">Локальная демонстрация работы сотрудника. Все данные находятся в этом браузере.</div>
<h2>Обращения <span class="pill blue">${db.tickets.filter(t=>t.status!=='Закрыто').length}</span></h2>
${db.tickets.map((t,k)=>ticketCard(t,k,true)).join('')||'<div class="empty">Нет обращений.</div>'}
<h2 style="margin-top:25px">Новые страницы <span class="pill blue">${db.suggestions.filter(s=>s.status==='На рассмотрении').length}</span></h2>
${db.suggestions.map((s,k)=>suggestionCard(s,k,true)).join('')||'<div class="empty">Нет предложений.</div>'}
</section>`
}
function settingsPage(){
return `<section class="settings"><h1>Настройки</h1>
<div class="settings-section"><h3>Личное</h3>${avatar(-1,115)}
<div class="settings-btns">
<button class="btn" onclick="$('avatarFile').click()">Изменить аватарку</button>
<input hidden id="avatarFile" type="file" accept="image/jpeg,image/png,image/webp" onchange="readPicture(this,'avatar')">
${['Изменить пароль','Привязать почту','Настроить 2FA','Карты и кошельки'].map(n=>`<button class="btn" onclick="demoSetting('${n}')">${n}</button>`).join('')}
</div></div>
<div class="settings-section"><h3>Оповещения</h3>
<div class="notice"><div class="notice-icon">!</div><p>Мы будем оповещать вас о непрочитанных сообщениях.</p></div>
<label class="toggle">Уведомления внутри сайта<input type="checkbox" ${db.notify?'checked':''} onchange="db.notify=this.checked;save();toast('Сохранено')"></label></div>
<div class="settings-section"><h3>Имя профиля</h3>
<form class="row" onsubmit="renameProfile(event)"><input class="field" id="newName" required maxlength="24" value="${e(db.nick)}"><button class="btn primary">Сохранить</button></form></div>
</section>`
}
function renameProfile(ev){
ev.preventDefault()
let n=$('newName').value.trim()
if(n){db.nick=n;save();header();toast('Имя сохранено')}
}
function demoSetting(title){
modal(title,'<p>Для этой функции необходимо подключение серверной части.</p><div class="notice">Настоящие пароли, банковские реквизиты и коды подтверждения не запрашиваются.</div><button class="btn primary full" onclick="closeModal()">Понятно</button>')
}
function financePage(){
return `<section class="wrap section"><h1>Финансы</h1><div class="section-label" style="margin-top:25px">Тестовый баланс</div><div class="balance">5 ₽</div><div class="notice">Пополнение, вывод и переводы отключены.</div><h3>История операций</h3><div class="order row between"><span>Демонстрационный баланс</span><b class="green">+5 ₽</b></div></section>`
}
function helpPage(){
return `<section class="wrap section"><h1>Помощь</h1>
<div class="order"><h3>Как оставить отзыв?</h3><p>Оформите тестовую покупку, откройте «Покупки» и подтвердите получение. После этого выберите оценку и напишите комментарий.</p></div>
<div class="order"><h3>Что означает оранжевый цвет?</h3><p>В этом диалоге есть непрочитанные сообщения. Откройте его, чтобы убрать выделение.</p></div>
<div class="order"><h3>Как добавить игру?</h3><p>Заполните предложение страницы, добавьте название, категории и изображение. Одобрить заявку можно в демонстрационной панели поддержки.</p><button class="btn border" onclick="go('suggest')">Предложить страницу</button></div>
<div class="order"><h3>Остались вопросы?</h3><button class="btn primary" onclick="go('support')">Написать в поддержку</button></div></section>`
}
function newsPage(){
return `<section class="wrap section"><h1>Новости</h1><div class="order"><h3>Обновление маркетплейса</h3><p>Теперь доступны отзывы после покупки, отдельные иллюстрации игровых разделов, расширенные фильтры и предложения новых страниц.</p></div><div class="order"><h3>Обратная связь</h3><p>Есть идея улучшения?</p><button class="btn border" onclick="go('support')">Написать нам</button></div></section>`
}
