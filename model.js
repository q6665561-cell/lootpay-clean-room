const $=id=>document.getElementById(id)
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const money=n=>Number(n).toLocaleString('ru-RU')+' ₽'
const now=()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
const today=()=>new Date().toLocaleDateString('ru-RU')
const uid=()=>Date.now()+Math.floor(Math.random()*1000)
const games=[
['Counter-Strike 2',['Аккаунты','Prime','FACEIT Premium','Арсенал','Скины','Обучение','Прочее'],'cs','Выбери подходящее предложение среди игроков Counter-Strike 2. Сравни условия, рейтинг продавца и стоимость. Для удобного поиска используй фильтры по инвентарю, Prime и игровому рейтингу.'],
['Minecraft',['Аккаунты','Ключи','Minecoins','Валюта','Донат','Предметы','Плащи','Коды','Услуги','Game Pass','Конфиги','Гайды','Ресурс-паки','Twitch Drops','Прочее'],'mine','Здесь собраны предложения для Minecraft. Сравни цены, выбери подходящую версию игры и изучи отзывы покупателей. В каталоге доступны авторские карты, текстуры, скины и другие игровые товары.'],
['Perplexity',['Подписка','Обучение','Услуги'],'tech','Подписки и услуги для работы с Perplexity. Сравни предложения и изучи отзывы продавцов.'],
['Steam',['Пополнение','Игры','Ключи','Подарки (Gifts)','Предметы','Услуги','Подарочные карты','Прочее'],'steam','Добро пожаловать в раздел Steam. Здесь можно изучить предложения пополнения баланса, подарочных карт и игровых ключей. Выбери нужную категорию, сумму и продавца.'],
['Roblox',['Робуксы','Предметы','Подарочные карты','Обучение','Услуги'],'mine','Игровые предметы, обучение созданию собственных проектов и подарочные карты.'],
['Brawl Stars',['Кристаллы','Brawl Pass','Обучение','Услуги'],'star','Выбери интересующий раздел и сравни предложения продавцов.'],
['Standoff 2',['Голда','Скины','Обучение','Прочее'],'cs','Предложения для игроков Standoff 2. Изучи описание товара и рейтинг продавца.'],
['Dota 2',['Предметы','Подписка','Обучение','Услуги'],'steam','Предметы, индивидуальные тренировки и разборы матчей.'],
['Fortnite',['В-баксы','Подарочные карты','Обучение'],'star','Каталог предложений для игроков Fortnite.'],
['Valorant',['Обучение','Услуги','Гайды'],'cs','Индивидуальные тренировки, игровые руководства и разборы записей матчей.'],
['Genshin Impact',['Кристаллы','Гайды','Помощь'],'steam','Игровые материалы, руководства и помощь с прохождением.'],
['ChatGPT',['Подписка','Обучение','Услуги'],'tech','Обучение работе с нейросетями и цифровые услуги.']
]
const sellers=[
['SkyForge','#396bb5','SF'],
['MintStudio','#20866f','MS'],
['AuroraLab','#7955b2','AL'],
['RedMaple','#bb5149','RM'],
['OrbitCraft','#bf8139','OC'],
['QuartzShop','#43485e','QS'],
['SilverFox','#617998','FX'],
['PixelHarbor','#ab6093','PH']
]
const defaults={
nick:'PlayerOne',avatar:'',notify:true,orders:[],lots:[],tickets:[],suggestions:[],pages:[],
threads:{
0:{unread:1,stamp:3,messages:[{mine:false,text:'Добрый день! Добавил описание новой карты и список изменений.',time:'12:42'}]},
1:{unread:0,stamp:2,messages:[{mine:false,text:'Подготовили новую подборку текстур для строительства.',time:'вчера'}]},
2:{unread:0,stamp:1,messages:[{mine:false,text:'Спасибо за интерес к нашей работе!',time:'14.12'}]}
}
}
let db=JSON.parse(JSON.stringify(defaults))
try{Object.assign(db,JSON.parse(localStorage.getItem('lootpay-demo-v1')||'{}'))}catch{}

const oldCount=games.length
let timer,filterType=0,filterMode=0,chosenStars=0,proposalImage=''
function save(){
  try{localStorage.setItem('lootpay-demo-v1',JSON.stringify(db));return true}
  catch{alert('Браузер не смог сохранить изменения. Проверьте свободное место и доступ к локальному хранилищу.');return false}
}
function catalog(){return [...games,...db.pages]}
function toast(text){
$('toast').textContent=text;$('toast').hidden=false
clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2600)
}
const dlg=$('modal')
function modal(title,content){
dlg.innerHTML=`<div class="dialog-head"><h2>${e(title)}</h2><button class="close" onclick="closeModal()" aria-label="Закрыть">×</button></div>${content}`
if(!dlg.open)dlg.showModal()
dlg.scrollTop=0
}
function closeModal(){if(dlg.open)dlg.close()}
dlg.addEventListener('click',ev=>{
let r=dlg.getBoundingClientRect()
if(ev.target===dlg&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))closeModal()
})
function avatar(id=-1,size=34){
let content,color='#17181b'
if(id===-1&&db.avatar)content=`<img src="${e(db.avatar)}" alt="Аватар">`
else if(id<0){
content=`<svg viewBox="0 0 100 100"><defs><linearGradient id="helm${size}" x2="0" y2="1"><stop stop-color="#b1b8c8"/><stop offset="1" stop-color="#636b7c"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="#17181b"/><path d="M25 72V43C25 29 36 17 50 17S75 29 75 43V72L59 83V55L66 53 68 47 54 50V67L50 70 46 67V50L32 47 34 53 41 55V83Z" fill="url(#helm${size})"/></svg>`
}else{
let p=sellers[id]
color=p[1]
content=`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><path d="M-20 100 100-20V35L35 100Z" fill="white" opacity=".12"/><path d="M0 10 100 100H40Z" fill="#000" opacity=".12"/><text x="50" y="63" font-size="37" text-anchor="middle" fill="#fff" font-weight="900">${p[2]}</text></svg>`
}
return `<span class="avatar" style="width:${size}px;height:${size}px;background:${color}">${content}</span>`
}
function unreadCount(){return Object.values(db.threads).filter(t=>t.unread>0).length}

