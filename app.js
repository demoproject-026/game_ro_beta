
// app.js v2 - updated per user requests (no auto-exp, mp bar, NPCs, map highlight, UI repositioning)
const CLASSES = {
  sword: {name:'นักดาบ',type:'melee',icon:'🗡️',base:{str:6,agi:2,vit:5,int:1,dex:2,luk:1},skills:[
    {k:'z',name:'ฟันธรรมดา',desc:'โจมตีเป้าหมายใกล้ 1 ช่อง (5s)'},
    {k:'x',name:'หมุนฟัน',desc:'โจมตีรอบตัว สร้างความเสียหายแบบกว้าง (10s)'},
    {k:'c',name:'พุ่งชน',desc:'พุ่งไปข้างหน้าและชนเป้าหมาย สร้างความเสียหายสูง (15s)'}
  ]},
  archer: {name:'นักธนู',type:'ranged',icon:'🏹',base:{str:2,agi:4,vit:3,int:1,dex:6,luk:1},skills:[
    {k:'z',name:'ยิงธนู',desc:'ยิงเป้าหมายระยะไกล 2 ช่อง (5s)'},
    {k:'x',name:'ลูกศรชุด',desc:'ยิงหลายดอกพร้อมกัน (10s)'},
    {k:'c',name:'กับดัก',desc:'วางกับดักบนพื้น (15s)'}
  ]},
  mage: {name:'นักเวท',type:'ranged',icon:'🔮',base:{str:1,agi:2,vit:2,int:7,dex:3,luk:1},skills:[
    {k:'z',name:'เวทย์พื้นฐาน',desc:'โจมตีเวทระยะไกล 2 ช่อง (5s)'},
    {k:'x',name:'ลูกไฟ',desc:'เวทย์เป้าหมายเดี่ยวแรง (10s)'},
    {k:'c',name:'ระเบิด',desc:'เวทบริเวณรอบตัว (15s)'}
  ]},
  thief: {name:'โจร',type:'melee',icon:'🥷',base:{str:5,agi:6,vit:3,int:1,dex:2,luk:2},skills:[
    {k:'z',name:'ฟันข้าง',desc:'โจมตีใกล้ - โอกาสคริติคอลสูง (5s)'},
    {k:'x',name:'ลอบโจมตี',desc:'โจมตีแรงแบบลอบ (10s)'},
    {k:'c',name:'ล่องหน',desc:'หายตัวหนีออกจากการต่อสู้ (15s)'}
  ]},
  merchant: {name:'พ่อค้า',type:'melee',icon:'💰',base:{str:4,agi:2,vit:4,int:1,dex:2,luk:3},skills:[
    {k:'z',name:'ฟาด',desc:'โจมตีใกล้ (5s)'},
    {k:'x',name:'เรียกสินค้า',desc:'เพิ่มช่องกระเป๋าชั่วคราว (10s)'},
    {k:'c',name:'ตลาด',desc:'ขายของชิ้นเดียวทันที (15s)'}
  ]},
  priest: {name:'นักบวช',type:'ranged',icon:'✝️',base:{str:1,agi:2,vit:4,int:6,dex:3,luk:1},skills:[
    {k:'z',name:'ฟื้นฟู',desc:'ฮีลพื้นฐานให้ผู้เล่น (5s)'},
    {k:'x',name:'เกราะศักดิ์สิทธิ์',desc:'บัฟป้องกัน (10s)'},
    {k:'c',name:'การปลดปล่อย',desc:'เวทย์แรง (15s)'}
  ]},
};

let state = {
  selectedClass:'sword', name:'', level:1, exp:0, expToNext:100, statPoints:0,
  stats:{str:0,agi:0,vit:0,int:0,dex:0,luk:0},
  money:0, inventory:[], bagSize:16, skillsUnlocked:{z:true,x:false,c:false},
  mapId:1, quest:null, lastPlayedClass:'sword', equipped:{weapon:null,armor:null},
  // created = true after player finishes character creation
  created: false
};

let uiSettings = {
  dpad: { visible: true, x: 12, y: 'auto', bottom: 12, scale: 1, left: 12, top: 'auto', right: 'auto' },
  skills: { visible: true, x: 'auto', y: 'auto', bottom: 12, scale: 1, left: 'auto', top: 'auto', right: 12 },
  logCollapsed: false,
};

// hero sprite filenames mapping (files located in assets/hero)
const HERO_FILES = {
  sword: 'swordsman-t.png',
  archer: 'archer-t.png',
  mage: 'mage-t.png',
  merchant: 'merchant-t.png',
  thief: 'thief-t.png',
  priest: 'acolyte-t.png'
};
const HERO_IMAGES = {};
// preload hero sprites
Object.keys(HERO_FILES).forEach(k=>{
  try{
    const img = new Image(); img.src = `assets/hero/${HERO_FILES[k]}`;
    HERO_IMAGES[k] = img;
  }catch(e){ HERO_IMAGES[k] = null; }
});

// NPC sprite filenames mapping (files located in assets/npc)
const NPC_FILES = {
  quest: 'npc-1.png',   // เควสรายวัน
  shop: 'npc-2.png',    // ขายของ
  enchant: 'npc-3.png'  // ตีบวก
};
const NPC_IMAGES = {};
// preload NPC sprites
Object.keys(NPC_FILES).forEach(k => {
  const img = new Image();
  img.src = `assets/npc/${NPC_FILES[k]}`;
  NPC_IMAGES[k] = img;
});

// Monster sprite filenames mapping (files located in assets/monster)
const MONSTER_FILES = {
  2: 'mon-2.png', // แผนที่ 2
  3: 'mon-3.png', // แผนที่ 3
  4: 'mon-4.png', // แผนที่ 4
  // Note: Map 1 has no monsters, Map 5 has a special boss.
};
const MONSTER_IMAGES = {};
// preload monster sprites
Object.keys(MONSTER_FILES).forEach(k => {
  const img = new Image();
  img.src = `assets/monster/${MONSTER_FILES[k]}`;
  MONSTER_IMAGES[k] = img;
});

// Preload the new boss image
try {
    const bossImage = new Image();
    bossImage.src = 'assets/monster/boss_word.png';
    MONSTER_IMAGES['boss_map5'] = bossImage;
} catch(e) { console.warn('Failed to load boss image', e); }
// Simple AudioManager: preload audio elements and provide play helpers
const AudioManager = (function(){
  const files = {
    lobby: 'assets/audio/lobby-music.mp3',
    map1: 'assets/audio/map1-music.mp3', 
    map2: 'assets/audio/map2-music.mp3', 
    map2_alt: 'assets/audio/map2-2-music.mp3', // เพลงเสริมสำหรับแผนที่ 2
    map3: 'assets/audio/map3-music.mp3', 
    map3_alt: 'assets/audio/map3-2-music.mp3', // เพลงเสริมสำหรับแผนที่ 3
    map4: 'assets/audio/map4-music.mp3', 
    map4_alt: 'assets/audio/map4-2-music.mp3', // เพลงเสริมสำหรับแผนที่ 4
    map5: 'assets/audio/map5-music.mp3',
    map5_alt: 'assets/audio/map5-2-music.mp3', // เพลงเสริมสำหรับแผนที่ 5
  sfxAttack: 'assets/audio/sfx-attack.mp3', sfxSkill: 'assets/audio/sfx-skill.wav', sfxMonsterDeath: 'assets/audio/sfx-monster-death.wav', sfxPlayerDeath: 'assets/audio/sfx-player-death.wav', sfxMonsterAttack: 'assets/audio/sfx-monster-attack.wav'
  };
  const audio = {};
  const audioPools = {};
  const audioPoolIndex = {};
  let musicCurrent = null; // The currently playing HTMLAudioElement
  let musicPlaylist = []; // Array of audio keys for the current map, e.g., ['map2', 'map2_alt']
  let musicTrackIndex = 0; // Index of the track currently playing in the playlist

  // preload small audio elements (non-blocking)
  Object.keys(files).forEach(k=>{
    try{
      const a = new Audio(); a.preload = 'auto'; a.src = files[k];
      // music loops for lobby only; map music is handled by playlist logic
      if(k==='lobby') a.loop = true;
      // create small pools for sfx to avoid play latency
      if(k.startsWith('sfx')){
        const pool = [];
        const poolSize = 6; // allow some overlap
        for(let i=0;i<poolSize;i++){ const p = new Audio(); p.preload='auto'; p.src = files[k]; pool.push(p); }
        audioPools[k] = pool; audioPoolIndex[k] = 0;
        audio[k] = a; // keep a reference
      } else {
        audio[k] = a;
      }
      // attempt to load
      try{ a.load(); }catch(e){}
    }catch(e){ console.warn('Audio load failed', k, files[k], e); }
  });

  // Handler for when a music track ends
  function onMusicEnded() {
    if (musicPlaylist.length > 1) {
      musicTrackIndex = (musicTrackIndex + 1) % musicPlaylist.length; // Move to the next track, loop to start
      const nextKey = musicPlaylist[musicTrackIndex];
      const nextAudio = audio[nextKey];
      if (nextAudio) {
        musicCurrent = nextAudio;
        musicCurrent.volume = AudioManager._musicVolume;
        musicCurrent.play().catch(()=>{});
        // IMPORTANT: Re-attach the listener to the new audio element
        musicCurrent.addEventListener('ended', onMusicEnded);
      }
    } else if (musicCurrent) { // If only one song, loop it manually
      try { musicCurrent.currentTime = 0; musicCurrent.play().catch(()=>{}); } catch(e) {}
    }
  }
  return {
    // new API: control global music volume and mute
    _musicVolume: 0.5,
  _musicMuted: false,
  _sfxMuted: false,
  _sfxVolume: 1,
    setMusicVolume(v){ this._musicVolume = Math.max(0, Math.min(1, v)); if(musicCurrent) try{ musicCurrent.volume = this._musicVolume; }catch(e){} localStorage.setItem('audio_music_vol', String(this._musicVolume)); },
    setMusicMuted(val){ this._musicMuted = !!val; if(musicCurrent){ try{ if(this._musicMuted) musicCurrent.pause(); else musicCurrent.play().catch(()=>{}); }catch(e){} } localStorage.setItem('audio_music_muted', this._musicMuted? '1':'0'); },
  setSFXMuted(val){ this._sfxMuted = !!val; localStorage.setItem('audio_sfx_muted', this._sfxMuted? '1':'0'); },
  setSFXVolume(v){ this._sfxVolume = Math.max(0, Math.min(1, v)); localStorage.setItem('audio_sfx_vol', String(this._sfxVolume)); },
  playSFX(name, vol=1){ if(this._sfxMuted) return; const finalVol = Math.max(0, Math.min(1, vol * (this._sfxVolume||1)));
      // prefer using pool if available to reduce latency and allow overlap
      const pool = audioPools[name];
      if(pool && pool.length){ try{ const idx = audioPoolIndex[name] % pool.length; const p = pool[idx]; audioPoolIndex[name] = (idx + 1) % pool.length; try{ p.pause(); p.currentTime = 0; }catch(e){} p.volume = finalVol; p.play().catch(()=>{}); return; }catch(e){ /* fallback below */ } }
      const a = audio[name]; if(!a) return; try{ const p = a.cloneNode(); p.volume = finalVol; p.play().catch(()=>{}); }catch(e){} },
    playMusic(mapId){ 
      if(this._musicMuted) return; 
      
      // Stop existing music and clean up listener
      if(musicCurrent){ 
        try{ musicCurrent.pause(); musicCurrent.currentTime = 0; }catch(e){} 
        musicCurrent.removeEventListener('ended', onMusicEnded);
        musicCurrent = null; 
      }

      // Build the playlist for the given mapId
      const baseKey = (typeof mapId === 'string') ? mapId : ('map' + mapId);
      const altKey = baseKey + '_alt';
      musicPlaylist = [baseKey];
      if (audio[altKey]) {
        musicPlaylist.push(altKey);
      }

      musicTrackIndex = 0; // Always start with the first track
      const firstKey = musicPlaylist[musicTrackIndex];
      const firstAudio = audio[firstKey];

      if(!firstAudio){ // stop if no audio found
        if(musicCurrent){ try{ musicCurrent.pause(); musicCurrent.currentTime = 0; }catch(e){} musicCurrent = null; }
        return; }

      // Start playing the first track
      musicCurrent = firstAudio; 
      musicCurrent.volume = this._musicVolume;
      musicCurrent.loop = (baseKey === 'lobby'); // Only lobby music uses built-in loop
      musicCurrent.play().catch(()=>{});
      musicCurrent.addEventListener('ended', onMusicEnded);
    },
    stopMusic(){ if(musicCurrent){ try{ musicCurrent.pause(); musicCurrent.currentTime = 0; }catch(e){} musicCurrent = null; } }
  };
})();

// restore persisted audio settings
try{
  const vol = parseFloat(localStorage.getItem('audio_music_vol')); if(!isNaN(vol)) AudioManager.setMusicVolume(vol);
  const mm = localStorage.getItem('audio_music_muted'); if(mm==='1') AudioManager.setMusicMuted(true);
  const sm = localStorage.getItem('audio_sfx_muted'); if(sm==='1') AudioManager.setSFXMuted(true);
  const sv = parseFloat(localStorage.getItem('audio_sfx_vol')); if(!isNaN(sv)) AudioManager.setSFXVolume(sv);
}catch(e){}


const startBtn = document.getElementById('start-btn');
const nameInput = document.getElementById('char-name');
const classItems = document.querySelectorAll('.class-item');
const previewSprite = document.getElementById('preview-sprite');
const classNameEl = document.getElementById('class-name');
const skillList = document.getElementById('skill-list');
const prevClassBtn = document.getElementById('prev-class-btn');
const nextClassBtn = document.getElementById('next-class-btn');
const valEls = {str:document.getElementById('val-str'),agi:document.getElementById('val-agi'),vit:document.getElementById('val-vit'),int:document.getElementById('val-int'),dex:document.getElementById('val-dex'),luk:document.getElementById('val-luk')}
const startScreen = document.getElementById('lobby');
const gameScreen = document.getElementById('game');
const canvas = document.getElementById('map-canvas');
const ctx = canvas.getContext('2d');
const logEl = document.getElementById('log');
const moneyEl = document.getElementById('money');
const inventoryBtn = document.getElementById('inventory-btn');
const inventoryModal = document.getElementById('inventory');
const inventoryGrid = document.getElementById('inventory-grid');
const mapBtn = document.getElementById('map-btn');
const mapModal = document.getElementById('map-modal');
const statsBtn = document.getElementById('char-btn');
const statsModal = document.getElementById('stats-modal');
// exp HUD removed; modal exp fill handled in renderStatsModalFull
let expFill = null;
let levelLabel = null;
const mobileDpad = document.getElementById('mobile-dpad');
const skillButtons = document.querySelectorAll('.skill-btn[data-key]');
const slotWeapon = document.getElementById('slot-weapon');
const slotArmor = document.getElementById('slot-armor');
const shopModal = document.getElementById('shop-modal');
const shopList = document.getElementById('shop-list');
const questModal = document.getElementById('quest-modal');
const questBody = document.getElementById('quest-body');
const questTitle = document.getElementById('quest-title');
// chat + admin UI elements (created in HTML but reference here)
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

