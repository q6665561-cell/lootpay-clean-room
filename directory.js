function tile(g){
 const [name,categories]=all[g]
 const order=categoryOrder(g)
 return `<article class="game"><h3><a href="${marketURL(g)}">${e(name)}${g===3?' 🔥':''}</a></h3>
 <div>${order.map(k=>`<a href="${marketURL(g,k)}">${e(categories[k])}</a>`).join(' <span>·</span> ')}</div></article>`
}
function promo(){
 const total=sellers.reduce((n,_,id)=>n+reviews(id).length,0)
 return `<aside class="promo">
 <a href="#games" class="corner">${all.length} игр<br>и сервисов</a>
 <div class="chest">
 <svg viewBox="0 0 800 800" aria-label="Игровой каталог" role="img">
 <defs><path id="ring" d="M75 465 A333 333 0 0 1 674 210"/>
 <linearGradient id="wash" x1="0" y1=".5" x2="1" y2=".3"><stop stop-color="#b6e8ff"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#d0edff"/></linearGradient>
 <filter id="rough" x="-10%" y="-20%" width="120%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".025 .19" numOctaves="3" result="cloud"/><feDisplacementMap in="SourceGraphic" in2="cloud" scale="25"/></filter></defs>
 <path d="M39 312 Q125 -25 557 24 L531 130 Q226 80 114 349Z" fill="url(#wash)" filter="url(#rough)"/>
 <text font-family="Arial Black,Arial" font-weight="1000" font-size="54" letter-spacing="-1" fill="#1560c9" stroke="#1560c9" stroke-width="1.6"><textPath href="#ring" startOffset="15%" textLength="633" lengthAdjust="spacingAndGlyphs">ИГРОВОЙ КАТАЛОГ</textPath></text></svg>
 <a href="#games" class="hero-btn">В КАТАЛОГ</a></div>
 <a href="${link('news')}" class="circle-link"><svg viewBox="0 0 32 32"><path fill="white" d="M3 15 28 4Q31 3 30 7L26 27Q25 30 22 28L14 22 10 26 11 19 24 8 8 17 3 16Z"/></svg>Новости<br>LootPay</a>
 <a href="${link('reviews')}" class="circle-link feedback"><svg viewBox="0 0 32 32"><path fill="white" d="M16 1 20 11 31 12 23 19 25 30 16 24 7 30 9 19 1 12 12 11Z"/></svg>${total}<br>отзывов</a></aside>`
}
function homePage(){
 const groups=new Map()
 for(const [g,[name]] of all.entries()){
   const letter=/[a-zа-яё]/i.test(name[0])?name[0].toUpperCase():'0'
   if(!groups.has(letter))groups.set(letter,[])
   groups.get(letter).push(g)
 }
 const alphabet=[...groups.keys()].sort((a,b)=>a==='0'?1:b==='0'?-1:a.localeCompare(b,'en'))
 const recent=[...new Set([...(db.recent||[]),...featured])].filter(g=>all[g]).slice(0,8).sort((a,b)=>all[a][0].localeCompare(all[b][0],'en'))
 return `<div class="wrap billboard">${promo()}</div>
 <section class="favourites"><div class="wrap index"><h2>Ваши<br>игры</h2><div class="tiles">${recent.map(tile).join('')}</div></div></section>
 <div class="wrap index catalogue" id="games">
 <nav class="alphabet" aria-label="По алфавиту">${alphabet.map(l=>`<a href="#letter-${l}">${l}</a>`).join('')}</nav>
 <div>${alphabet.map(l=>`<section class="letter" id="letter-${l}"><h2>${l}</h2><div class="tiles">${groups.get(l).sort((a,b)=>all[a][0].localeCompare(all[b][0],'en',{numeric:true})).map(tile).join('')}</div></section>`).join('')}
 <div class="order"><h3>Не нашли нужную игру?</h3><a class="btn border" href="${link('suggest')}">Предложить страницу</a></div></div></div>
 <a href="#" class="top-link" aria-label="Наверх" hidden>↑</a>`
}
function searchPage(){
 const q=query.get('q')||''
 searchBox.value=q
 return `<section class="wrap section"><h1>Поиск «${e(q)}»</h1><div class="hits">${matches(q).map(hitRow).join('')||noHits()}</div></section>`
}
addEventListener('scroll',()=>{const t=document.querySelector('.top-link');if(t)t.hidden=scrollY<500},{passive:true})
