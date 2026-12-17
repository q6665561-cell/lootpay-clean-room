// The first twelve game IDs and their category order belong to the original LootPay file.
const groups = {
  rpg: ['Аккаунты','Валюта','Предметы','Услуги','Гайды','Прочее'],
  studio: ['Аккаунты','Подписка','Услуги','Обучение','Прочее'],
  pc: ['Аккаунты','Ключи','Дополнения','Прочее'],
  mobile: ['Аккаунты','Кристаллы','Донат','Услуги','Прочее'],
  action: ['Аккаунты','Скины','Обучение','Услуги','Прочее'],
  craft: ['Ключи','Карты','Предметы','Гайды','Прочее']
}
function addGame(name,categories,type='steam'){
  games.push([name,typeof categories==='string'?categories.split('|'):categories,type,''])
}
addGame('Abyss of Dungeons','Аккаунты|Донат|Прочее')
addGame('Acrobat',groups.studio,'tech')
addGame('Active Matter','Аккаунты|Ключи|Услуги|Twitch Drops|Прочее','cs')
addGame('Adobe',groups.studio,'tech')
addGame('AFK Arena','Аккаунты|Алмазы|Донат|Услуги|Гайды|Прочее')
addGame('AFK Journey','Аккаунты|Кристаллы дракона|Донат|Прочее')
addGame('After Effects','Аккаунты|Подписка|Услуги|Обучение|Шаблоны|Прочее','tech')
addGame('Age of Empires Mobile','Аккаунты|Empire Coins|Донат|Услуги|Прочее')
addGame('Age of Mythology: Retold','Аккаунты|Ключи|Дополнения|Game Pass|Прочее')
addGame('Age of Origins','Аккаунты|Золото|Монеты|Донат|Услуги|Прочее')
addGame('Age of Wonders 4',groups.pc)
addGame('AI Limit',groups.pc)
addGame('Claude','Аккаунты|Подписка|Токены|Услуги|Прочее','tech')
addGame('DeepSeek','Аккаунты|Пополнение баланса API|API-ключ|Услуги','tech')
games[11][1].push('Аккаунты','Токены','Промокоды','Прочее')
games[2][1].push('Аккаунты')
addGame('Gemini','Аккаунты|Подписка|Промо|Токены|Услуги','tech')
games[0][1].push('Буст','Тренировки')
games[1][1].push('Онлайн активации')
games[3][1].push('DLC','Игры в подарок')
games[3][2]='tech'
for(const [group,art,names] of [
  ['rpg','steam','Aion|Aion 2|Aion Classic|Aion Legacy|Albion Online|Allods Online|ArcheAge|Black Desert|Blade & Soul|Blue Protocol|Diablo IV|Dragon Nest|EVE Online|Final Fantasy XIV|Guild Wars 2|Honkai: Star Rail|Jade Dynasty|Lineage 2|Lineage 2 Classic|Lost Ark|MapleStory|Neverwinter|New World|Path of Exile|Path of Exile 2|Perfect World|Ragnarok Online|Red Dead Online|RuneScape|Skyforge|The Elder Scrolls Online|Throne and Liberty|Trove|Warcraft|Warframe|World of Warcraft|WoW Classic|Wuthering Waves|Аллоды Онлайн|Мир танков|Мир кораблей'],
  ['action','cs','Apex Legends|Arena Breakout|Armored Warfare|Battlefield 6|Call of Duty|Call of Duty Mobile|CrossFire|Deadlock|Destiny 2|Escape from Tarkov|Free Fire|Halo Infinite|Hell Let Loose|Marvel Rivals|Overwatch 2|Point Blank|PUBG|PUBG Mobile|Quake Champions|Rainbow Six Siege|Ready or Not|Rust|Squad|Team Fortress 2|THE FINALS|War Thunder|Warface|World of Tanks|World of Warships|XDefiant'],
  ['mobile','steam','Arknights|Azur Lane|Blue Archive|Clash of Clans|Clash Royale|Cookie Run: Kingdom|Dragon City|Empires & Puzzles|Hay Day|Honkai Impact 3rd|Idle Heroes|Identity V|King of Avalon|League of Legends|Lords Mobile|Mobile Legends|One Piece Bounty Rush|Pokémon GO|Raid: Shadow Legends|Rise of Kingdoms|Soul Knight|Summoners War|Teamfight Tactics|Wild Rift|Zenless Zone Zero|Герои Войны и Денег'],
  ['studio','tech','Amazon|Android|Apple Music|AutoCAD|Blender|Canva|CapCut|Cinema 4D|Cursor|DaVinci Resolve|Discord|Figma|FL Studio|GeForce NOW|GitHub|Google Play|Illustrator|Kling AI|Lightroom|Midjourney|Notion|Office|Photoshop|PlayStation|Premiere Pro|Spotify|Suno|Telegram|Twitch|Unity|Unreal Engine|VK|Windows|Xbox|YouTube|Zoom|Яндекс Плюс'],
  ['craft','mine','ARK: Survival Evolved|Astroneer|Cities: Skylines|Core Keeper|Don’t Starve Together|Factorio|Garry’s Mod|Hytale|Lego Worlds|Palworld|Raft|Satisfactory|Stardew Valley|Subnautica|Terraria|The Sims 4|Valheim|Vintage Story|7 Days to Die'],
  ['pc','tech','Among Us|Assetto Corsa|BeamNG.drive|Cyberpunk 2077|Detroit: Become Human|EA Sports FC|Euro Truck Simulator 2|F1 25|Fall Guys|Forza Horizon 5|GTA V|GTA 5 RP|Just Cause 4|Kerbal Space Program|Need for Speed|Rocket League|Trackmania|Watch Dogs|Wreckfest|3DMark'],
  ['pc','steam','Baldur’s Gate 3|Black Myth: Wukong|Civilization VII|Dark Souls III|Elden Ring|God of War|Hades II|Hogwarts Legacy|Hollow Knight|Horizon Forbidden West|It Takes Two|Kingdom Come: Deliverance II|Lies of P|Monster Hunter Wilds|No Man’s Sky|Ori and the Will of the Wisps|Persona 5|Resident Evil 4|Sekiro|The Witcher 3|Undertale|V Rising|XCOM 2|Yakuza 0|Zelda']
]) for(const name of names.split('|')) addGame(name,groups[group],art)

const featured = ['ChatGPT','Claude','Counter-Strike 2','DeepSeek','Gemini','Minecraft','Perplexity','Steam'].map(name=>games.findIndex(g=>g[0]===name))
function categoryOrder(g){
  const first={11:[3,0,4,5,6],2:[3,0,2],0:[0,1,2,3,4,7,5,6],1:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,14]}
  return first[g] || catalog()[g][1].map((_,k)=>k)
}