// admin state
let isAdmin = false;
const ADMIN_USER = 'wave';
const ADMIN_PASS = '026';

// create admin modals dynamically and attach to document.body so we don't rely on index.html edits beyond chat
function ensureAdminModals(){
  if(document.getElementById('admin-login')) return; // already created
  const login = document.createElement('div'); login.id='admin-login'; login.className='modal hidden';
  login.innerHTML = `<div class="modal-inner"><h3>Admin Login</h3><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px"><input id="admin-user" placeholder="username" style="padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /><input id="admin-pass" placeholder="password" style="padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /></div><div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end"><button id="admin-cancel" class="btn">ยกเลิก</button><button id="admin-submit" class="btn">เข้าสู่ระบบ</button></div></div>`;
  document.body.appendChild(login);
  const consoleModal = document.createElement('div'); consoleModal.id='admin-console'; consoleModal.className='modal hidden';
  consoleModal.innerHTML = `<div class="modal-inner"><h3>Admin Console</h3><div id="admin-log" style="height:160px;overflow:auto;background:#04121a;padding:8px;border-radius:6px;margin-top:8px"></div><input id="admin-cmd" placeholder="พิมพ์คำสั่ง เช่น /player/leve_99 หรือ /player/get-item/potionHP_10 หรือ /player/delete-account" style="width:100%;margin-top:8px;padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /><div id="admin-error" class="admin-error"></div><div style="display:flex;gap:8px;margin-top:8px;justify-content:flex-end"><button id="admin-close" class="btn">ปิด</button><button id="admin-run" class="btn">รัน</button></div></div>`;
  document.body.appendChild(consoleModal);

  // wire modal buttons
  document.getElementById('admin-cancel').addEventListener('click', ()=>{ document.getElementById('admin-login').classList.add('hidden'); });
  document.getElementById('admin-submit').addEventListener('click', ()=>{
    const u = document.getElementById('admin-user').value.trim();
    const p = document.getElementById('admin-pass').value.trim();
    if(u===ADMIN_USER && p===ADMIN_PASS){
        isAdmin = true;
        document.getElementById('admin-login').classList.add('hidden');
        document.getElementById('admin-console').classList.remove('hidden');
        // show help list in Thai inside admin log
        const helpLines = [
          'คำสั่งที่ใช้ได้:',
          '/<ชื่อผู้เล่น>/leve_#  — ตั้งเลเวลผู้เล่นเป็น # (ตัวอย่าง: /มา1/leve_99)',
          '/<ชื่อผู้เล่น>/money_#  — ตั้งจำนวนเงินของผู้เล่น (ตัวอย่าง: /มา1/money_999999)',
          '/<ชื่อผู้เล่น>/get-item/<ไอเทม>_<จำนวน>  — มอบไอเทมให้ผู้เล่น (ตัวอย่าง: /มา1/get-item/potionHP_10)',
          '/<ชื่อผู้เล่น>/delete-account  — ลบข้อมูลผู้เล่นคนนั้นและกลับสู่หน้าล็อบบี้'
        ];
        const el = document.getElementById('admin-log'); if(el){ helpLines.reverse().forEach(l=>{ const d=document.createElement('div'); d.style.color='#9fb7c4'; d.textContent = `[คำสั่ง] ${l}`; el.prepend(d); }); }
  } else { setAdminError('ข้อมูลผิดพลาด'); }
  });
  document.getElementById('admin-close').addEventListener('click', ()=>{ document.getElementById('admin-console').classList.add('hidden'); });
  document.getElementById('admin-run').addEventListener('click', ()=>{ const txt = document.getElementById('admin-cmd').value.trim(); clearAdminError(); runAdminCommand(txt); });
  document.getElementById('admin-cmd').addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ clearAdminError(); runAdminCommand(e.target.value.trim()); } });
}

// clear error styling on focus
document.addEventListener('click', ()=>{
  const inp = document.getElementById('admin-cmd'); if(!inp) return; inp.addEventListener('focus', ()=>{ inp.style.color=''; inp.style.border=''; if(inp.value && inp.value.toLowerCase().includes('ผิด')) inp.value=''; });
});

// helper: reset the current player data and return to lobby for new character creation
function resetPlayerToLobby(){
  // reset state fields to initial defaults
  state.name = '';
  state.created = false;
  state.selectedClass = 'sword';
  state.level = 1; state.exp = 0; state.expToNext = 100; state.statPoints = 0;
  state.stats = {...CLASSES[state.selectedClass].base};
  state.money = 0;
  state.inventory = [];
  state.bagSize = 16;
  state.equipped = {weapon:null,armor:null};
  state.skillsUnlocked = {z:true,x:false,c:false};
  state.quest = null;
  saveState();
  // switch UI to lobby
  document.getElementById('game').classList.remove('active');
  document.getElementById('lobby').classList.add('active');
  // Hide FABs on lobby
  document.getElementById('audio-fab-container').style.display = 'none';
  // unlock lobby inputs
  nameInput.disabled = false; nameInput.classList.remove('disabled'); nameInput.value = '';
  classItems.forEach(i=>{ i.classList.remove('disabled'); i.classList.remove('active'); });
  // mark default class active
  const def = document.querySelector('.class-item[data-class="sword"]'); if(def) def.classList.add('active');
  startBtn.disabled = true; startBtn.classList.add('disabled');
  log('บัญชีผู้เล่นถูกลบ กลับสู่หน้าล็อบบี้');
}

function appendAdminLog(text){ const el = document.getElementById('admin-log'); if(!el) return; const d=document.createElement('div'); d.textContent = `[${new Date().toLocaleTimeString()}] ${text}`; el.prepend(d); }

function setAdminError(msg){
  const err = document.getElementById('admin-error'); if(err) err.textContent = msg;
  const inp = document.getElementById('admin-cmd'); if(inp){ inp.style.border = '1px solid #ff6b6b'; inp.focus(); }
}

function clearAdminError(){
  const err = document.getElementById('admin-error'); if(err) err.textContent = '';
  const inp = document.getElementById('admin-cmd'); if(inp){ inp.style.border = ''; }
}

function runAdminCommand(txt){ if(!txt) return; // parse format: /player/command_arg or /player/get-time/item_qty
  // support patterns like /มา1/leve_99 or /มา1/money_999999 or /มา1/get-item/potionHP_10
  // normalize leading slash
  if(txt[0]==='/') txt = txt.slice(1);
  const parts = txt.split('/'); if(parts.length<2){ setAdminError('รูปแบบคำสั่งไม่ถูกต้อง'); return; }
  const target = parts[0]; const action = parts[1]; // action may contain underscores or further parts
  // if action contains further slashes (e.g., get-item/item_qty)
  if((action === 'get-time' || action === 'get-item') && parts.length>=3){ const payload = parts.slice(2).join('/'); handleAdminAction(target, 'get-item', payload); return; }
  handleAdminAction(target, action, parts.slice(2).join('/'));
}

function handleAdminAction(targetName, action, arg){
  // find player; in this single-player prototype we only affect local state; but match by name for clarity
  const targetIsMe = (targetName === state.name) || (targetName.toLowerCase() === 'me');
  if(!targetIsMe){ setAdminError(`ผู้เล่น "${targetName}" ไม่พบ (ชื่อปัจจุบัน: ${state.name})`); return; }
  // parse action like leve_99 or money_999999
  if(action.startsWith('leve_') || action.startsWith('level_')){
    const num = parseInt(action.split('_')[1]||arg,10);
  if(isNaN(num)) { setAdminError('ค่าเลเวลไม่ถูกต้อง'); return; }
  state.level = Math.min(99, Math.max(1, num)); saveState(); renderHUD(); log(`(ADMIN) ${state.name} ถูกตั้งเลเวลเป็น ${state.level}`); return;
  }
  if(action.startsWith('money_')){
    const num = parseInt(action.split('_')[1]||arg,10);
  if(isNaN(num)) { setAdminError('จำนวนเงินไม่ถูกต้อง'); return; }
  state.money = num; saveState(); renderHUD(); log(`(ADMIN) ${state.name} ได้รับเงิน ${state.money}`); return;
  }
  if(action === 'get-item'){
    // arg: potionHP_10 or potionHP/10 depending on user's pattern; support both _ and /
    let parts = [];
    if(arg.indexOf('_')>=0) parts = arg.split('_'); else parts = arg.split('/');
    const itemKey = parts[0]; const qty = parseInt(parts[1]||'1',10) || 1;
    // find item in SHOP_ITEMS by id or name
    const byId = SHOP_ITEMS.find(s=>s.id===itemKey || s.name===itemKey || s.id===itemKey.toLowerCase());
  if(byId){ addItemToBag(byId, qty); saveState(); renderInventory(); renderHUD(); log(`(ADMIN) มอบ ${byId.name} x${qty} ให้ ${state.name}`); return; }
    // mappings: potionMP, weapon, armor
    if(itemKey.toLowerCase().includes('mp')){
      const it = SHOP_ITEMS.find(s=>s.id==='mp_pot'); if(it){ addItemToBag(it, qty); saveState(); renderInventory(); renderHUD(); log(`(ADMIN) มอบ ${it.name} x${qty} ให้ ${state.name}`); return; }
    }
    if(itemKey.toLowerCase() === 'weapon'){
      const w = SHOP_ITEMS.find(s=>s.type==='equip' && s.slot==='weapon'); if(w){ addItemToBag(w, 1); saveState(); renderInventory(); renderHUD(); log(`(ADMIN) มอบ ${w.name} x1 ให้ ${state.name}`); return; }
    }
    if(itemKey.toLowerCase() === 'armor'){
      const a = SHOP_ITEMS.find(s=>s.type==='equip' && s.slot==='armor'); if(a){ addItemToBag(a, 1); saveState(); renderInventory(); renderHUD(); log(`(ADMIN) มอบ ${a.name} x1 ให้ ${state.name}`); return; }
    }
    // try to map common alias like potionHP -> hp_pot
  if(itemKey.toLowerCase().includes('hp')){ const it = SHOP_ITEMS.find(s=>s.id==='hp_pot'); if(it){ addItemToBag(it, qty); saveState(); renderInventory(); renderHUD(); log(`(ADMIN) มอบ ${it.name} x${qty} ให้ ${state.name}`); return; } }
  setAdminError('ไอเทมไม่พบ');
  }
  if(action === 'delete-account'){
    // wipe the player's data and return to lobby
  // minimal feedback handled via main log
    // clear saved storage entirely for this prototype
    localStorage.removeItem('ragnarok_proto');
    // reset in-memory and UI
    resetPlayerToLobby();
    // refresh once to ensure a clean UI/state
    setTimeout(()=>{ try{ location.reload(); }catch(e){} }, 250);
    return;
  }
  setAdminError('คำสั่งไม่รู้จัก');
}


// Centralized shop catalog and UI builder
const SHOP_ITEMS = [
  {id:'hp_pot',name:'โพชั่นเพิ่มเลือด',price:100,type:'consumable',hp:50},
  {id:'mp_pot',name:'โพชั่นมานา',price:120,type:'consumable',mp:30},
  {id:'sword_1',name:'ดาบไม้',price:1000,type:'equip',slot:'weapon',atk:3},
  {id:'armor_1',name:'ชุดเกราะผ้า',price:800,type:'equip',slot:'armor',def:2},
];

function populateShopList(){
  if(!shopList) return;
  shopList.innerHTML = '';
  SHOP_ITEMS.forEach(it=>{
    const row = document.createElement('div');
    row.className = 'shop-row';
    const imgSrc = getItemImageSrc(it);
    row.innerHTML = `
      <div class="shop-item-info">
        <img src="${imgSrc}" alt="${it.name}" class="shop-item-img" onerror="this.style.display='none'">
        <div>
          <div class="shop-item-name">${it.name}</div>
          <div class="shop-item-price">${it.price} ฿</div>
        </div>
      </div>
      <div class="shop-actions">
        <input type="number" class="buy-qty" value="1" min="1" max="99" aria-label="จำนวน">
        <button class="btn buy" data-id="${it.id}">ซื้อ</button>
      </div>`;
    shopList.appendChild(row);
  });
  // attach handlers
  shopList.querySelectorAll('.buy').forEach(b=>{
    b.removeEventListener && b.removeEventListener('click', ()=>{}); // best-effort cleanup
    b.addEventListener('click', (ev)=>{
      const id = b.dataset.id;
      const item = SHOP_ITEMS.find(s => s.id === id);
      if (!item) return;

      const qtyInput = b.closest('.shop-actions').querySelector('.buy-qty');
      const quantity = parseInt(qtyInput.value, 10) || 1;
      if (quantity <= 0) return;

      const totalPrice = item.price * quantity;
      if (state.money < totalPrice) {
        log('เงินไม่พอ');
        return;
      }

      state.money -= totalPrice;
      addItemToBag(item, quantity);
      renderInventory(); renderHUD(); saveState();
      showPurchaseNotification(item.name, quantity);
    });
  });
}

function rand(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }

