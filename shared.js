const page=document.body.dataset.page
const query=new URLSearchParams(location.search)

const home='index.html'
const args=[Number(query.get('g')),Number(query.get('c'))]
const personId=Number(query.get('id')??(page==='profile'?-1:0))
const all=catalog()
const link=(p,values={})=>(p==='home'?home:p+'.html')+(Object.keys(values).length?'?'+new URLSearchParams(values):'')
const marketURL=(g,c=categoryOrder(g)[0])=>link('market',{g,c})
function go(p,a,b){
  location.href=p==='market'?marketURL(a,b):link(p,a===undefined?{}:{id:a})
}
if(db.library!==2){
  // The original file appended custom game IDs immediately after the first 12.
  const shift=games.length-oldCount
  for(const entry of [...db.lots,...db.orders]) if(entry.g>=oldCount)entry.g+=shift
  for(const item of db.suggestions) if(item.pageId>=oldCount)item.pageId+=shift
  db.library=2
}
const badge=n=>n?` <span class="pill">${n}</span>`:''
function header(){
 const count=unreadCount()
 $('search').placeholder='Поиск по '+all.length+' играм'
 $('account').innerHTML=avatar()+'<i class="caret"></i>'
 $('links').innerHTML=`<details><summary>Помощь <i class="caret"></i></summary><div class="dropdown">
 <a href="${link('help')}">Частые вопросы</a><a href="${link('support')}">Поддержка</a><a href="${link('suggest')}">Предложить страницу</a></div></details>
 <a href="${link('news')}">Новости</a><span></span>
 <a href="${link('orders')}">Покупки${badge(db.orders.filter(o=>!o.done).length)}</a>
 <a href="${link('messages')}">Сообщения${badge(count)}</a>
 <a href="${link('finance')}">Финансы${badge('5 ₽')}</a>`
 $('menu').innerHTML=`<a href="${link('profile')}"><b>${e(db.nick)}</b> <small>Профиль</small></a>`+
 [['orders','Покупки',db.orders.length],['sales','Продажи',db.lots.length],['messages','Сообщения',count],['finance','Финансы','5 ₽'],['myreviews','Мои отзывы'],['settings','Настройки'],['help','Помощь'],['support','Поддержка'],['suggest','Предложить страницу'],['admin','Демо-панель поддержки'],['home','Главная']].map(([p,title,n])=>`<a href="${link(p)}">${title}${badge(n)}</a>`).join('')
}
function closeMenus(except){
 if(except!=='menu'){$('menu').hidden=true;$('account').setAttribute('aria-expanded','false')}
 if(except!=='search')$('results').hidden=true
 if(except!=='help')$('links').querySelector('details').open=false
}
$('account').onclick=()=>{
 closeMenus('menu')
 $('menu').hidden=!$('menu').hidden
 $('account').setAttribute('aria-expanded',!$('menu').hidden)
}
document.addEventListener('click',ev=>{
 if(!ev.target.closest('#account'))closeMenus(ev.target.closest('.search')?'search':ev.target.closest('details')?'help':'')
})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')closeMenus()
 if(ev.key==='/'&&!dlg.open&&!ev.target.matches('input,textarea,select')){ev.preventDefault();$('search').focus()}
})
const norm=v=>v.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,'')
function matches(q){
 const words=q.toLowerCase().trim().split(/\s+/).map(norm).filter(Boolean)
 if(!words.length)return []
 const results=[]
 const aliases=['cs2 кс2 ксго csgo','майнкрафт майн','перплексити','стим','роблокс','бравл старс','стандофф','дота','фортнайт','валорант','геншин','чатгпт']
 const found=v=>words.every(w=>v.includes(w))
 all.forEach(([n,cats],g)=>{
  let base=norm(n+' '+(aliases[g]||''))
  if(found(base))results.push([n,'Все предложения',marketURL(g),norm(n)===norm(q)?0:1])
  else cats.forEach((v,c)=>{if(found(base+norm(v)))results.push([n,v,marketURL(g,c),2])})
 })
 for(const lot of db.lots)if(found(norm(all[lot.g][0]+lot.t)))results.push([lot.t,all[lot.g][0],link('offer',{g:lot.g,c:lot.c,id:lot.id}),1])
 return results.sort((a,b)=>a[3]-b[3]||a[0].localeCompare(b[0]))
}
const hitRow=([n,sub,url])=>`<a href="${url}"><b>${e(n)}</b><small>${e(sub)}</small></a>`
const noHits=()=>`<div class="empty">Ничего не найдено. <a href="${link('suggest')}">Предложить игру</a></div>`
const searchBox=$('search')
let selected=-1
function searchList(){
 closeMenus('search')
 let q=searchBox.value.trim()
 selected=-1
 $('results').hidden=!q
 if(!q)return
 const hits=matches(q)
 $('results').innerHTML=hits.length?hits.slice(0,10).map(hitRow).join('')+`<a href="${link('search',{q})}">Все результаты (${hits.length})</a>`:noHits()
}
searchBox.onfocus=searchBox.oninput=searchList
$('find').onclick=()=>searchBox.value.trim()?location.assign(link('search',{q:searchBox.value.trim()})):searchBox.focus()
searchBox.onkeydown=ev=>{
 const items=[...$('results').querySelectorAll('a')]
 if(ev.key==='Enter'){if(!$('results').hidden&&items.length&&!$('results').querySelector('.empty'))items[Math.max(0,selected)].click();else $('find').click()}
 if(['ArrowDown','ArrowUp'].includes(ev.key)&&items.length&&!$('results').hidden){
 ev.preventDefault()
 selected=ev.key==='ArrowDown'?(selected+1)%items.length:selected<=0?items.length-1:selected-1
 items.forEach((a,i)=>a.classList.toggle('highlight',i===selected))
 items[selected].scrollIntoView({block:'nearest'})
 }
}
function messageRows(id){
 return getThread(id).messages.map(m=>`<article class="msg">${avatar(m.mine?-1:id,36)}<div class="msg-content"><strong>${e(m.mine?db.nick:sellers[id][0])}</strong><time>${e(m.time)}</time><p>${e(m.text)}</p></div></article>`).join('')
}
function chatPanel(id){
 const t=getThread(id)
 if(t.unread){t.unread=0;save();header()}
 const profile=link('profile',{id})
 return `<aside class="talk">
  <div class="conv-head"><a class="person" href="${profile}">${avatar(id,48)}<span><b>${sellers[id][0]}</b><small class="${id%3===2?'muted':'green'}">${id%3===2?'Не в сети':'Онлайн'}</small></span></a>
  <button class="btn" aria-label="Оповещения" onclick="db.notify=!db.notify;save();this.textContent=db.notify?'Оповещения вкл.':'Оповещения выкл.'">${db.notify?'Оповещения вкл.':'Оповещения выкл.'}</button>
  <a class="btn" href="${link('support')}" title="Поддержка">!</a></div>
  <div id="msgBody" aria-live="polite">${t.messages.length?messageRows(id):`<div class="chat-welcome"><div class="stars">${stars(Math.round(avg(id)))}</div><a href="${profile}">Отзывы продавца (${reviews(id).length})</a><p>Напишите продавцу<br>перед оформлением</p></div>`}</div>
  <form class="compose" onsubmit="sendMessage(event,${id})"><input aria-label="Сообщение" autocomplete="off" maxlength="1000" id="msgText" placeholder="Написать..." required><button aria-label="Отправить">➜</button></form></aside>`
}
function scrollChat(){if($('msgBody'))$('msgBody').scrollTop=$('msgBody').scrollHeight}
function incoming(id,text){
 let t=getThread(id)
 t.messages.push({mine:false,text,time:now()});t.stamp=Date.now()
 if(!$('msgBody'))t.unread++
 save();header()
 if(page==='messages')render()
 else if($('msgBody')){$('msgBody').innerHTML=messageRows(id);scrollChat()}
 if(db.notify)toast('Новое сообщение от '+sellers[id][0])
}
function demoMessage(){incoming(sellers.findIndex((s,i)=>!db.threads[i]?.unread) < 0?0:sellers.findIndex((s,i)=>!db.threads[i]?.unread),'Добрый день! В моём каталоге появились новые предложения.')}
function sendMessage(ev,id){
 ev.preventDefault()
 let text=$('msgText').value.trim()
 if(!text)return
 let t=getThread(id)
 t.messages.push({mine:true,text,time:now()});t.stamp=Date.now();save()
 $('msgText').value='';$('msgBody').innerHTML=messageRows(id);scrollChat()
 setTimeout(()=>incoming(id,'Спасибо за сообщение! Это демонстрационный автоответ.'),1300)
}
function chatPage(){
 return `<div class="wrap inbox"><div>${messagesPage()}</div>${chatPanel(personId)}</div>`
}
function reviewsPage(){
 return `<section class="section wrap"><h1>Отзывы покупателей</h1>${sellers.map(([n],id)=>`<article class="order"><a href="${link('profile',{id})}">${avatar(id,40)} <b>${n}</b></a> <span class="stars">${stars(Math.round(avg(id)))}</span> ${avg(id).toFixed(1)}<p>${e(reviews(id)[0].text)}</p></article>`).join('')}</section>`
}
function render(){
 header()
 const view={home:()=>homePage(),market:()=>marketPage(...args),offer:()=>offerPage(...args),search:()=>searchPage(),messages:messagesPage,chat:chatPage,profile:()=>profilePage(personId),settings:settingsPage,orders:ordersPage,sales:salesPage,finance:financePage,support:supportPage,suggest:suggestPage,admin:adminPage,myreviews:myReviews,help:helpPage,news:newsPage,reviews:reviewsPage}
 const invalid=(['profile','chat'].includes(page)&&!sellers[personId]&&!(page==='profile'&&personId===-1))||(['market','offer'].includes(page)&&!all[args[0]]?.[1][args[1]])
 $('app').innerHTML=invalid?missing():view[page]()
 if(page==='market'&&$('offers'))applyFilters()
 scrollChat()
 $('footer').innerHTML=`<div class="footer-inner"><div class="footer-links">© 2026 LootPay
 <a href="${link('help')}">Помощь</a><a href="${link('support')}">Контакты</a><a href="${link('suggest')}">Предложить страницу</a><a href="${link('reviews')}">Отзывы</a>
 <button class="link" onclick="modal('Конфиденциальность','Данные остаются в вашем браузере. Настоящие платежи отключены.')">Конфиденциальность</button></div>
 <div class="footer-note"><b>LOOTPAY</b>Локальная демоверсия игровой площадки</div></div>`
}
function missing(){return `<div class="empty">Страница недоступна. <a href="${home}">Открыть каталог</a></div>`}
function start(){
 render()
 if(page==='home'&&location.hash)requestAnimationFrame(()=>$(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView())
 window.addEventListener('pageshow',ev=>{
 if(ev.persisted){Object.assign(db,JSON.parse(localStorage.getItem('lootpay-demo-v1')||'{}'));if(page==='market'){header();applyFilters()}else render()}
 })
}

