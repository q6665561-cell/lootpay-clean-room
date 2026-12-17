const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const read=file=>fs.readFileSync(file,'utf8')
let store={}
function open(name,search=''){
 const html=read(name==='home'?'index.html':name+'.html')
 const nodes={}
 function getElementById(id){
 return nodes[id]??={value:'',children:[],checked:false,hidden:false,innerHTML:'',style:{},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}}
 }
 const document={body:{dataset:{page:name}},getElementById,addEventListener(){}}
 const context=vm.createContext({document,location:{search},URLSearchParams,console,window:{addEventListener(){}},addEventListener(){},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},clearTimeout(){},setTimeout(){},alert:assert.fail})
 for(const match of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(read(match[1].split('/').pop()),context,{filename:match[1]})
 const run=script=>vm.runInContext(script,context)
 run('start()')
 const body=nodes.app.innerHTML
 assert.ok(body.length>60,name)
 for(const m of (body+nodes.links.innerHTML+nodes.menu.innerHTML).matchAll(/href="([^"?#]+\.html)/g))assert.ok(fs.existsSync(m[1]),m[1])
 return {run,nodes,body}
}
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){
 const name=file==='index.html'?'home':file.split('.')[0]
 const {body}=open(name,'?g=12&c=0&id=0&q=cs2')
 assert(!body.includes('Страница недоступна'),file)
}
const main=open('home')
console.log('Catalog',main.run('all.length'),main.run('all.reduce((a,g)=>a+g[1].length,0)'))
assert.equal(main.run("matches('кс2')[0][0]"),'Counter-Strike 2')
const market=open('market','?g=0&c=0')
market.run(`$('auto').checked=true;$('sort').value=1;applyFilters()`)
assert(market.nodes.offers.innerHTML.includes('Prime'))
const offer=open('offer','?g=0&c=0&id=1')
offer.run(`$('units').value=2;buy()`)
let orders=open('orders')
assert(orders.body.includes('× 2'))
orders.run("finishOrder(0);chooseRating(5);$('reviewText').value='Супер!';submitReview({preventDefault(){}},0)")
assert(open('profile','?id=1').body.includes('Супер!'))
open('chat','?id=1').run("$('msgText').value='<hello>';sendMessage({preventDefault(){}},1)")
assert(open('messages').body.includes('&lt;hello&gt;'))
open('sales').run("sell(0,0);$('lotGame').value=0;$('lotCategory').value=0;$('lotPrice').value=15;$('lotName').value='Мой лот';$('lotDesc').value='Карты';saveLot({preventDefault(){}})")
assert(open('market').nodes.offers.innerHTML.includes('Мой лот'))
open('support').run("$('ticketTitle').value='Обращение';$('ticketText').value='Тест';createTicket({preventDefault(){}})")
assert(open('admin').body.includes('Обращение'))
open('suggest').run("$('suggestName').value='Testing123';$('suggestDesc').value='test';$('suggestCats').value='One,Two';saveSuggestion({preventDefault(){}})")
open('admin').run('approvePage(0)')
assert(open('home').body.includes('Testing123'))
console.log('All tests passed')