// UI init & handlers
function initUI(){
  classItems.forEach(it=>{
    it.addEventListener('click',()=>{
      if(state.created) return; // lock class after creation
      classItems.forEach(i=>i.classList.remove('active'));
      it.classList.add('active');
      const key = it.dataset.class; state.selectedClass = key;
      renderClassPreview(key);
      state.bagSize = (key==='merchant')?20:16;
      state.lastPlayedClass = key;
      saveState();
    })
  });
  nameInput.addEventListener('input', ()=>{
    if(state.created) return; // cannot change name after creation
    state.name = nameInput.value.trim();
    if(state.name.length>0){ startBtn.disabled=false; startBtn.classList.remove('disabled') } else { startBtn.disabled=true; startBtn.classList.add('disabled') }
  });
  startBtn.addEventListener('click', ()=>{
    if(state.created){
      // already created: resume saved character
      // ensure starting from lobby always warps to starting town
      state.mapId = 1;
      saveState();
      startGame();
      return;
    }
    if(state.name.length===0) return;
    // first-time creation: initialize stats from selected class but keep persistent state
    state.stats = {...CLASSES[state.selectedClass].base};
    state.exp = 0; state.level = 1; state.statPoints = 0;
    // keep money/inventory if any (this supports returning players), but if totally new then defaults are used
    if(!Array.isArray(state.inventory)) state.inventory = [];
    state.skillsUnlocked = {z:true,x:false,c:false};
  state.mapId = 1; state.quest = null; state.equipped = state.equipped || {weapon:null,armor:null};
    state.created = true; // lock character creation
    // lock UI controls
    nameInput.disabled = true; nameInput.classList.add('disabled');
    classItems.forEach(i=>i.classList.add('disabled'));
    saveState(); startGame();
  });

  inventoryBtn.addEventListener('click', ()=>{ toggleModal(inventoryModal); renderInventory(); });
  // --- New Map Modal Logic ---
  const mapCardContent = document.getElementById('map-card-content');
  const mapPrevBtn = document.getElementById('map-prev-btn');
  const mapNextBtn = document.getElementById('map-next-btn');
  const mapTravelBtn = document.getElementById('map-travel-btn');

  // Data for map cards
  const MAP_DATA = {
    1: { name: 'เมืองแห่งการเริ่มต้น', desc: 'เมืองหลวงที่คึกคัก ปลอดภัยจากมอนสเตอร์', level: 1, img: 'assets/map/map1.png', toast: 'เมืองแห่งการเริ่มต้น' },
    2: { name: 'ทุ่งหญ้าชานเมือง', desc: 'ทุ่งกว้างนอกเมือง มีมอนสเตอร์หนูระดับเริ่มต้น', level: 1, img: 'assets/map/map2.png', toast: 'ทุ่งหญ้าชานเมือง' },
    3: { name: 'ถ้ำลึก', desc: 'ถ้ำลึกที่อันตรายที่เต็มไปด้วยยักษ์', level: 30, img: 'assets/map/map3.png', toast: 'ถ้ำลึกอันตราย' },
    4: { name: 'ภูเขาไฟ', desc: 'ภูเขาไฟที่เต็มไปด้วยลูกมังกรไฟ', level: 60, img: 'assets/map/map4.png', toast: 'ภูเขาไฟอันตราย' },
    5: { name: 'ดินแดนบอส', desc: 'ที่อยู่ของบอสสุดโหด', level: 80, img: 'assets/map/map5.png', toast: 'ดินแดนแห่งบอส' },
  };
  let mapModalState = { currentViewId: 1 };

  function renderMapCard(mapId) {
    const data = MAP_DATA[mapId];
    if (!data || !mapCardContent) return;

    const isUnlocked = canEnterMap(mapId);
    const isCurrentMap = (state.mapId === mapId);

    mapCardContent.innerHTML = `
      <img src="${data.img}" alt="${data.name}" class="map-card-img">
      <div class="map-card-title">
        <h4>${data.name}</h4>
        <span class="map-card-lock ${isUnlocked ? 'unlocked' : ''}">${isUnlocked ? 'ปลดล็อก' : 'ล็อก'}</span>
      </div>
      <p class="map-card-desc">${data.desc}</p>
      <div class="map-card-info">
        ${isCurrentMap ? 'คุณอยู่ที่นี่' : `ต้องการเลเวล: ${data.level}`}
      </div>
    `;

    // Update travel button state
    if (mapTravelBtn) {
        mapTravelBtn.disabled = !isUnlocked || isCurrentMap;
        mapTravelBtn.textContent = isCurrentMap ? 'อยู่ที่นี่แล้ว' : 'เดินทาง';
    }
    mapModalState.currentViewId = mapId;
  }

  mapBtn.addEventListener('click', () => {
    toggleModal(mapModal);
    renderMapCard(state.mapId); // Show current map on open
  });

  mapPrevBtn.addEventListener('click', () => {
    let prevId = mapModalState.currentViewId - 1;
    if (prevId < 1) prevId = 5; // Loop around
    renderMapCard(prevId);
  });

  mapNextBtn.addEventListener('click', () => {
    let nextId = mapModalState.currentViewId + 1;
    if (nextId > 5) nextId = 1; // Loop around
    renderMapCard(nextId);
  });

  mapTravelBtn.addEventListener('click', () => {
    const targetId = mapModalState.currentViewId;
    if (!canEnterMap(targetId)) {
        const requiredLevel = MAP_DATA[targetId]?.level || '??';
        showToast(`ยังไม่ปลดล็อกแผนที่นี้ ต้องการเลเวล ${requiredLevel}`, 'error');
        return;
    }
    state.mapId = targetId;
    log('ย้ายไปแผนที่ ' + MAP_DATA[targetId].name);
    showToast(MAP_DATA[targetId].toast || MAP_DATA[targetId].name, 'success');
    setupTownNPCs();
    spawnMonstersForMap();
    draw();
    saveState();
    try { AudioManager.playMusic(state.mapId || 1); } catch (e) {}
    mapModal.classList.add('hidden');
  });
  // --- End New Map Modal Logic ---

  statsBtn.addEventListener('click', ()=>{ toggleModal(statsModal); renderStatsModalFull(); });
  document.querySelectorAll('.btn.close').forEach(b=>b.addEventListener('click', ()=>{ b.closest('.modal').classList.add('hidden'); }));
  document.querySelectorAll('.dpad').forEach(b=>b.addEventListener('click', ()=> movePlayer(b.dataset.dir)));
  const _origAttackBtn = document.getElementById('attack-btn'); if(_origAttackBtn) _origAttackBtn.addEventListener('click', ()=> playerPrimaryAction());
  skillButtons.forEach(b=>b.addEventListener('click', ()=> handleSkill(b.dataset.key)));
  window.addEventListener('keydown',(e)=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); const dir = e.key.replace('Arrow','').toLowerCase(); movePlayer(dir); }
    if(['z','x','c'].includes(e.key)){ handleSkill(e.key); }
    if(e.code==='Space'){ playerPrimaryAction(); }
  });

  // populate shop list (centralized) - defined elsewhere as populateShopList()
  try{ populateShopList(); }catch(e){ console.warn('populateShopList not available', e); }

  // ensure admin modals are available
  ensureAdminModals();

  // chat input wiring: Enter to send, or click Send
  if(chatInput){
    chatInput.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){
        e.preventDefault(); const txt = chatInput.value.trim(); if(txt){ handleChatInput(txt); chatInput.value=''; }
      }
    });
    // Add class to body when chat is focused to hide other UI on mobile
    chatInput.addEventListener('focus', () => {
      document.body.classList.add('chat-focused');
    });
    chatInput.addEventListener('blur', () => {
      document.body.classList.remove('chat-focused');
      // On some mobile browsers, a small delay helps ensure layout is correct after keyboard hides
      setTimeout(() => window.scrollTo(0, 0), 100);
    });
    // make sure clicking focuses the input (some overlays previously blocked clicks)
    chatInput.addEventListener('click', ()=>{ try{ chatInput.focus(); }catch(e){} });
    chatInput.disabled = false;
  }
  if(chatSend){ chatSend.addEventListener('click', ()=>{ const txt = chatInput.value.trim(); if(txt){ handleChatInput(txt); chatInput.value=''; } }); }

  // quest accept button
  document.querySelector('.accept-quest')?.addEventListener('click', ()=>{
    if(!state.quest){ // simple daily quest: kill 10 monsters
      // reward is +1 level and some money
      // do not set description so the HUD right-panel won't display the default text
      state.quest = {type:'daily',target:10,progress:0,rewardLevel:1,rewardMoney:200};
  renderQuestList();
  questModal.classList.add('hidden'); saveState(); log('รับเควสรายวัน: เควสใหม่ได้รับแล้ว (รางวัล: +1 เลเวล และเงิน 200)');
    }
  });
}

// render class preview & skill descriptions
function renderClassPreview(key){
  const k = CLASSES[key];
  // Try several candidate filenames (your provided names like acolyte, swordsman, etc.)
  previewSprite.innerHTML = '';
  const candidates = [];
  // mapping to the filenames you provided
  if(key === 'sword' || key === 'swordsman') candidates.push('swordsman', 'sword');
  else if(key === 'priest' || key === 'acolyte') candidates.push('acolyte', 'priest');
  else if(key === 'archer') candidates.push('archer');
  else if(key === 'mage') candidates.push('mage');
  else if(key === 'merchant') candidates.push('merchant');
  else if(key === 'thief') candidates.push('thief');
  else candidates.push(key);

  // attempt to load each candidate in order; on first successful load, show it.
  let idx = 0;
  (function tryNext(){
    if(idx >= candidates.length){
      // none found — show emoji fallback
      previewSprite.textContent = k.icon;
      return;
    }
    const name = candidates[idx++].toLowerCase();
    const temp = new Image();
    temp.alt = k.name || key;
    temp.onload = ()=>{
      previewSprite.innerHTML = '';
      temp.className = 'preview-img';
      previewSprite.appendChild(temp);
    };
    temp.onerror = ()=>{
      // try the next candidate
      tryNext();
    };
    temp.src = `assets/class-hero/${name}.png`;
  })();
  classNameEl.textContent = k.name;
  skillList.innerHTML='';
  k.skills.forEach(s=>{
    const div=document.createElement('div'); div.className='skill-row-mini'; div.innerHTML = `<b>${s.k.toUpperCase()}</b> ${s.name} — <small>${s.desc}</small>`; skillList.appendChild(div);
  });
  // if a character was already created, prefer showing their actual stats; else show class base
  const src = state.created ? state.stats : k.base;
  Object.keys(k.base).forEach(s=>{
    const val = (src && typeof src[s] !== 'undefined') ? src[s] : k.base[s];
    // update numeric label
    valEls[s].textContent = val;
    // update the visual bar fill in the lobby preview
    try{
      const bar = document.getElementById('stat-' + s);
      if(bar){
        const fill = bar.querySelector('.fill');
        if(fill){
          // use same scale as stat modal (base * 6 -> percent), cap at 100%
          const pct = Math.min(100, (val || 0) * 6);
          fill.style.width = pct + '%';
        }
      }
        // item image resolver: map common ids to filenames in assets/item
        function getItemImageSrc(it){
          if(!it || !it.id) return '';
          const map = {
            'hp_pot': 'assets/item/potion_hp.png',
            'mp_pot': 'assets/item/potion_mp.png'
          };
          if(map[it.id]) return map[it.id];
          return `assets/item/${it.id}.png`;
        }
    }catch(e){ /* ignore if DOM not present */ }
  });
}

// modal helpers
function toggleModal(el){ el.classList.toggle('hidden'); }
function log(text){
  const d=document.createElement('div'); d.textContent = `[${new Date().toLocaleTimeString()}] ${text}`; logEl.prepend(d);
}

// chat handler: receives raw text, checks for admin trigger, otherwise logs message
function handleChatInput(txt){
  if(!txt) return;
  // admin trigger
  if(txt.trim() === '/admin-wave'){
    // show login modal
    ensureAdminModals();
    document.getElementById('admin-login').classList.remove('hidden');
    return;
  }
  // regular chat: prepend into log and save if necessary
  log(`${state.name || 'ผู้เล่น'}: ${txt}`);
  // if user typed admin-style command directly in chat (without entering admin console) allow quick-run only if already admin
  if(txt.startsWith('/') && isAdmin){
    // run as admin command shorthand: remove leading /
    runAdminCommand(txt);
  }
  // also persist chat entries in state.history (optional small circular log)
  state.chatHistory = state.chatHistory || [];
  state.chatHistory.unshift({t:Date.now(), from: state.name || 'me', text: txt});
  if(state.chatHistory.length>100) state.chatHistory.length = 100;
  saveState();
}

/**
 * Shows a toast notification that floats up and fades out.
 * @param {string} message The text to display.
 * @param {'success'|'error'} type The type of toast, for styling. Defaults to 'success'.
 */
function showToast(message, type = 'success') {
  const toast = document.getElementById('purchase-toast');
  if (!toast) return;
  toast.textContent = message;
  // Reset styles
  toast.style.background = '';
  toast.style.color = '';

  if (type === 'error') {
    toast.style.background = 'rgba(220, 53, 69, 0.9)'; // Red
    toast.style.color = '#fff';
  }

  toast.classList.add('show');
  // Remove class after animation finishes to allow re-triggering
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500); // Must match animation duration in CSS
}

function showPurchaseNotification(itemName, quantity) {
    showToast(`ซื้อ ${itemName} x${quantity} สำเร็จ!`, 'success');
}

// save/load
function saveState(){ try{ localStorage.setItem('ragnarok_proto', JSON.stringify(state)); }catch(e){ console.error(e); } }
function loadState(){ const raw = localStorage.getItem('ragnarok_proto'); if(raw){ try{ const parsed=JSON.parse(raw); state = {...state,...parsed}; }catch(e){ console.error(e); } } }
loadState();
// back-compat: if loaded state has meaningful data, mark as created
if(!state.created && state.name && (Array.isArray(state.inventory) && state.inventory.length>0 || state.money>0 || state.level>1 || (state.equipped && (state.equipped.weapon || state.equipped.armor)))){
  state.created = true;
}
// Item image resolver: map common ids to filenames in assets/item
function getItemImageSrc(it){
  if(!it || !it.id) return '';
  const map = {
    'hp_pot': 'assets/item/potion_hp.png',
    'mp_pot': 'assets/item/potion_mp.png'
  };
  if(map[it.id]) return map[it.id];
  return `assets/item/${it.id}.png`;
}
renderClassPreview(state.selectedClass); if(state.name) nameInput.value = state.name; if(state.name){ startBtn.disabled=false; startBtn.classList.remove('disabled'); }
initUI();
// lock UI if character already exists
if(state.created){
  // disable changing name and classes
  nameInput.disabled = true; nameInput.classList.add('disabled');
  classItems.forEach(i=>{
    i.classList.add('disabled');
    if(i.dataset.class === state.selectedClass) i.classList.add('active');
  });
  // make start button resume
  startBtn.disabled = false; startBtn.classList.remove('disabled');
}

// daily quest reset: compute ms until next midnight, set timeout -> then setInterval every 24h
function scheduleDailyReset(){
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1, 0,0,1);
  const ms = next - now;
  setTimeout(()=>{
    // clear daily quest if exists
    if(state.quest && state.quest.type==='daily'){
      state.quest = null; saveState(); renderQuestList(); log('รีเซ็ตเควสรายวัน');
    }
    // then schedule every 24h
    setInterval(()=>{ if(state.quest && state.quest.type==='daily'){ state.quest = null; saveState(); renderQuestList(); log('รีเซ็ตเควสรายวัน'); } }, 24*60*60*1000);
  }, ms);
}
scheduleDailyReset();

// Autoplay workaround: start lobby music on first user interaction if not already playing
;(function(){
  let unlocked = false;
  function unlock(){ if(unlocked) return; unlocked = true; try{ AudioManager.playMusic('lobby'); }catch(e){} document.removeEventListener('click', unlock); document.removeEventListener('keydown', unlock); }
  document.addEventListener('click', unlock, {capture:true});
  document.addEventListener('keydown', unlock, {capture:true});
})();

// wire audio controls DOM if present
function setupAudioControls(){
  const musicToggle = document.getElementById('music-toggle');
  const sfxToggle = document.getElementById('sfx-toggle');
  const musicVol = document.getElementById('music-volume');
  const sfxVol = document.getElementById('sfx-volume');
  const fab = document.getElementById('audio-fab');
  const popup = document.getElementById('audio-popup');
  if(!musicToggle || !sfxToggle || !musicVol || !fab || !popup) return;
  // initialize UI states
  musicVol.value = AudioManager._musicVolume || 0.5;
  if(sfxVol){ sfxVol.value = AudioManager._sfxVolume || 1; }
  musicToggle.setAttribute('aria-pressed', AudioManager._musicMuted? 'true':'false');
  sfxToggle.setAttribute('aria-pressed', AudioManager._sfxMuted? 'true':'false');

  // FAB toggles popup
  fab.addEventListener('click', ()=>{
    const open = popup.classList.toggle('hidden');
    const expanded = !popup.classList.contains('hidden');
    fab.setAttribute('aria-expanded', String(expanded));
    popup.setAttribute('aria-hidden', String(!expanded));
  });

  // close popup on outside click or Esc
  document.addEventListener('click', (ev)=>{ if(!popup.classList.contains('hidden')){ if(!popup.contains(ev.target) && ev.target !== fab){ popup.classList.add('hidden'); fab.setAttribute('aria-expanded','false'); popup.setAttribute('aria-hidden','true'); } } });
  document.addEventListener('keydown', (ev)=>{ if(ev.key === 'Escape' && !popup.classList.contains('hidden')){ popup.classList.add('hidden'); fab.setAttribute('aria-expanded','false'); popup.setAttribute('aria-hidden','true'); } });

  musicToggle.addEventListener('click', ()=>{
    const next = !AudioManager._musicMuted; AudioManager.setMusicMuted(next);
    musicToggle.setAttribute('aria-pressed', AudioManager._musicMuted? 'true':'false');
    // small visual feedback
    musicToggle.textContent = AudioManager._musicMuted ? '🔇' : '🎵';
  });
  sfxToggle.addEventListener('click', ()=>{
    const next = !AudioManager._sfxMuted; AudioManager.setSFXMuted(next);
    sfxToggle.setAttribute('aria-pressed', AudioManager._sfxMuted? 'true':'false');
    sfxToggle.textContent = AudioManager._sfxMuted ? '🔕' : '🔉';
  });
  musicVol.addEventListener('input', (e)=>{ const v = parseFloat(e.target.value); AudioManager.setMusicVolume(v); });
  if(sfxVol){ sfxVol.addEventListener('input', (e)=>{ const v = parseFloat(e.target.value); AudioManager.setSFXVolume(v); }); }
}

// call setup after a short timeout to ensure DOM elements exist
setTimeout(setupAudioControls, 120);

// --- MAP & GAMEPLAY ---
const TILE=48, MAP_W=14, MAP_H=10;
// preload map background images (map1..map5)
const MAP_IMAGES = {};
for(let i=1;i<=5;i++){
  try{ const im = new Image(); im.src = `assets/map/map${i}.png`; MAP_IMAGES[i] = im; }catch(e){ MAP_IMAGES[i] = null; }
}
let player=null, monsters=[], mobIdCounter=1, npcs=[];

function initMap(){
  canvas.width = MAP_W*TILE; canvas.height = MAP_H*TILE;
  // player now occupies a footprint of size x size tiles (default 2x2)
  player = {x:Math.floor(MAP_W/2), y:Math.floor(MAP_H/2), size:2, hp:50 + state.stats.vit*5, mp:20 + state.stats.int*3, maxHp:50 + state.stats.vit*5, maxMp:20 + state.stats.int*3};
  setupTownNPCs();
  spawnMonstersForMap();
  draw(); renderHUD();
}

function setupTownNPCs(){
  // NPCs exist in map1 (town): shop, daily quest, enchant (upgrade)
  npcs = [];
  if (state.mapId === 1) {
    // Per user request: move NPCs to top, make them 2x2, and use images
    // Arranged horizontally near the top of the map.
    const npcY = 2; // Not too close to the top edge
    const npcSize = 2;
    const startX = Math.floor((MAP_W - (npcSize * 3 + 2 * 2)) / 2); // Center the group

    // Quest NPC (npc-1.png)
    npcs.push({ id: 'quest', x: startX, y: npcY, type: 'quest', label: 'เควสรายวัน', size: npcSize, img: NPC_IMAGES.quest });
    // Shop NPC (npc-2.png)
    npcs.push({ id: 'shop', x: startX + npcSize + 2, y: npcY, type: 'shop', label: 'ร้านค้า', size: npcSize, img: NPC_IMAGES.shop });
    // Enchant NPC (npc-3.png)
    npcs.push({ id: 'enchant', x: startX + npcSize * 2 + 4, y: npcY, type: 'enchant', label: 'ตีบวก', size: npcSize, img: NPC_IMAGES.enchant });
  } else {
    // per request: no NPCs in other maps
    npcs = [];
  }
}

function spawnMonstersForMap(){
  monsters = [];
  if(state.mapId===1){
    // town - no monsters
    return;
  }
  // Special handling for final map (map 5): only spawn a single boss (if not currently on boss-dead cooldown)
  if(state.mapId === 5){
    const bossDeadTime = state.bossDead && state.bossDead[5];
    if(bossDeadTime && Date.now() < bossDeadTime){
      // boss recently killed and still on cooldown -> no spawns
      return;
    }
    // final map has only one extremely strong boss that occupies 3x3 tiles
    const centerX = Math.floor(MAP_W/2), centerY = 2;
    const pos = findFreeTileNear(centerX, centerY, 3) || {x: Math.max(1, Math.floor(MAP_W/2)-1), y:2};
    // make the final boss much stronger than before
    const bossHp = 100000 + (state.level * 5000);
    monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:bossHp,maxHp:bossHp,isBoss:true,mvp:true,deadAt:0, mapId: state.mapId, size:3, img: MONSTER_IMAGES['boss_map5'], name: 'เวิลด์บอส'});
    return;
  }

  // spawn up to 5 regular monsters for other maps
  const maxRegular = 5;
  const monsterImg = MONSTER_IMAGES[state.mapId]; // Get the image for the current map
  for(let i=0;i<maxRegular;i++){
    const pos = findFreeTile(); if(!pos) break;
    monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:20 + state.level*2, maxHp:20 + state.level*2, isMini:false, mapId: state.mapId, img: monsterImg});
  }
  // miniboss (walking) - one per map (not map5)
  if(state.mapId!==5){
    const miniPos = findFreeTile(); if(miniPos) monsters.push({id:mobIdCounter++,x:miniPos.x,y:miniPos.y,hp:80 + state.level*5,maxHp:80 + state.level*5,isMini:true,deadAt:0, mapId: state.mapId, size:1, img: monsterImg});
    const bossPos = {x:Math.floor(MAP_W/2),y:1};
    // respect boss-dead timer for non-final maps as well
    const bossDeadTime = state.bossDead && state.bossDead[state.mapId];
    if(!(bossDeadTime && Date.now() < bossDeadTime) && !isOccupied(bossPos.x,bossPos.y)){
      monsters.push({id:mobIdCounter++,x:bossPos.x,y:bossPos.y,hp:800 + state.level*40,maxHp:800 + state.level*40,isBoss:true,deadAt:0, mapId: state.mapId, size:1, img: monsterImg});
    }
  }
}

// helper: find a free tile not occupied by player, npcs, or monsters
function findFreeTile(size){
  size = size || 1;
  // pick top-left coordinate such that a size x size footprint fits within inner bounds (keep 1-tile border)
  const xMax = Math.max(1, MAP_W - size - 1);
  const yMax = Math.max(1, MAP_H - size - 1);
  for(let attempt=0;attempt<100;attempt++){
    const x = rand(1, xMax), y = rand(1, yMax);
    // ensure whole area is free
    let blocked = false;
    for(let dx=0;dx<size && !blocked;dx++) for(let dy=0;dy<size;dy++) if(isOccupied(x+dx,y+dy)) { blocked = true; break; }
    if(!blocked) return {x,y};
  }
  return null;
}

function isOccupied(x,y, ignorePlayer){
  // check player footprint (player may occupy multiple tiles)
  if(!ignorePlayer){
    if(player && player.size){
      for(let px=0; px<player.size; px++) for(let py=0; py<player.size; py++) if(player.x + px === x && player.y + py === y) return true;
    } else {
      if(player && player.x===x && player.y===y) return true;
    }
  }
  // npcs
  if(npcs.find(n=>n.x===x && n.y===y)) return true;
  // monsters may occupy multiple tiles (size property)
  for(const m of monsters){
    const s = m.size || 1;
    for(let dx=0;dx<s;dx++) for(let dy=0;dy<s;dy++){
      if(m.x + dx === x && m.y + dy === y) return true;
    }
  }
  return false;
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // draw map background image if available
  const bg = MAP_IMAGES[state.mapId];
  if(bg && bg.complete && bg.naturalWidth){
    try{ ctx.drawImage(bg, 0, 0, canvas.width, canvas.height); }catch(e){ /* fallback below */ }
  } else {
    // fallback tiled fill
    for(let y=0;y<MAP_H;y++){
      for(let x=0;x<MAP_W;x++){
        ctx.fillStyle = ((x+y)%2===0) ? '#15323a' : '#0f2a34';
        ctx.fillRect(x*TILE,y*TILE,TILE-1,TILE-1);
      }
    }
  }
  // npcs
  npcs.forEach(n => {
    const s = n.size || 1;
    const drawW = s * TILE;
    const drawH = s * TILE;
    if (n.img && n.img.complete && n.img.naturalWidth > 0) {
      // Draw the NPC image stretched to its footprint
      ctx.drawImage(n.img, n.x * TILE, n.y * TILE, drawW, drawH);
    } else {
      // Fallback to drawing a colored rectangle if image fails
      ctx.fillStyle = (n.type === 'shop') ? '#3a7a9a' : (n.type === 'quest') ? '#8a7a3a' : (n.type === 'enchant') ? '#6a3a8a' : '#789';
      ctx.fillRect(n.x * TILE, n.y * TILE, drawW, drawH);
    }
    // --- Custom NPC Name Frame ---
    try {
      ctx.font = 'bold 12px "IBM Plex Sans Thai", sans-serif';
      const nameText = n.label || 'NPC';
      const nameWidth = ctx.measureText(nameText).width;
      const paddingX = 16;
      const boxW = nameWidth + paddingX;
      const boxH = 24;
      const centerX = n.x * TILE + (s * TILE) / 2;
      const boxX = centerX - boxW / 2;
      const boxY = n.y * TILE - boxH - 4; // Position above the NPC image

      // Draw rounded background box
      ctx.fillStyle = 'rgba(4, 18, 26, 0.8)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, [8]); // Use roundRect for simplicity
      ctx.fill();

      // Draw text in the center of the box
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText(nameText, centerX, boxY + boxH / 2 + 4);
      ctx.textAlign = 'start'; // Reset alignment
    } catch(e) { /* Fallback for older browsers or errors */
      ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.fillText(n.label, n.x * TILE + 4, n.y * TILE - 4);
    }
  });
  // monsters
  monsters.forEach(m=>{
    const s = m.size || 1;
    const pad = 8;
    const w = s * TILE - pad*2 + (s>1? (s-1)*2 : 0);
    const h = s * TILE - pad*2 + (s>1? (s-1)*2 : 0);

    if (m.img && m.img.complete && m.img.naturalWidth > 0) {
      // Draw the monster image
      ctx.drawImage(m.img, m.x*TILE+pad, m.y*TILE+pad, w, h);
    } else {
      // Fallback to drawing a colored rectangle if image fails
      ctx.fillStyle = m.isBoss ? '#a12b2b' : (m.isMini ? '#d07a2a' : '#b64646');
      ctx.fillRect(m.x*TILE+pad, m.y*TILE+pad, w, h);
    }
    // Don't draw the small health bar for the final boss on map 5
    if (!(m.isBoss && m.mapId === 5)) {
        // health bar spans the full footprint width
        ctx.fillStyle='#222'; ctx.fillRect(m.x*TILE+pad, m.y*TILE + s*TILE - 8, w, 6);
        ctx.fillStyle='#e86'; ctx.fillRect(m.x*TILE+pad, m.y*TILE + s*TILE - 8, Math.max(0,(m.hp/m.maxHp))*w, 6);
        // Show numeric HP for ALL monsters, with a nice background
        try {
            ctx.font = (m.isBoss || m.isMini) ? 'bold 12px sans-serif' : '11px sans-serif';
            const text = `${Math.max(0, Math.floor(m.hp))}/${Math.floor(m.maxHp)}`;
            const textWidth = ctx.measureText(text).width;
            const boxW = textWidth + 8;
            const boxH = 16;
            const centerX = m.x * TILE + (s * TILE) / 2;
            const boxX = centerX - boxW / 2;
            const boxY = m.y * TILE + pad - boxH - 2; // Position above the monster image

            // Draw background box
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.fillRect(boxX, boxY, boxW, boxH);

            // Draw text
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.fillText(text, centerX, boxY + boxH - 4);
            ctx.textAlign = 'start'; // Reset alignment
        } catch(e) {
            // Fallback for any rendering errors
        }
    }
  });
  // player - draw sprite for selected class when available, otherwise fallback rect
  const heroImg = HERO_IMAGES[state.selectedClass];
  const pad = 6;
  const pSize = (player && player.size) ? player.size : 1;
  const drawW = pSize * TILE - pad*2 + (pSize>1? (pSize-1)*2 : 0);
  const drawH = pSize * TILE - pad*2 + (pSize>1? (pSize-1)*2 : 0);
  if(heroImg && heroImg.complete && heroImg.naturalWidth){
    // draw image stretched to footprint with padding
    try{
      ctx.drawImage(heroImg, player.x*TILE+pad, player.y*TILE+pad, drawW, drawH);
    }catch(e){ ctx.fillStyle = '#4aa96c'; ctx.fillRect(player.x*TILE+pad, player.y*TILE+pad, drawW, drawH); }
  } else {
    ctx.fillStyle = '#4aa96c'; ctx.fillRect(player.x*TILE+pad, player.y*TILE+pad, drawW, drawH);
  }

  // Attack range indicator
  try {
    const pSize = player.size || 1;
    const centerX = (player.x + pSize / 2) * TILE;
    const centerY = (player.y + pSize / 2) * TILE;
    const classInfo = CLASSES[state.selectedClass];
    const isRanged = classInfo && classInfo.type === 'ranged';
    const range = isRanged ? 2.5 : 1.5; // Manhattan distance to radius approximation
    const radius = range * TILE;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI, false);

    // Create a glowing, dashed gradient effect
    const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.8, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(110, 231, 183, 0)');
    gradient.addColorStop(0.8, 'rgba(110, 231, 183, 0.2)');
    gradient.addColorStop(1, 'rgba(110, 231, 183, 0.5)');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  } catch(e) { /* ignore */ }
  // framed name + level above the footprint
  try{
    const boxW = pSize * TILE;
    const centerX = player.x * TILE + (pSize * TILE) / 2;
    const topY = player.y * TILE - 0; // เพิ่มระยะห่างจากตัวละครเล็กน้อย

    // --- New Combined Name + Level Bar ---
    ctx.font = 'bold 12px "IBM Plex Sans Thai", sans-serif';
    const nameText = state.name || 'ผู้เล่น';
    const nameWidth = ctx.measureText(nameText).width;
    const levelText = String(state.level || 1);
    const levelCircleR = 14;
    const namePadding = 24;
    const totalWidth = levelCircleR * 2 + nameWidth + namePadding;
    const boxH = 28;
    const boxX = centerX - totalWidth / 2;
    const boxY = topY - boxH - 4;

    // Draw main name background
    ctx.fillStyle = 'rgba(4, 18, 26, 0.8)';
    ctx.beginPath();
    ctx.moveTo(boxX + levelCircleR, boxY);
    ctx.lineTo(boxX + totalWidth - 8, boxY);
    ctx.arcTo(boxX + totalWidth, boxY, boxX + totalWidth, boxY + 8, 8);
    ctx.lineTo(boxX + totalWidth, boxY + boxH - 8);
    ctx.arcTo(boxX + totalWidth, boxY + boxH, boxX + totalWidth - 8, boxY + boxH, 8);
    ctx.lineTo(boxX + levelCircleR, boxY + boxH);
    ctx.closePath();
    ctx.fill();

    // Draw Level circle
    const levelCircleX = boxX + levelCircleR;
    const levelCircleY = boxY + levelCircleR;
    ctx.beginPath();
    ctx.arc(levelCircleX, levelCircleY, levelCircleR, 0, 2 * Math.PI, false);
    ctx.fillStyle = 'rgba(10, 42, 74, 0.9)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#60a5fa'; ctx.stroke();

    // Draw Texts
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(levelText, levelCircleX, levelCircleY + 4);
    ctx.font = 'bold 12px "IBM Plex Sans Thai", sans-serif';
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(nameText, levelCircleX + levelCircleR + (nameWidth + namePadding) / 2, levelCircleY + 5);

    ctx.textAlign = 'start';
  }catch(e){ /* ignore render errs */ }

  // HP and MP boxes under the player's footprint
  try{
    const barWidth = pSize * TILE - 8;
    const barHeight = 10; // ลดความสูงของหลอดให้เล็กลง
    const startX = player.x * TILE + 4;
    const startY = player.y * TILE + pSize * TILE + 4; // ขยับเข้าใกล้ตัวละครมากขึ้น

    // ตั้งค่าเงาสำหรับข้อความให้อ่านง่ายขึ้น
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    // --- HP Bar (Line 1) ---
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(startX, startY, barWidth, barHeight); // พื้นหลังโปร่งแสง
    ctx.fillStyle = '#e33'; ctx.fillRect(startX, startY, Math.max(0, (player.hp/player.maxHp) * barWidth), barHeight);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth=1; ctx.strokeRect(startX, startY, barWidth, barHeight); // เพิ่มเส้นขอบ
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.max(0,Math.floor(player.hp))}/${Math.floor(player.maxHp)}`, startX + barWidth / 2, startY + barHeight - 1);

    // --- MP Bar (Line 2) ---
    const mpY = startY + barHeight + 2; // ลดช่องว่างระหว่างหลอด
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(startX, mpY, barWidth, barHeight); // พื้นหลังโปร่งแสง
    ctx.fillStyle = '#3fa'; ctx.fillRect(startX, mpY, Math.max(0, (player.mp/player.maxMp) * barWidth), barHeight);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth=1; ctx.strokeRect(startX, mpY, barWidth, barHeight); // เพิ่มเส้นขอบ
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.max(0,Math.floor(player.mp))}/${Math.floor(player.maxMp)}`, startX + barWidth / 2, mpY + barHeight - 1);

    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; // รีเซ็ตเงา
    ctx.textAlign = 'start';
  }catch(e){ /* ignore render errs */ }
  renderBossUI();
}

function movePlayer(dir){
  const deltas = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}; const d=deltas[dir]; if(!d) return;
  const nx = player.x + d[0], ny = player.y + d[1];
  const pSize = player.size || 1;
  // ensure new footprint is within bounds
  if(nx < 0 || ny < 0 || (nx + pSize) > MAP_W || (ny + pSize) > MAP_H) return;
  // prevent moving into occupied tiles for any tile in the footprint
  let blocked = false;
  for(let dx=0; dx<pSize && !blocked; dx++) for(let dy=0; dy<pSize; dy++) if(isOccupied(nx+dx, ny+dy, true)) { blocked = true; break; }
  if(blocked) return;
  player.x = nx; player.y = ny; // do NOT log movement to central log (user requested)
  draw(); saveState(); checkNearbyNPC();
}

function checkNearbyNPC(){
  // find any NPC adjacent (Manhattan 1) to any tile in player's footprint
  const pSize = player.size || 1;
  const nearby = npcs.find(n=>{
    for(let px=0; px<pSize; px++) for(let py=0; py<pSize; py++){
      const dist = Math.abs(n.x - (player.x + px)) + Math.abs(n.y - (player.y + py));
      if(dist === 1) return true;
    }
    return false;
  });
  if(nearby){ // small indicator in log temporarily
    const d=document.createElement('div'); d.textContent = `กดโจมตีเพื่อคุยกับ ${nearby.label}`; logEl.prepend(d); setTimeout(()=>{ if(logEl.firstChild===d) logEl.removeChild(d); }, 2500);
  }
}

function playerPrimaryAction(){
  // If adjacent to NPC -> interact; else attack
  const pSize = player.size || 1;
  const npc = npcs.find(n=>{
    for(let px=0; px<pSize; px++) for(let py=0; py<pSize; py++){
      const dist = Math.abs(n.x - (player.x + px)) + Math.abs(n.y - (player.y + py));
      if(dist === 1) return true;
    }
    return false;
  });
  if(npc){ interactWithNPC(npc); return; }
  playerAttack();
}

function interactWithNPC(n){
  if(n.type==='shop'){
    document.getElementById('shop-title').textContent = 'ร้านค้า';
    // rebuild shop UI in case other systems (eg. enchant) previously wrote into the shop list
    try{ populateShopList(); }catch(e){ console.warn('populateShopList error', e); }
    shopModal.classList.remove('hidden');
  } else if(n.type==='quest'){
    // Quest NPC: accept or turn-in daily quest
    questTitle.textContent = 'เควสรายวัน';
    // ensure accept button exists
    const acceptBtn = document.querySelector('.accept-quest');
    // clear any previous turn-in button
    let turnBtn = document.getElementById('turnin-quest-btn'); if(turnBtn) turnBtn.remove();
    if(!state.quest){
  questBody.textContent = 'เควสประจำวัน: จัดการมอนสเตอร์ 10 ตัว\nรางวัล: 1 เลเวล และเงิน 200';
      acceptBtn.style.display = 'inline-block';
      questModal.classList.remove('hidden');
    } else {
      // show progress
      acceptBtn.style.display = 'none';
  questBody.textContent = `ความคืบหน้า: ${state.quest.progress||0}/${state.quest.target}`;
      questModal.classList.remove('hidden');
      // if complete, show turn-in button
      if(state.quest.progress >= state.quest.target){
        turnBtn = document.createElement('button'); turnBtn.id='turnin-quest-btn'; turnBtn.className='btn'; turnBtn.textContent='ส่งเควส';
        turnBtn.addEventListener('click', ()=>{
          // reward: level up (rewardLevel) and money
          const rewardLevel = state.quest.rewardLevel || 0;
          const rewardMoney = state.quest.rewardMoney || 0;
          const prevLevel = state.level;
          state.level = Math.min(99, state.level + rewardLevel);
          const levelsGained = state.level - prevLevel;
          // grant stat points per level
          state.statPoints = (state.statPoints || 0) + (levelsGained * 5);
          state.money += rewardMoney;
          // clear quest and update UI
          state.quest = null; renderQuestList(); renderHUD(); saveState(); questModal.classList.add('hidden');
          showQuestCompleteBanner(`เควสสำเร็จ! ได้ +${rewardLevel} เลเวล และ ${rewardMoney} เหรียญ`);
          log(`ส่งเควสรับ: +${rewardLevel} เลเวล และ ${rewardMoney} เหรียญ`);
        });
        document.querySelector('#quest-modal .modal-inner').appendChild(turnBtn);
      }
    }
  } else if(n.type==='enchant'){
    // Enchant NPC: show UI to enchant equipped weapon/armor
    document.getElementById('shop-title').textContent = 'ตีบวก (ใช้ 10000 เหรียญ)';
    // build enchant UI inside shop-list
    shopList.innerHTML = '';
    const wep = state.equipped.weapon; const arm = state.equipped.armor;
    const makeRow = (label, item, slot)=>{
      const row = document.createElement('div'); row.className='shop-row';
      row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center';
      const left = document.createElement('div'); left.innerHTML = `${label}: ${item? (item.name + (item.rarity? (' ['+item.rarity+']') : '')) : 'ไม่มี'}`;
      const right = document.createElement('div');
      const btn = document.createElement('button'); btn.className='btn'; btn.textContent = 'ตีบวก';
      btn.addEventListener('click', ()=> doEnchant(slot));
      right.appendChild(btn);
      row.appendChild(left); row.appendChild(right);
      return row;
    };
    shopList.appendChild(makeRow('อาวุธ', wep, 'weapon'));
    shopList.appendChild(makeRow('ชุดเกราะ', arm, 'armor'));
    shopModal.classList.remove('hidden');
  } else {
    log('คุยกับ NPC: '+(n.label||n.id));
  }
}

function playerAttack(){
  const now = Date.now();
  if((skillCooldowns.atk || 0) > now){ log('ปุ่มโจมตีกำลังคูลดาวน์'); return; }
  // find monster in range considering footprint (size x size)
  const inRange = monsters.find(m=>{
    const s = m.size || 1;
    // compute minimum Manhattan distance between any player tile and any monster tile
    let minDist = Infinity;
    const pSize = player.size || 1;
    for(let px=0; px<pSize; px++) for(let py=0; py<pSize; py++){
      const pxPos = player.x + px, pyPos = player.y + py;
      for(let dx=0;dx<s;dx++) for(let dy=0;dy<s;dy++){
        const mx = m.x + dx, my = m.y + dy;
        const dist = Math.abs(mx - pxPos) + Math.abs(my - pyPos);
        if(dist < minDist) minDist = dist;
      }
    }
    if(CLASSES[state.selectedClass].type==='ranged') return minDist<=2;
    return minDist===1;
  });
  // play attack SFX and set cooldown even if there's no target nearby
  try{ AudioManager.playSFX('sfxAttack', 0.9); }catch(e){}
  // set atk cooldown (1 second)
  skillCooldowns.atk = now + (SKILL_DEFS.atk.cool || 1000);
  if(!inRange){ log('ไม่มีเป้าหมายใกล้เคียง'); draw(); saveState(); return; }
  const dmg = Math.max(1, state.stats.str + rand(0,3)); inRange.hp -= dmg; log(`${state.name}: โจมตี -${dmg}`);
  if(inRange.hp<=0){ onMonsterDeath(inRange); } else { monsterAttack(inRange); renderBossUI(); }
  draw(); saveState();
}

function monsterAttack(m){
  // scale damage: bosses hit very hard, minibosses hit hard, regular mobs do light damage
  let dmg = 0;
  if(m.isBoss){
    // very large, scaling with player level and random variance
    dmg = Math.max(1, 50 + (state.level * 20) + rand(0, 200));
  } else if(m.isMini){
    dmg = Math.max(1, 10 + (state.level * 5) + rand(0, 50));
  } else {
    dmg = Math.max(1, 2 + rand(0, state.level));
  }
  player.hp -= dmg;
  log(`มอนเตอร์: โจมตี -${dmg}`);
  try{ AudioManager.playSFX('sfxMonsterAttack', 0.9); }catch(e){}
  if(player.hp<=0){ handlePlayerDeath(); }
}

function handlePlayerDeath(){
  // on death: show respawn modal with 10s countdown; allow immediate respawn button
  player.hp = 0;
  saveState();
  showRespawnModal();
  try{ AudioManager.playSFX('sfxPlayerDeath', 1); }catch(e){}
}

// respawn modal and logic
let _respawnTimer = null;
let _respawnSeconds = 10;
function createRespawnModal(){
  if(document.getElementById('respawn-modal')) return;
  const m = document.createElement('div'); m.id='respawn-modal'; m.className='modal hidden';
  m.innerHTML = `<div class="modal-inner"><h3>คุณตาย</h3><div id="respawn-body" style="margin-top:8px">จะเกิดใหม่ใน <span id="respawn-seconds">10</span> วินาที</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="respawn-now" class="btn primary">เกิดใหม่ทันที</button></div></div>`;
  document.body.appendChild(m);
  document.getElementById('respawn-now').addEventListener('click', ()=>{ respawnNow(); });
}

function showRespawnModal(){
  createRespawnModal();
  const modal = document.getElementById('respawn-modal');
  document.getElementById('respawn-seconds').textContent = String(_respawnSeconds);
  modal.classList.remove('hidden');
  // start countdown
  clearInterval(_respawnTimer);
  _respawnSeconds = 10;
  _respawnTimer = setInterval(()=>{
    _respawnSeconds -= 1;
    const el = document.getElementById('respawn-seconds'); if(el) el.textContent = String(_respawnSeconds);
    if(_respawnSeconds <= 0){ clearInterval(_respawnTimer); respawnNow(); }
  }, 1000);
}

function respawnNow(){
  clearInterval(_respawnTimer); _respawnTimer = null; _respawnSeconds = 10;
  const modal = document.getElementById('respawn-modal'); if(modal) modal.classList.add('hidden');
  // warp to starting town and restore HP/MP
  state.mapId = 1;
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  saveState();
  log('เกิดใหม่แล้ว: วาปกลับเมืองเริ่มต้น');
  initMap();
  try{ AudioManager.playMusic('lobby'); }catch(e){}
}

function onMonsterDeath(m){
  const coin = rand( (state.mapId*50), (state.mapId*150) );
  if(coin>0){ state.money += coin; log(`ได้รับเหรียญ: ${coin}`); }
  // exp reward
  const expGain = Math.max(5, 10 * state.mapId);
  state.exp += expGain; log(`ได้รับ EXP: ${expGain}`);
  if(state.exp >= state.expToNext){ state.exp -= state.expToNext; state.level++; state.statPoints += 3; state.expToNext = Math.floor(state.expToNext*1.25); log(`เลเวลขึ้น! Lv ${state.level}`); if(state.level>=30) state.skillsUnlocked.x=true; if(state.level>=60) state.skillsUnlocked.c=true; }
  // cap level at 99 and handle final unlocks
  if(state.level >= 99){ state.level = 99; state.exp = 0; state.expToNext = 999999999; state.skillsUnlocked.x = true; state.skillsUnlocked.c = true; log('เลเวลสูงสุดถึงแล้ว: 99'); }
  // drop (regular small chance or handled by miniboss/boss logic elsewhere)
  const dropChance = 0.15 + (state.stats.luk*0.01);
  if(Math.random() < dropChance){ addItemToBag({id:'equip_'+rand(1,9999),name:'อุปกรณ์สุ่ม',type:'equip',slot: (Math.random()<0.5? 'weapon':'armor')},1); log('ได้รับไอเทม: อุปกรณ์สุ่ม'); }
  monsters = monsters.filter(x=>x.id!==m.id);
  try{ AudioManager.playSFX('sfxMonsterDeath', 0.9); }catch(e){}
  // schedule respawn for regular monsters
  if(!m.isBoss && !m.isMini){ const spawnMap = m.mapId || state.mapId; setTimeout(()=>{ // only respawn if the spawn map still allows mobs and the player hasn't moved town
      if(spawnMap !==1 && spawnMap !== 5){ const pos=findFreeTile(); if(pos && spawnMap === state.mapId) monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:10+(state.level*2),maxHp:10+(state.level*2), mapId: spawnMap, img: MONSTER_IMAGES[spawnMap]}); draw(); }
    }, 4000); }
  // miniboss respawn after 1 minute
  if(m.isMini){ const spawnMap = m.mapId || state.mapId; setTimeout(()=>{ // only spawn if map unchanged and map allows mobs (no town)
      if(spawnMap !== 1 && spawnMap !== 5 && state.mapId===spawnMap){ const pos=findFreeTile(); if(pos) monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:80 + state.level*5,maxHp:80 + state.level*5,isMini:true, mapId: spawnMap, img: MONSTER_IMAGES[spawnMap]}); draw(); }
    }, 60*1000); }
  if(m.isBoss){ state.money += rand(5000,10000); addItemToBag({id:'boss_loot',name:'ของบอส',type:'equip',slot:'weapon'},1); log('บอสถูกฆ่า! ได้ของบอส');
    const spawnMap = m.mapId || state.mapId;
    const respawnMs = (spawnMap===5) ? 30*60*1000 : 5*60*1000;
    state.bossDead = state.bossDead || {};
    state.bossDead[spawnMap] = Date.now() + respawnMs;
    setTimeout(()=>{
      // only respawn if spawnMap still allows boss (non-town) and spawnMap is still the same map context
      if(spawnMap !== 1){
        const pos = (spawnMap===5) ? findFreeTileNear(Math.floor(MAP_W/2),2,3) : {x:Math.floor(MAP_W/2),y:1};
        if(pos && !isOccupied(pos.x,pos.y)){
          if(spawnMap === 5){
            const bossHp = 100000 + (state.level * 5000);
            monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:bossHp,maxHp:bossHp,isBoss:true, mapId: spawnMap, size:3, img: MONSTER_IMAGES['boss_map5'], name: 'เวิลด์บอส'});
          } else {
            monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:800 + state.level*40,maxHp:800 + state.level*40,isBoss:true, mapId: spawnMap, size: (spawnMap===5?3:1), img: MONSTER_IMAGES[spawnMap]});
          }
        }
        draw();
      }
      delete state.bossDead[spawnMap]; saveState();
    }, respawnMs);
  }
  // quest progression: if daily kill quest active, increment progress
  if(state.quest && state.quest.type==='daily' && typeof state.quest.progress==='number' && state.quest.progress < state.quest.target){
    state.quest.progress = (state.quest.progress||0) + 1;
    if(state.quest.progress >= state.quest.target){ state.quest.progress = state.quest.target; log('เควสรายวัน: ครบแล้ว! กลับไปส่งที่ NPC เควส'); }
  } renderBossUI();
  renderHUD(); renderInventory(); saveState(); }

function handleSkill(k){
  if(k==='z'){ useSkill('z'); }
  if(k==='x'){ if(!state.skillsUnlocked.x && state.level<30){ log('สกิล X ปลดล็อก Lv 30'); return } useSkill('x'); }
  if(k==='c'){ if(!state.skillsUnlocked.c && state.level<60){ log('สกิล C ปลดล็อก Lv 60'); return } useSkill('c'); }
}

function useSkill(key){
  const def = SKILL_DEFS[key];
  if(!def){ log('Unknown skill ' + key); return; }
  const now = Date.now();
  // check cooldown
  if((skillCooldowns[key]||0) > now){ log(`สกิล ${key.toUpperCase()} กำลังคูลดาวน์`); return; }
  // check MP
  if(player.mp < def.cost){ log('มานาไม่พอ'); return; }
  // deduct MP and set cooldown (if any)
  player.mp = Math.max(0, player.mp - def.cost);
  if(def.cool && def.cool>0) skillCooldowns[key] = now + def.cool;
  log(`${state.name} ใช้สกิล ${key.toUpperCase()} (-${def.cost} MP)`);

  // skill effects (preserve existing behavior)
  if(key==='z'){ playerAttack(); }
  else if(key==='x'){ monsters.forEach(m=>{ // apply to monsters whose footprint has any tile within 2 of player
      const s = m.size || 1; let hit=false; for(let dx=0;dx<s && !hit;dx++) for(let dy=0;dy<s;dy++){ const mx=m.x+dx,my=m.y+dy; if(Math.abs(mx-player.x)+Math.abs(my-player.y)<=2) { hit=true; break; } }
      if(hit){ const dmg = state.stats.str*2; m.hp -= dmg; if(m.hp<=0) onMonsterDeath(m); log(`สกิล X ทำ dmg ${dmg}`); }
    }); draw(); renderBossUI(); }
  else if(key==='c'){ monsters.forEach(m=>{ const dmg = state.stats.int*3; m.hp -= dmg; if(m.hp<=0) onMonsterDeath(m); }); draw(); }

  // play skill SFX for X and C
  try{ if(key==='x' || key==='c') AudioManager.playSFX('sfxSkill', 0.9); }catch(e){}

  renderHUD(); updateSkillUI(); saveState();
}

// inventory & equip
function addItemToBag(item,qty){ qty = qty || 1; if(item.type === 'consumable'){
  // stack into existing slots up to 99
  let remaining = qty;
  for(const slot of state.inventory){ if(remaining<=0) break; if(slot.type==='consumable' && slot.id===item.id){ const can = 99 - (slot.qty||0); if(can>0){ const take = Math.min(can, remaining); slot.qty = (slot.qty||0) + take; remaining -= take; } } }
  while(remaining>0 && state.inventory.length < state.bagSize){ const take = Math.min(99, remaining); state.inventory.push({...item, qty: take}); remaining -= take; }
  if(remaining>0){ log('เหลือไอเทมที่เก็บไม่ได้ เนื่องจากกระเป๋าเต็ม'); }
  return;
}
// equip or non-stackables
if(state.inventory.length < state.bagSize){ state.inventory.push({...item, qty: qty}); } else { log('กระเป๋าเต็ม'); }
}
function renderInventory(){
  inventoryGrid.innerHTML='';
  const size = state.bagSize;
  for(let i=0;i<size;i++){
    const it = state.inventory[i];
    const slot = document.createElement('div'); slot.className='inv-slot';
    if(it){
      const card = document.createElement('div'); card.className='inv-item';
  const img = document.createElement('img'); img.src = getItemImageSrc(it); img.alt = it.name; img.onerror = function(){ this.style.display='none'; };
  const iqty = document.createElement('div'); iqty.className='iqty'; iqty.textContent = 'x'+(it.qty||1);
  // compact inventory: only image + qty; name is in title
  card.appendChild(img); card.appendChild(iqty);
  card.title = it.name;
      card.addEventListener('click', ()=> openItemModal(i));
      slot.appendChild(card);
    } else {
      slot.textContent = '—';
    }
    inventoryGrid.appendChild(slot);
  }
  renderEquips();
}

function renderEquips(){
  // display equipped names
  const wEl = document.getElementById('slot-weapon');
  const aEl = document.getElementById('slot-armor');
  if(wEl) wEl.textContent = state.equipped.weapon ? state.equipped.weapon.name : '—';
  if(aEl) aEl.textContent = state.equipped.armor ? state.equipped.armor.name : '—';
  // make them clickable to unequip (move item back to inventory if space)
  try{
  if(wEl){ const nw = wEl.cloneNode(true); wEl.parentNode.replaceChild(nw, wEl); if(state.equipped.weapon){ nw.style.cursor='pointer'; nw.title='คลิกเพื่อถอดอาวุธ'; nw.addEventListener('click', ()=> showConfirm('ถอดอาวุธ?', ()=> unequipSlot('weapon'))); } }
  if(aEl){ const na = aEl.cloneNode(true); aEl.parentNode.replaceChild(na, aEl); if(state.equipped.armor){ na.style.cursor='pointer'; na.title='คลิกเพื่อถอดชุดเกราะ'; na.addEventListener('click', ()=> showConfirm('ถอดชุดเกราะ?', ()=> unequipSlot('armor'))); } }
  }catch(e){ /* ignore */ }
}

function openItemModal(idx){
  const it = state.inventory[idx]; if(!it) return;
  const modal = document.getElementById('item-modal');
  document.getElementById('item-title').textContent = it.name;
  const body = document.getElementById('item-body'); body.innerHTML = '';
  // show larger image at top of modal (if available)
  const bigImg = document.createElement('img'); bigImg.src = getItemImageSrc(it); bigImg.alt = it.name; bigImg.style.width='96px'; bigImg.style.height='96px'; bigImg.style.objectFit='contain'; bigImg.style.borderRadius='8px'; bigImg.onerror = function(){ this.style.display='none'; };
  const bigWrap = document.createElement('div'); bigWrap.style.display='flex'; bigWrap.style.justifyContent='center'; bigWrap.style.marginBottom='8px'; bigWrap.appendChild(bigImg); body.appendChild(bigWrap);

  const p = document.createElement('div'); p.textContent = `จำนวน: ${it.qty||1}`; body.appendChild(p);
  const desc = document.createElement('div'); desc.style.marginTop='8px';
  if(it.type==='consumable') desc.textContent = `${it.name} — ${it.hp?('ฟื้นเลือด '+it.hp+' หน่วย'): (it.mp?('ฟื้นมานา '+it.mp+' หน่วย'):'')}`;
  else desc.textContent = `${it.name} — อุปกรณ์ (${it.slot})`;
  if(it.rarity){ const rtag = document.createElement('div'); rtag.style.marginTop='6px'; rtag.textContent = `ความหายาก: ${it.rarity}`; desc.appendChild(rtag); }
  body.appendChild(desc);
  const actions = document.getElementById('item-actions'); actions.innerHTML='';
  if(it.type==='consumable'){
    const useBtn = document.createElement('button'); useBtn.className='btn'; useBtn.textContent='ใช้'; useBtn.addEventListener('click', ()=>{
      if(it.hp) player.hp = Math.min(player.maxHp, player.hp + it.hp);
      if(it.mp) player.mp = Math.min(player.maxMp, player.mp + it.mp);
      it.qty = (it.qty||1)-1; if(it.qty<=0) state.inventory.splice(idx,1);
      renderInventory(); renderHUD(); saveState(); toggleModal(modal); log(`ใช้ไอเทม: ${it.name}`);
    }); actions.appendChild(useBtn);
  }
  if(it.type==='equip'){
    const equipBtn = document.createElement('button'); equipBtn.className='btn'; equipBtn.textContent='สวมใส่'; equipBtn.addEventListener('click', ()=>{
      if(it.slot==='weapon') state.equipped.weapon = it; else state.equipped.armor = it;
      state.inventory.splice(idx,1);
      renderInventory(); renderEquips(); renderHUD(); saveState(); toggleModal(modal); log(`สวมใส่: ${it.name}`);
    }); actions.appendChild(equipBtn);
  }
  const cancelBtn = document.createElement('button'); cancelBtn.className='btn'; cancelBtn.textContent='ยกเลิก'; cancelBtn.addEventListener('click', ()=>{ toggleModal(modal); }); actions.appendChild(cancelBtn);
  modal.classList.remove('hidden');
}

// enchant helper
function doEnchant(slot){
  if(state.money < 10000){ log('เงินไม่พอสำหรับตีบวก (ต้องมี 10000)'); return; }
  const item = state.equipped[slot]; if(!item){ log('ไม่มีไอเทมในช่องที่จะตีบวก'); return; }
  // pay
  state.money -= 10000;
  // rarity roll: common 70%, rare 30%, epic 10%, legend 1% (legend overlaps — we'll normalize)
  const r = Math.random()*100;
  let rarity='Common'; let bonus=0;
  if(r < 1){ rarity='Legend'; bonus = rand(15,30); }
  else if(r < 11){ rarity='Epic'; bonus = rand(8,14); }
  else if(r < 41){ rarity='Rare'; bonus = rand(4,7); }
  else { rarity='Common'; bonus = rand(1,3); }
  // apply bonus to atk or def depending on slot
  if(slot==='weapon'){ item.atk = (item.atk||0) + bonus; }
  else if(slot==='armor'){ item.def = (item.def||0) + bonus; }
  item.rarity = rarity;
  log(`ตีบวกสำเร็จ: ${item.name} -> [${rarity}] (+${bonus})`);
  renderEquips(); renderInventory(); renderHUD(); saveState();
}

function renderStatsModal(){
  const container = document.getElementById('stats-full');
  container.innerHTML = '';
  const leftKeys = ['str','agi','vit']; const rightKeys = ['int','dex','luk'];
  const wrapper = document.createElement('div'); wrapper.style.display = 'flex'; wrapper.style.gap = '10px';
  const colBase = 'flex:1;min-width:140px;padding:8px;border-radius:8px;background:#071826;';
  const leftCol = document.createElement('div'); leftCol.style.cssText = colBase;
  const rightCol = document.createElement('div'); rightCol.style.cssText = colBase;

  // header: name, class and level - improved layout
  const head = document.createElement('div'); head.style.marginBottom='8px'; head.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b style="font-size: 18px;">${state.name || 'ผู้เล่น'}</b><div style="font-size:12px;opacity:0.85;margin-top:2px;">อาชีพ: ${CLASSES[state.selectedClass]?.name || state.selectedClass}</div></div><div style="background: rgba(0,0,0,0.2); padding: 4px 8px; border-radius: 6px;">Lv ${state.level}</div></div>`;
  container.appendChild(head);

  const makeRow = (k)=>{
    const base = state.stats[k] || 0; let bonus = 0;
    if(state.equipped.weapon && state.equipped.weapon.atk && k==='str') bonus += state.equipped.weapon.atk;
    if(state.equipped.armor && state.equipped.armor.def && k==='vit') bonus += state.equipped.armor.def;
    const row = document.createElement('div'); row.style.display='flex'; row.style.alignItems='center'; row.style.justifyContent='space-between'; row.style.margin='6px 0';
    const left = document.createElement('div'); left.innerHTML = `<b style="width: 40px; display: inline-block;">${k.toUpperCase()}</b> ${base} ${ bonus ? `<span style="color:#6ee7b7">(+${bonus})</span>` : '' }`;
    const right = document.createElement('div'); right.style.display='flex'; right.style.alignItems='center'; right.style.gap='8px';
    const btn = document.createElement('button'); btn.className='btn stat-add-btn'; btn.textContent='+';
    if (state.statPoints > 0) {
      btn.classList.add('glowing');
      btn.disabled = false;
      btn.addEventListener('click', ()=>{ if(state.statPoints>0){ state.stats[k] = (state.stats[k]||0) + 1; state.statPoints--; renderStatsModalFull(); renderHUD(); saveState(); } });
    } else {
      btn.classList.remove('glowing');
      btn.disabled = true;
    }
    right.appendChild(btn);
    row.appendChild(left); row.appendChild(right); return row;
  };

  leftKeys.forEach(k=> leftCol.appendChild(makeRow(k)));
  rightKeys.forEach(k=> rightCol.appendChild(makeRow(k)));
  wrapper.appendChild(leftCol); wrapper.appendChild(rightCol);
  container.appendChild(wrapper);
}

function unequipSlot(slot){ const item = state.equipped[slot]; if(!item){ log('ไม่มีไอเทมในช่องนี้'); return; } if(state.inventory.length >= (state.bagSize||16)){ log('ไม่สามารถถอดอุปกรณ์ได้: กระเป๋าเต็ม'); return; } state.inventory.push(item); state.equipped[slot] = null; renderInventory(); renderEquips(); renderHUD(); saveState(); log(`ถอดอุปกรณ์: ${item.name}`); }

// reusable confirm modal: show a confirmation with message and two buttons (confirm/cancel)
function showConfirm(message, onConfirm){
  // create modal if not exists
  let cm = document.getElementById('confirm-modal');
  if(!cm){ cm = document.createElement('div'); cm.id='confirm-modal'; cm.className='modal hidden'; cm.innerHTML = `<div class="modal-inner"><h3 id="confirm-title"></h3><div id="confirm-body" style="margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end"><button id="confirm-cancel" class="btn">ปิด</button><button id="confirm-ok" class="btn primary">ยืนยัน</button></div></div>`; document.body.appendChild(cm);
    document.getElementById('confirm-cancel').addEventListener('click', ()=>{ cm.classList.add('hidden'); });
  }
  // set message
  const title = document.getElementById('confirm-title'); const body = document.getElementById('confirm-body');
  if(title) title.textContent = 'ยืนยัน'; if(body) body.textContent = message;
  cm.classList.remove('hidden');
  const ok = document.getElementById('confirm-ok'); const cancel = document.getElementById('confirm-cancel');
  // cleanup previous handlers by cloning
  const okNew = ok.cloneNode(true); ok.parentNode.replaceChild(okNew, ok);
  const cancelNew = cancel.cloneNode(true); cancel.parentNode.replaceChild(cancelNew, cancel);
  okNew.addEventListener('click', ()=>{ cm.classList.add('hidden'); try{ onConfirm && onConfirm(); }catch(e){} });
  cancelNew.addEventListener('click', ()=>{ cm.classList.add('hidden'); });
}

function renderHUD(){ moneyEl.textContent = state.money; renderEquips(); renderQuestList(); const modalExp = document.getElementById('modal-exp-fill'); if(modalExp) modalExp.style.width = Math.min(100,(state.exp/state.expToNext*100)) + '%'; }

// helper: find free tile near a center
function findFreeTileNear(cx,cy,size){
  size = size || 1;
  // try expanding radius to find a valid top-left where size x size fits and is free
  for(let r=0;r<6;r++){
    const x = Math.max(1,Math.min(Math.max(1, MAP_W - size - 1), cx + rand(-r,r)));
    const y = Math.max(1,Math.min(Math.max(1, MAP_H - size - 1), cy + rand(-r,r)));
    // ensure full footprint is free
    let blocked = false;
    for(let dx=0;dx<size && !blocked;dx++) for(let dy=0;dy<size;dy++) if(isOccupied(x+dx,y+dy)) { blocked = true; break; }
    if(!blocked) return {x,y};
  }
  return null;
}

// Skills with mana and cooldowns
// cooldown values in milliseconds: z=5s, x=10s, c=15s, atk=1s
const SKILL_DEFS = { atk:{cost:0,cool:1000}, z:{cost:5,cool:5*1000}, x:{cost:15,cool:10*1000}, c:{cost:30,cool:15*1000} };
const skillCooldowns = { atk:0, z:0,x:0,c:0 };

function updateSkillUI(){
  document.querySelectorAll('.skill-btn[data-key]').forEach(b=>{
    const k=b.dataset.key; const now=Date.now(); const cd = Math.max(0,(skillCooldowns[k]||0)-now);
    // text overlay for seconds remaining
    let overlay = b.querySelector('.cd');
    if(!overlay){ overlay=document.createElement('div'); overlay.className='cd'; overlay.style.position='absolute'; overlay.style.left='0'; overlay.style.top='0'; overlay.style.right='0'; overlay.style.bottom='0'; overlay.style.display='flex'; overlay.style.alignItems='center'; overlay.style.justifyContent='center'; overlay.style.color='#fff'; overlay.style.pointerEvents='none'; overlay.style.textShadow='0 1px 0 rgba(0,0,0,0.6)'; b.style.position='relative'; b.appendChild(overlay); }

    // fill bar for cooldown (at bottom of button)
    let fill = b.querySelector('.skill-cd');
    if(!fill){ fill = document.createElement('div'); fill.className='skill-cd'; fill.style.position='absolute'; fill.style.left='0'; fill.style.bottom='0'; fill.style.height='6px'; fill.style.width='0%'; fill.style.background='linear-gradient(90deg,#60a5fa,#6ee7b7)'; fill.style.borderRadius='0 0 6px 6px'; fill.style.pointerEvents='none'; b.appendChild(fill); }

    const def = SKILL_DEFS[k] || {cost:0,cool:0};
    if(cd>0 && def.cool && def.cool>0){
      overlay.style.display='flex'; overlay.textContent = Math.ceil(cd/1000)+'s';
      // show elapsed progress: 0% -> 100% as cooldown progresses
      const frac = Math.min(1, Math.max(0, 1 - (cd / def.cool)));
      fill.style.width = (frac*100)+'%';
      fill.style.opacity = '1';
      // dim the button while on cooldown
      b.style.filter = 'grayscale(30%) brightness(0.85)';
      b.disabled = true;
    } else {
      overlay.style.display='none'; overlay.textContent='';
      fill.style.width = '0%'; fill.style.opacity = '0';
      b.style.filter = '';
      b.disabled = false;
    }
  });
}

// setup game UI: bottom-right skills and larger movement grid
function setupGameUI(){
  // ensure we don't duplicate if called multiple times
  if(document.querySelector('.hud-bottomright')) return;
  // hide original left-bottom skill cluster and mobile dpad to avoid duplicates
  const origSkill = document.getElementById('skill-cluster'); if(origSkill) origSkill.style.display='none';
  const origDpad = document.getElementById('mobile-dpad'); if(origDpad) origDpad.style.display='none';
  const hudBR = document.createElement('div'); hudBR.className='hud hud-bottomright';
  const skillWrap = document.createElement('div'); skillWrap.className='skill-cluster-bottom';
  // create skill buttons (show per-class skill name, MP cost and short description)
  ['z','x','c'].forEach(k=>{
    const btn = document.createElement('button'); btn.className='skill-btn'; btn.dataset.key = k;
    // try to find skill info from the currently selected class; fall back to key
    const cls = CLASSES[state.selectedClass] || Object.values(CLASSES)[0];
    const sk = cls.skills.find(s=>s.k === k);
    const name = sk ? sk.name : k.toUpperCase();
    const desc = sk ? sk.desc : '';
    const cost = (SKILL_DEFS[k] && SKILL_DEFS[k].cost) ? SKILL_DEFS[k].cost : 0;
    // compact layout: key + name on first line, MP cost on right, small description under
    btn.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="font-weight:700">${k.toUpperCase()} ${name}</div>
        <div style="font-size:12px;opacity:0.9">MP ${cost}</div>
      </div>
      <div style="font-size:12px;color:#9fb7c4;margin-top:6px">${desc}</div>
    `;
    btn.addEventListener('click', ()=> handleSkill(k));
    skillWrap.appendChild(btn);
  });
  // Attack button styled like skill buttons so it participates in the same cooldown UI
  const attackBtn = document.createElement('button');
  attackBtn.className = 'skill-btn primary';
  attackBtn.dataset.key = 'atk';
  const atkCost = (SKILL_DEFS.atk && SKILL_DEFS.atk.cost) ? SKILL_DEFS.atk.cost : 0;
  attackBtn.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <div style="font-weight:700">___ โจมตี</div>
      <div style="font-size:12px;opacity:0.9">MP ${atkCost}</div>
    </div>
    <div class="skill-desc" style="font-size:12px;margin-top:6px">โจมตีปกติ (1s)</div>
  `;
  attackBtn.addEventListener('click', ()=> playerPrimaryAction());
  skillWrap.appendChild(attackBtn);
  hudBR.appendChild(skillWrap); document.body.appendChild(hudBR);

  // movement grid into stats-cluster area (left-bottom)
  const statsCluster = document.getElementById('stats-cluster'); if(statsCluster){
    // create a 3x2 grid (no top empty row) with positions:
    // row 0: [empty, UP, empty]
    // row 1: [LEFT, DOWN, RIGHT]
    const grid = document.createElement('div'); grid.className='move-grid';
    // First row (three cells)
    for(let c=0;c<3;c++){
      const cell=document.createElement('div'); cell.className='cell';
      if(c===1){ cell.textContent='▲'; cell.classList.add('button'); cell.addEventListener('click', ()=> movePlayer('up')); }
      grid.appendChild(cell);
    }
    // Second row (left, down, right)
    const dirs = ['left','down','right'];
    const symbols = ['◀','▼','▶'];
    for(let i=0;i<3;i++){
      const cell=document.createElement('div'); cell.className='cell button'; cell.textContent = symbols[i]; cell.addEventListener('click', ()=> movePlayer(dirs[i])); grid.appendChild(cell);
    }
    statsCluster.appendChild(grid);
  }
  updateSkillUI();
  // refresh skill UI regularly so cooldown bars animate
  if(!window._skillUiInterval){ window._skillUiInterval = setInterval(updateSkillUI,200); }
}

// render a full stats modal with exp and equip slots
function renderStatsModalFull(){
  const container = document.getElementById('stats-full'); container.innerHTML='';
  const header=document.createElement('div'); header.className='stats-header';
  header.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 4px;">
      <div style="line-height: 1.4;">
        <b style="font-size: 1.1em;">${state.name||'ผู้เล่น'}</b>
        <div style="font-size:12px; opacity:0.85; margin-top: 2px;">อาชีพ: ${CLASSES[state.selectedClass]?.name || state.selectedClass}</div>
      </div>
    </div>
    <div style="margin-top:8px; background: rgba(0,0,0,0.15); padding: 8px; border-radius: 6px;">
      <div style="font-size: 13px; color: var(--muted); margin-bottom: 4px;">เลเวล: <span style="color: var(--soft); font-weight: bold;">${state.level}</span></div>
      <div style="font-size: 13px; color: var(--muted);">แต้มสำหรับอัพ: <span style="color: var(--accent); font-weight: bold;">${state.statPoints}</span></div>
    </div>
  `;
  container.appendChild(header);
  const expWrap=document.createElement('div'); expWrap.style.margin='8px 0'; expWrap.innerHTML = `EXP <div style="width:100%;height:10px;background:#022;border-radius:6px;overflow:hidden;margin-top:6px"><div id="modal-exp-fill" style="height:100%;width:${Math.min(100,(state.exp/state.expToNext*100))}%;background:linear-gradient(90deg,#6ee7b7,#60a5fa)"></div></div><div style="margin-top:6px">${state.exp}/${state.expToNext}</div>`; container.appendChild(expWrap);
  // equipment display removed from stats modal. Equipment is managed via the inventory modal only.
  // render stat rows in same two-column style as compact modal
  const leftKeys = ['str','agi','vit']; const rightKeys = ['int','dex','luk'];
  const wrapper = document.createElement('div'); wrapper.style.display = 'flex'; wrapper.style.gap = '10px';
  const colBase = 'flex:1;min-width:140px;padding:8px;border-radius:8px;background:#071826;';
  const leftCol = document.createElement('div'); leftCol.style.cssText = colBase; const rightCol = document.createElement('div'); rightCol.style.cssText = colBase;
  const makeRow = (k)=>{ const base=state.stats[k]||0; let bonus=0; if(state.equipped.weapon && state.equipped.weapon.atk && k==='str') bonus+=state.equipped.weapon.atk; if(state.equipped.armor && state.equipped.armor.def && k==='vit') bonus+=state.equipped.armor.def; const row=document.createElement('div'); row.style.margin='6px 0'; row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center';
    const leftPart = `<div><b style="width: 40px; display: inline-block;">${k.toUpperCase()}</b> ${base} ${ bonus ? `<span style="color:#6ee7b7">(+${bonus})</span>` : '' }</div>`;
    const btn = document.createElement('button'); btn.className='btn stat-add-btn'; btn.textContent='+';
    if (state.statPoints > 0) {
        btn.classList.add('glowing');
        btn.disabled = false;
        btn.addEventListener('click', ()=>{ if(state.statPoints>0){ state.stats[k] = (state.stats[k]||0) + 1; state.statPoints--; renderStatsModalFull(); renderHUD(); saveState(); } });
    } else {
        btn.classList.remove('glowing');
        btn.disabled = true;
    }
    row.innerHTML = leftPart;
    row.appendChild(btn);
    return row;
  };
  leftKeys.forEach(k=> leftCol.appendChild(makeRow(k))); rightKeys.forEach(k=> rightCol.appendChild(makeRow(k)));
  wrapper.appendChild(leftCol); wrapper.appendChild(rightCol); container.appendChild(wrapper);
}

function canEnterMap(id){ if(id===3 && state.level<30) return false; if(id===4 && state.level<60) return false; if(id===5 && state.level<80) return false; return true; }

// monster movement interval
let mobMoveInterval = null;
function startMonsterMovement(){ if(mobMoveInterval) return; mobMoveInterval = setInterval(()=>{ monsters.forEach(m=>{ if(m.isBoss) return; if(Math.random()<0.6){ const nx = Math.max(1, Math.min(MAP_W-2, m.x + rand(-1,1))); const ny = Math.max(1, Math.min(MAP_H-2, m.y + rand(-1,1))); if(!isOccupied(nx,ny)) { m.x = nx; m.y = ny; } } }); draw(); }, 1200); }

function showBossDeadMsg(text){ let el = document.getElementById('boss-msg'); if(!el){ el = document.createElement('div'); el.id='boss-msg'; el.className='boss-msg'; document.body.appendChild(el); } el.textContent = text; el.style.display='block'; setTimeout(()=>{ el.style.display='none'; },7000); }

function showQuestCompleteBanner(text){ let existing = document.getElementById('quest-complete-banner'); if(existing) existing.remove(); const b = document.createElement('div'); b.id='quest-complete-banner'; b.className='boss-msg'; b.style.background='#2b8a4a'; b.textContent = text; document.body.appendChild(b); setTimeout(()=>{ if(b && b.parentNode) b.parentNode.removeChild(b); }, 3000); }

// quests (simple)
function renderQuestList(){ const el = document.getElementById('quest-list'); el.innerHTML=''; if(!state.quest){ el.textContent = 'ไม่มีเควสรายวัน'; return; }
  const q = state.quest;
  const title = document.createElement('div'); title.style.fontWeight='bold'; title.textContent = 'เควสรายวัน: '+(q.name || 'จักการมอนสเตอร์');
  const progress = document.createElement('div'); progress.style.marginTop='6px'; progress.textContent = `ความคืบหน้า: ${q.progress||0}/${q.target}`;
  const reward = document.createElement('div'); reward.style.marginTop='4px'; reward.style.fontSize='12px'; reward.textContent = `รางวัล: ${ (q.rewardLevel? ('+'+q.rewardLevel+' เลเวล ') : '') } ${ (q.rewardMoney? (q.rewardMoney + ' ฿') : '') }`;
  el.appendChild(title);
  // only show description if explicitly provided
  if(q.description && String(q.description).trim().length > 0){
    const desc = document.createElement('div'); desc.style.fontSize='12px'; desc.style.marginTop='4px'; desc.textContent = q.description;
    el.appendChild(desc);
  }
  el.appendChild(progress); el.appendChild(reward);
  if((q.progress||0) >= q.target){ const ready = document.createElement('div'); ready.style.color='#8be58b'; ready.style.marginTop='6px'; ready.textContent='สถานะ: พร้อมส่งที่ NPC เควส'; el.appendChild(ready); }
}

// --- Boss UI ---
function renderBossUI() {
    const barContainer = document.getElementById('boss-health-bar');
    const nameLabel = document.getElementById('boss-name-label');
    const hpFill = document.getElementById('boss-hp-fill');
    const hpText = document.getElementById('boss-hp-text');

    if (!barContainer || !nameLabel || !hpFill || !hpText) return;

    const boss = monsters.find(m => m.isBoss && m.mapId === 5);

    if (state.mapId === 5 && boss) {
        const hpPercent = Math.max(0, (boss.hp / boss.maxHp) * 100);
        nameLabel.textContent = boss.name || 'บอสสุดท้าย';
        hpFill.style.width = `${hpPercent}%`;
        hpText.textContent = `${Math.max(0, Math.floor(boss.hp))} / ${Math.floor(boss.maxHp)}`;
        barContainer.classList.add('visible');
        barContainer.classList.remove('hidden');
    } else {
        barContainer.classList.remove('visible');
        barContainer.classList.add('hidden');
    }
}
// --- UI Settings Logic ---
function setupUISettingsControls() {
    const settingsFab = document.getElementById('settings-fab');
    const settingsPopup = document.getElementById('settings-popup');
    const toggleDpadBtn = document.getElementById('toggle-dpad-btn');
    const toggleSkillsBtn = document.getElementById('toggle-skills-btn');
    const editUiBtn = document.getElementById('edit-ui-btn');
    const editOverlay = document.getElementById('ui-edit-overlay');
    const saveEditBtn = document.getElementById('save-edit-ui-btn');
    const resetEditBtn = document.getElementById('reset-edit-ui-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-ui-btn');

    const dpadCluster = document.getElementById('stats-cluster');
    const skillsCluster = document.querySelector('.hud-bottomright');
    const logToggleBtn = document.getElementById('log-toggle-btn');

    // Log toggle button
    if (logToggleBtn && logEl) {
        logToggleBtn.addEventListener('click', () => {
            uiSettings.logCollapsed = !uiSettings.logCollapsed;
            logEl.classList.toggle('log-collapsed', uiSettings.logCollapsed);
            logToggleBtn.style.transform = uiSettings.logCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
            saveState();
        });
    }

    // Toggle settings popup
    settingsFab.addEventListener('click', () => settingsPopup.classList.toggle('hidden'));
    document.addEventListener('click', (ev) => {
        if (!settingsPopup.classList.contains('hidden') && !settingsPopup.contains(ev.target) && ev.target !== settingsFab) {
            settingsPopup.classList.add('hidden');
        }
    });

    // Toggle D-Pad visibility
    toggleDpadBtn.addEventListener('click', () => {
        uiSettings.dpad.visible = !uiSettings.dpad.visible;
        dpadCluster.style.display = uiSettings.dpad.visible ? '' : 'none';
        toggleDpadBtn.setAttribute('aria-pressed', uiSettings.dpad.visible);
        saveState();
    });

    // Toggle Skills visibility
    toggleSkillsBtn.addEventListener('click', () => {
        uiSettings.skills.visible = !uiSettings.skills.visible;
        skillsCluster.style.display = uiSettings.skills.visible ? '' : 'none';
        toggleSkillsBtn.setAttribute('aria-pressed', uiSettings.skills.visible);
        saveState();
    });

    // --- Edit Mode Logic ---
    let originalUiState = {};

    editUiBtn.addEventListener('click', () => {
        settingsPopup.classList.add('hidden');
        // Ensure the overlay exists before trying to use it
        const overlay = document.getElementById('ui-edit-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        } else {
            // Fallback if the overlay is missing from HTML for some reason
            alert('โหมดแก้ไข UI ไม่พร้อมใช้งาน');
            return;
        }
        document.body.classList.add('ui-edit-mode');
        [dpadCluster, skillsCluster].forEach(el => el.classList.add('editable-ui'));

        // Save original state for cancellation
        originalUiState = JSON.parse(JSON.stringify(uiSettings));
    });

    cancelEditBtn.addEventListener('click', () => {
        uiSettings = JSON.parse(JSON.stringify(originalUiState)); // Restore
        applyAndSaveUISettings();
        editOverlay.classList.add('hidden');
        document.body.classList.remove('ui-edit-mode');
        [dpadCluster, skillsCluster].forEach(el => el.classList.remove('editable-ui'));
    });

    saveEditBtn.addEventListener('click', () => {
        // The settings are already updated by the drag/resize handlers, just save.
        saveState();
        editOverlay.classList.add('hidden');
        document.body.classList.remove('ui-edit-mode');
        [dpadCluster, skillsCluster].forEach(el => el.classList.remove('editable-ui'));
        log('บันทึกการตั้งค่า UI แล้ว');
    });

    // Reset UI button
    resetEditBtn.addEventListener('click', () => {
        // Define default settings
        const defaultUiSettings = {
            dpad: { visible: true, x: 12, y: 'auto', bottom: 12, scale: 1, left: 12, top: 'auto', right: 'auto' },
            skills: { visible: true, x: 'auto', y: 'auto', bottom: 12, scale: 1, left: 'auto', top: 'auto', right: 12 },
            logCollapsed: uiSettings.logCollapsed, // Keep log state
        };
        // Apply defaults
        uiSettings = JSON.parse(JSON.stringify(defaultUiSettings));
        applyAndSaveUISettings(); // This will apply settings and re-clamp positions
        log('รีเซ็ตการตั้งค่า UI เป็นค่าเริ่มต้น');
    });

    // Make elements draggable and resizable
    makeEditable(dpadCluster, 'dpad');
    makeEditable(skillsCluster, 'skills');
}

function applyAndSaveUISettings() {
    const dpadCluster = document.getElementById('stats-cluster');
    const skillsCluster = document.querySelector('.hud-bottomright');
    if (!dpadCluster || !skillsCluster) return;

    const applyElementSettings = (element, settings) => {
        if (!element || !settings) return;

        // Reset inline styles to allow CSS to take over for defaults
        element.style.cssText = '';

        // Apply visibility and scale
        element.style.display = settings.visible ? '' : 'none';
        element.style.transform = `scale(${settings.scale || 1})`;

        // Apply position if it's not 'auto'
        const scale = settings.scale || 1;
        const elWidth = element.offsetWidth * scale;
        const elHeight = element.offsetHeight * scale;
        const winWidth = window.innerWidth;
        const winHeight = window.innerHeight;

        // Only apply inline positioning if it has been explicitly set (i.e., not default)
        // The default values in the reset function use 'auto' for top/right/bottom, which lets CSS control them.
        if (typeof settings.left === 'number') {
            settings.left = Math.max(0, Math.min(settings.left, winWidth - elWidth));
            element.style.left = `${settings.left}px`;
            element.style.right = 'auto';
        }
        if (typeof settings.top === 'number') {
            settings.top = Math.max(0, Math.min(settings.top, winHeight - elHeight));
            element.style.top = `${settings.top}px`;
            element.style.bottom = 'auto';
        }
        if (typeof settings.right === 'number') {
            element.style.right = `${settings.right}px`;
            element.style.left = 'auto';
        }
        if (typeof settings.bottom === 'number') {
            element.style.bottom = `${settings.bottom}px`;
            element.style.top = 'auto';
        }
    };

    // Apply Log settings
    const logToggleBtn = document.getElementById('log-toggle-btn');
    if (logEl && logToggleBtn) {
        logEl.classList.toggle('log-collapsed', !!uiSettings.logCollapsed);
        logToggleBtn.style.transform = uiSettings.logCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
    }

    applyElementSettings(dpadCluster, uiSettings.dpad);
    applyElementSettings(skillsCluster, uiSettings.skills);

    saveState();
}

// start game
function startGame(){
  // If the lobby is currently active (user pressed Start from lobby), force starting town
  const lobbyEl = document.getElementById('lobby');
  if(lobbyEl && !lobbyEl.classList.contains('hidden') && lobbyEl.classList.contains('active')){
    state.mapId = 1;
  }
  document.getElementById('lobby').classList.remove('active');
  document.getElementById('game').classList.add('active');
  // Show FABs on game screen
  const fabContainer = document.getElementById('audio-fab-container');
  if (fabContainer) {
      fabContainer.style.display = 'flex';
  }
  log(`เข้าสู่เกม: ${state.name} (${CLASSES[state.selectedClass].name})`);
  initMap(); startMonsterMovement(); try{ AudioManager.playMusic(state.mapId || 1); }catch(e){} saveState();
}
// call setupGameUI after definition so it's available when starting
const _origStart = startGame;
startGame = function(){ _origStart(); setupGameUI(); setupUISettingsControls(); applyAndSaveUISettings(); };

// auto save on hide
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') saveState(); });

// Override save/load to include uiSettings
const _origSave = saveState;
saveState = function() {
    try {
        const fullState = { ...state, uiSettings };
        localStorage.setItem('ragnarok_proto', JSON.stringify(fullState));
    } catch(e) { console.error(e); }
}
const _origLoad = loadState;
loadState = function() {
    const raw = localStorage.getItem('ragnarok_proto');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            // Separate uiSettings from the main state
            const { uiSettings: loadedUiSettings, ...loadedState } = parsed;
            state = { ...state, ...loadedState };
            if (loadedUiSettings) {
                uiSettings = { ...uiSettings, ...loadedUiSettings };
            }
        } catch (e) { console.error(e); }
    }
}
loadState(); // Re-run loadState to parse the new structure

// Draggable/Resizable helper
function makeEditable(element, settingsKey) {
    let isDragging = false, isResizing = false;
    // Dragging state
    let startX, startY, startLeft, startTop;
    // Resizing state
    let centerX, centerY, startDist, startScale;
    
    // Create handles
    const moveHandle = document.createElement('div');
    moveHandle.className = 'ui-edit-handle move-handle';
    moveHandle.innerHTML = '✥';
    moveHandle.style.cursor = 'move';
    moveHandle.style.top = '-12px';
    moveHandle.style.left = '-12px';

    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'ui-edit-handle resize-handle';
    resizeHandle.innerHTML = '⤡';
    resizeHandle.style.cursor = 'se-resize';
    resizeHandle.style.top = '-12px';
    resizeHandle.style.right = '-12px';

    // Append handles when entering edit mode
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            if (mutation.attributeName === 'class' && element.classList.contains('editable-ui')) {
                element.appendChild(moveHandle);
                element.appendChild(resizeHandle);
            } else if (mutation.attributeName === 'class' && !element.classList.contains('editable-ui')) {
                if (moveHandle.parentNode) moveHandle.parentNode.removeChild(moveHandle);
                if (resizeHandle.parentNode) resizeHandle.parentNode.removeChild(resizeHandle);
            }
        });
    });
    observer.observe(element, { attributes: true });

    const onDragStart = (e) => {
        isDragging = true;
        const pos = e.touches ? e.touches[0] : e;
        startX = pos.clientX;
        startY = pos.clientY;
        startLeft = element.offsetLeft;
        startTop = element.offsetTop;
        e.preventDefault();
        e.stopPropagation();
    };

    const onResizeStart = (e) => {
        const rect = element.getBoundingClientRect();
        isResizing = true;
        const pos = e.touches ? e.touches[0] : e;
        // Calculate center and initial state for radial resizing
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        startDist = Math.hypot(pos.clientX - centerX, pos.clientY - centerY);
        startScale = uiSettings[settingsKey].scale;
        e.preventDefault();
        e.stopPropagation();
    };

    const onMove = (e) => {
        if (!isDragging && !isResizing) return;
        const pos = e.touches ? e.touches[0] : e;

        if (isDragging) {
            const dx = pos.clientX - startX;
            const dy = pos.clientY - startY;
            let newLeft = startLeft + dx;
            let newTop = startTop + dy;

            // Clamp to viewport, considering the current scale
            const scale = uiSettings[settingsKey].scale || 1;
            newLeft = Math.max(0, Math.min(window.innerWidth - (element.offsetWidth * scale), newLeft));
            newTop = Math.max(0, Math.min(window.innerHeight - (element.offsetHeight * scale), newTop));

            element.style.left = `${newLeft}px`;
            element.style.top = `${newTop}px`;
            element.style.right = 'auto';
            element.style.bottom = 'auto';

            uiSettings[settingsKey].left = newLeft;
            uiSettings[settingsKey].top = newTop;
            uiSettings[settingsKey].right = 'auto';
            uiSettings[settingsKey].bottom = 'auto';
        } else if (isResizing) {
            const currentDist = Math.hypot(pos.clientX - centerX, pos.clientY - centerY);
            const scaleRatio = (startDist > 0) ? (currentDist / startDist) : 1;
            const newScale = Math.max(0.5, Math.min(2, startScale * scaleRatio));
            element.style.transform = `scale(${newScale})`;

            // Adjust handle positions to counteract the scaling effect on their offsets
            const inverseScale = 1 / newScale;
            moveHandle.style.transform = `scale(${inverseScale})`;
            resizeHandle.style.transform = `scale(${inverseScale})`;

            uiSettings[settingsKey].scale = newScale;
        }
    };

    const onEnd = () => {
        isDragging = false;
        isResizing = false;
    };

    // Mouse events
    moveHandle.addEventListener('mousedown', onDragStart);
    resizeHandle.addEventListener('mousedown', onResizeStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);

    // Touch events
    moveHandle.addEventListener('touchstart', onDragStart, { passive: false });
    resizeHandle.addEventListener('touchstart', onResizeStart, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
}

// initial render hooks
renderHUD(); renderInventory();
document.addEventListener('DOMContentLoaded', () => {
    applyAndSaveUISettings();
    // Re-apply settings on window resize to handle responsive adjustments
    let resizeTimeout;
    window.addEventListener('resize', () => { clearTimeout(resizeTimeout); resizeTimeout = setTimeout(applyAndSaveUISettings, 200); });
});
