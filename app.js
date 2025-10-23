
// app.js v2 - updated per user requests (no auto-exp, mp bar, NPCs, map highlight, UI repositioning)
const CLASSES = {
  sword: {name:'นักดาบ',type:'melee',icon:'🗡️',base:{str:6,agi:2,vit:5,int:1,dex:2,luk:1},skills:[
    {k:'z',name:'พุ่งชน',desc:'พุ่งชนเป้าหมายเดี่ยว สร้างความเสียหาย +150% ของพลังโจมตีระยะใกล้ และมีโอกาส 50% ทำให้มึนงง 1 เทิร์น'},
    {k:'x',name:'หมุนดาบ',desc:'สร้างความเสียหาย AoE +200% ATK รอบตัว'},
    {k:'c',name:'บัพพลัง',desc:'เพิ่ม ATK ระยะใกล้ 30% และดูดเลือด 20% (5 ครั้ง)'}
  ]},
  archer: {name:'นักธนู',type:'ranged',icon:'🏹',base:{str:2,agi:4,vit:3,int:1,dex:6,luk:1},skills:[
    {k:'z',name:'ยิงแรง',desc:'สร้างความเสียหาย +150% ATK, เพิ่มคริ 20% ครั้งถัดไป'},
    {k:'x',name:'บัพว่องไว',desc:'เพิ่ม ATK 20%, หลบหลีก 30%, เบิ้ล 30%, คริแน่นอน (3 ครั้ง)'},
    {k:'c',name:'เหยี่ยวจู่โจม',desc:'สร้างความเสียหาย +280% ATK และสตั้นแน่นอน 1 เทิร์น'}
  ]},
  mage: {name:'นักเวท',type:'ranged',icon:'🔮',base:{str:1,agi:2,vit:2,int:7,dex:3,luk:1},skills:[
    {k:'z',name:'ไฟบอล',desc:'สร้างความเสียหาย +180% MATK และติดเผาไหม้ 2 ครั้ง'},
    {k:'x',name:'แช่แข็ง',desc:'สร้างความเสียหาย 120% MATK, แช่แข็ง 2 ครั้ง, ฟื้นฟู HP 20%'},
    {k:'c',name:'เมเทโอ',desc:'สร้างความเสียหาย AoE +300% MATK และติดเผาไหม้ 3 เทิร์น'}
  ]},
  assassin: {name:'นักฆ่า',type:'melee',icon:'🥷',base:{str:5,agi:6,vit:3,int:1,dex:2,luk:2},skills:[
    {k:'z',name:'มีดคู่',desc:'สร้างความเสียหาย +150% ATK, การโจมตีครั้งถัดไปติดคริแน่นอน'},
    {k:'x',name:'หายตัว',desc:'ล่องหน 3 ครั้ง, เพิ่มคริ 20%, ATK 10%, เบิ้ล 10%'},
    {k:'c',name:'ร่างแยก',desc:'สร้างร่างแยก (พลัง 70%), เพิ่มหลบหลีก, คริ, เบิ้ล 20% (3 ครั้ง)'}
  ]},
  merchant: {name:'พ่อค้า',type:'melee',icon:'💰',base:{str:4,agi:2,vit:4,int:1,dex:2,luk:3},skills:[
    {k:'z',name:'โยนขวาน',desc:'สร้างความเสียหาย +180% ATK, มีโอกาส 50% ทำให้มึนงง'},
    {k:'x',name:'ตั้งร้าน',desc:'ฟื้นฟู HP +5%/วิ, เพิ่ม ATK +15% (3 ครั้ง), บัพตีบวก'},
    {k:'c',name:'โยนเหรียญ',desc:'ใช้ 1000 Zeny สร้างความเสียหาย +350% ATK, มีโอกาสใช้ซ้ำ'}
  ]},
  priest: {name:'นักบวช',type:'ranged',icon:'✝️',base:{str:1,agi:2,vit:4,int:6,dex:3,luk:1},skills:[
    {k:'z',name:'ฟื้นฟู/โจมตี',desc:'ฟื้นฟู HP/MP 30% หรือสร้างความเสียหาย +140% MATK'},
    {k:'x',name:'แสงพิพากษา',desc:'สร้างความเสียหาย AoE รอบตัว +280% MATK'},
    {k:'c',name:'บัพศักดิ์สิทธิ์',desc:'ฟื้นฟู HP/MP เต็ม, เพิ่ม MATK 20% (3 ครั้ง), ป้องกันดาเมจ 3 ครั้ง'}
  ]},
};

let state = {
  selectedClass:'sword', name:'', level:1, exp:0, expToNext:100, statPoints:0,
  stats:{str:0,agi:0,vit:0,int:0,dex:0,luk:0},
  money:0, inventory:[], bagSize:16, skillsUnlocked:{z:true,x:false,c:false},
  mapId:1, quest:null, lastPlayedClass:'sword', equipped:{weapon:null,armor:null, gloves:null, boots:null, accessory:null, rune_stone:null},
  buffs: [],
  clones: [],
  targeting: null, // For area-of-effect skills like Meteor
  // created = true after player finishes character creation
  bossFightActive: false, // New state for map 5 boss fight
  created: false
};

let uiSettings = {
  dpad: { visible: true, x: 12, y: 'auto', bottom: 12, scale: 1, left: 12, top: 'auto', right: 'auto' },
  skills: { visible: true, x: 'auto', y: 'auto', bottom: 12, scale: 1, left: 'auto', top: 'auto', right: 12 },
  logCollapsed: false,
  skillsCollapsed: false, // New: For collapsing skill descriptions
};

// hero sprite filenames mapping (files located in assets/hero)
const HERO_FILES = {
  sword: 'swordsman-t.png',
  archer: 'archer-t.png',
  mage: 'mage-t.png',
  merchant: 'merchant-t.png',
  assassin: 'thief-t.png',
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

// --- New: Lobby Hero Images for Character Panel ---
const LOBBY_HERO_FILES = {
  sword: 'swordsman.png',
  archer: 'archer.png',
  mage: 'mage.png',
  merchant: 'merchant.png',
  assassin: 'thief.png',
  priest: 'acolyte.png'
};
const LOBBY_HERO_IMAGES = {};
Object.keys(LOBBY_HERO_FILES).forEach(k => { LOBBY_HERO_IMAGES[k] = `assets/class-hero/${LOBBY_HERO_FILES[k]}`; });

// NPC sprite filenames mapping (files located in assets/npc)
const NPC_FILES = {
  quest: 'npc-1.png',   // เควสรายวัน
  shop: 'npc-2.png',    // ขายของ
  enchant: 'npc-3.png',  // ตีบวก
  dummy: 'dumme.png' // หุ่นไม้ทดลอง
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
  5: 'mon-5.png', // แผนที่ 5
  6: 'mon-6.png', // แผนที่ 6
  7: 'mon-7.png', // แผนที่ 7
  8: 'mon-8.png', // แผนที่ 8
  9: 'mon-9.png', // แผนที่ 9
  10: 'mon-10.png', // แผนที่ 10
  11: 'mon-11.png', // แผนที่ 11
  // Note: Map 1 has no monsters, Map 12 has a special boss.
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
    bossImage.src = 'assets/monster/boss_word.png'; // Assuming this is the world boss image
    MONSTER_IMAGES['boss_map12'] = bossImage; // Changed key to boss_map12
} catch(e) { console.warn('Failed to load boss image', e); }
// Simple AudioManager: preload audio elements and provide play helpers
const AudioManager = (function(){
  const files = {
    lobby: 'assets/audio/lobby-music.mp3',
    map1: 'assets/audio/map1-music.mp3', 
    map2: 'assets/audio/map2-music.mp3', // map2_alt removed
    map3: 'assets/audio/map3-music.mp3',
    map4: 'assets/audio/map4-music.mp3',
    map5: 'assets/audio/map5-music.mp3',
    map6: 'assets/audio/map6-music.mp3',
    map7: 'assets/audio/map7-music.mp3',
    map8: 'assets/audio/map8-music.mp3',
    map9: 'assets/audio/map9-music.mp3',
    map10: 'assets/audio/map10-music.mp3',
    map11: 'assets/audio/map11-music.mp3',
    sfxAttack: 'assets/audio/sfx-attack.mp3', sfxSkill: 'assets/audio/sfx-skill.mp3', sfxMonsterDeath: 'assets.audio/sfx-monster-death.mp3', sfxPlayerDeath: 'assets/audio/sfx-player-death.mp3', sfxMonsterAttack: 'assets/audio/sfx-monster-attack.mp3', sfxLevelUp: 'assets/audio/level-up.mp3', sfxButton: 'assets/audio/sfx-button.mp3'
  };
  const audio = {};
  const audioPools = {};
  const audioPoolIndex = {};
  let musicCurrent = null; // The currently playing HTMLAudioElement

  // preload small audio elements (non-blocking)
  Object.keys(files).forEach(k=>{
    try{
      const a = new Audio(); a.preload = 'auto'; a.src = files[k];
      // All music should loop
      if(!k.startsWith('sfx')) a.loop = true;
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
  function onMusicEnded() { // This function is now redundant because of `audio.loop = true`
    // but we keep it in case we want to add cross-fading or other logic later.
    if (musicCurrent) {
      try { musicCurrent.play().catch(()=>{}); } catch(e) {}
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
      }

      // Get the single audio key for the map
      const baseKey = (typeof mapId === 'string') ? mapId : ('map' + mapId);
      const newMusic = audio[baseKey];

      if(!newMusic){ // stop if no audio found
        musicCurrent = null;
        return; }

      // Start playing the new track
      musicCurrent = newMusic; 
      musicCurrent.volume = this._musicVolume;
      // Loop is now set on creation, so this line is not strictly needed but is good for clarity
      musicCurrent.loop = true;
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
const vfxCanvas = document.getElementById('vfx-canvas'); // New VFX canvas
const vfxCtx = vfxCanvas.getContext('2d'); // New VFX context
const logEl = document.getElementById('log');
const moneyEl = document.getElementById('money');
const inventoryBtn = document.getElementById('inventory-btn');
const inventoryModal = document.getElementById('inventory');
const inventoryGrid = document.getElementById('inventory-grid');
const equipmentModal = document.getElementById('equipment-modal');
const mapModal = document.getElementById('map-modal');
const statsBtn = document.getElementById('char-panel');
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

// --- New Minimap Elements ---
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapContainer = document.getElementById('minimap-container');
const minimapCtx = minimapCanvas.getContext('2d');

// admin state
let isAdmin = false;
const ADMIN_USER = 'wave';
const ADMIN_PASS = '026';

// create admin modals dynamically and attach to document.body so we don't rely on index.html edits beyond chat
function ensureAdminModals(){
  if(document.getElementById('admin-login')) return; // already created

  // Helper to play button sound on all button clicks
  document.addEventListener('click', (e) => {
    const target = e.target;
    // ไม่ต้องเล่นเสียงปุ่มทั่วไปสำหรับปุ่มสกิลและปุ่มโจมตี เพราะมีเสียงเฉพาะอยู่แล้ว
    if (target.closest('.skill-btn')) {
      return;
    }
    if (e.target.closest('button, .class-item, .inv-item, .equipped-view-card')) {
        AudioManager.playSFX('sfxButton', 0.8);
    }
  }, true); // Use capture phase to catch clicks early

  const login = document.createElement('div'); login.id='admin-login'; login.className='modal hidden';
  login.innerHTML = `<div class="modal-inner"><h3>Admin Login</h3><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px"><input id="admin-user" type="password" placeholder="username" style="padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /><input id="admin-pass" type="password" placeholder="password" style="padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /></div><div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end"><button id="admin-cancel" class="btn">ยกเลิก</button><button id="admin-submit" class="btn">เข้าสู่ระบบ</button></div></div>`;
  document.body.appendChild(login);
  const consoleModal = document.createElement('div'); consoleModal.id='admin-console'; consoleModal.className='modal hidden';
  consoleModal.innerHTML = `<div class="modal-inner"><h3>Admin Console</h3><div id="admin-log" style="height:160px;overflow:auto;background:#04121a;padding:8px;border-radius:6px;margin-top:8px"></div><input id="admin-cmd" placeholder="พิมพ์คำสั่ง เช่น /player/leve_99 หรือ /player/get-item/potionHP_10 หรือ /player/delete-account" style="width:100%;margin-top:8px;padding:8px;border-radius:6px;border:0;background:#071826;color:var(--soft)" /><div id="admin-error" class="admin-error"></div><div style="display:flex;gap:8px;margin-top:8px;justify-content:flex-end"><button id="admin-close" class="btn">ปิด</button><button id="admin-run" class="btn">รัน</button></div></div>`;
  // --- New Admin Panel UI ---
  consoleModal.innerHTML = `
    <div class="modal-inner" style="width: 420px; max-width: 95vw;">
      <h3>แผงควบคุมแอดมิน</h3>

      <div class="admin-section" style="padding-top: 0; border-top: 0;">
        <h4>เป้าหมาย</h4>
        <div class="admin-action">
          <label for="admin-target-name">ชื่อผู้เล่น:</label>
          <input type="text" id="admin-target-name" placeholder="ชื่อผู้เล่น (หรือ 'me')">
        </div>
      </div>

      <div class="admin-section">
        <h4>จัดการผู้เล่น</h4>
        <div class="admin-action"><label for="admin-set-level">ตั้งค่าเลเวล:</label><input type="number" id="admin-set-level" placeholder="1-100" min="1" max="100"><button id="admin-btn-level" class="btn">ตั้งค่า</button></div>
        <div class="admin-action"><label for="admin-give-points">ให้พอยท์:</label><input type="number" id="admin-give-points" placeholder="จำนวนพอยท์"><button id="admin-btn-points" class="btn">ให้</button></div>
        <div class="admin-action"><label for="admin-give-money">ให้เงิน:</label><input type="number" id="admin-give-money" placeholder="จำนวนเงิน"><button id="admin-btn-money" class="btn">ให้</button></div>
      </div>

      <div class="admin-section">
        <h4>จัดการไอเทม</h4>
        <div class="admin-action"><label for="admin-give-item-select">ให้ไอเทม:</label><select id="admin-give-item-select"></select><input type="number" id="admin-give-item-qty" value="1" min="1" style="width: 60px;"><button id="admin-btn-item" class="btn">ให้</button></div>
      </div>

      <div class="admin-section">
        <h4>จัดการบัญชี</h4>
        <div class="admin-action"><label>ลบบัญชี:</label><button id="admin-btn-delete" class="btn secondary">ลบบัญชีตามชื่อที่ระบุ</button></div>
      </div>

      <div id="admin-log" style="height:80px;overflow:auto;background:#04121a;padding:8px;border-radius:6px;margin-top:12px;font-size:12px;"></div>
      <div id="admin-error" class="admin-error"></div>

      <div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end">
        <button id="admin-close" class="btn">ปิด</button>
      </div>
    </div>`;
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
        appendAdminLog('เข้าสู่ระบบแอดมินสำเร็จ');
        // Pre-fill target field with current player's name
        document.getElementById('admin-target-name').value = state.name;
        // Populate item dropdown
        const itemSelect = document.getElementById('admin-give-item-select');
        if (itemSelect) {
            itemSelect.innerHTML = '';
            SHOP_ITEMS.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                itemSelect.appendChild(option);
            });
        }
  } else { setAdminError('ข้อมูลผิดพลาด'); }
  });
  document.getElementById('admin-close').addEventListener('click', ()=>{ document.getElementById('admin-console').classList.add('hidden'); });

  // Wire new admin panel buttons
  document.getElementById('admin-btn-level').addEventListener('click', () => {
      const targetName = document.getElementById('admin-target-name').value.trim();
      const level = parseInt(document.getElementById('admin-set-level').value, 10);
      if (targetName && !isNaN(level)) handleAdminAction(targetName, 'level', level);
  });
  document.getElementById('admin-btn-points').addEventListener('click', () => {
      const targetName = document.getElementById('admin-target-name').value.trim();
      const points = parseInt(document.getElementById('admin-give-points').value, 10);
      if (targetName && !isNaN(points)) handleAdminAction(targetName, 'statpoints', points);
  });
  document.getElementById('admin-btn-money').addEventListener('click', () => {
      const targetName = document.getElementById('admin-target-name').value.trim();
      const money = parseInt(document.getElementById('admin-give-money').value, 10);
      if (targetName && !isNaN(money)) handleAdminAction(targetName, 'money', money);
  });
  document.getElementById('admin-btn-item').addEventListener('click', () => {
      const targetName = document.getElementById('admin-target-name').value.trim();
      const itemId = document.getElementById('admin-give-item-select').value;
      const qty = parseInt(document.getElementById('admin-give-item-qty').value, 10) || 1;
      if (targetName && itemId) handleAdminAction(targetName, 'get-item', `${itemId}_${qty}`);
  });
  document.getElementById('admin-btn-delete').addEventListener('click', () => {
      const nameToDelete = document.getElementById('admin-target-name').value.trim();
      if (!nameToDelete) { appendAdminLog('กรุณาใส่ชื่อผู้เล่นในช่องเป้าหมาย', 'error'); return; }
      showConfirm(`คุณแน่ใจหรือไม่ว่าจะลบบัญชี "${nameToDelete}"? ข้อมูลทั้งหมดจะหายไปและไม่สามารถกู้คืนได้`, () => {
          handleAdminAction(nameToDelete, 'delete-account', null);
      });
  });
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
  state.equipped = {weapon:null,armor:null, gloves:null, boots:null, accessory:null, rune_stone:null};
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
  appendAdminLog(`รันคำสั่ง: ${txt}`);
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
  if(action.startsWith('leve_') || action.startsWith('level_') || action === 'level'){
    const num = parseInt(arg || action.split('_')[1], 10);
  if(isNaN(num)) { setAdminError('ค่าเลเวลไม่ถูกต้อง'); return; }
  state.level = Math.min(100, Math.max(1, num)); saveState(); renderHUD(); appendAdminLog(`${state.name} ถูกตั้งเลเวลเป็น ${state.level}`); return;
  }
  if(action.startsWith('money_') || action === 'money'){
    const num = parseInt(arg || action.split('_')[1], 10);
  if(isNaN(num)) { setAdminError('จำนวนเงินไม่ถูกต้อง'); return; }
  state.money = num; saveState(); renderHUD(); appendAdminLog(`${state.name} ได้รับเงิน ${state.money}`); return;
  }
  if(action.startsWith('statpoints') || action.startsWith('points_')){
    const num = parseInt(arg || action.split('_')[1], 10);
    if(isNaN(num)) { setAdminError('จำนวนพอยท์ไม่ถูกต้อง'); return; }
    state.statPoints = (state.statPoints || 0) + num; saveState(); renderHUD(); appendAdminLog(`${state.name} ได้รับ ${num} พอยท์`); return;
  }
  if(action === 'get-item'){
    // arg: potionHP_10 or potionHP/10 depending on user's pattern; support both _ and /
    let parts = [];
    if(arg.indexOf('_')>=0) parts = arg.split('_'); else parts = arg.split('/');
    const itemKey = parts[0]; const qty = parseInt(parts[1]||'1',10) || 1;
    // find item in SHOP_ITEMS by id or name
    const byId = SHOP_ITEMS.find(s=>s.id===itemKey || s.name===itemKey || s.id===itemKey.toLowerCase());
  if(byId){ addItemToBag(byId, qty); saveState(); renderInventory(); renderHUD(); appendAdminLog(`มอบ ${byId.name} x${qty} ให้ ${state.name}`); return; }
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
  if(itemKey.toLowerCase().includes('hp')){ const it = SHOP_ITEMS.find(s=>s.id==='hp_pot'); if(it){ addItemToBag(it, qty); saveState(); renderInventory(); renderHUD(); appendAdminLog(`มอบ ${it.name} x${qty} ให้ ${state.name}`); return; } }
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
  {id:'weapon_wood',name:'อาวุธเริ่มต้น',price:1000,type:'equip',slot:'weapon',atk:3},
  {id:'armor_wood',name:'ชุดเกราะเริ่มต้น',price:800,type:'equip',slot:'armor',def:2},
  {id:'gloves_basic',name:'ถุงมือฝึกหัด',price:500,type:'equip',slot:'gloves',agi:1,dex:1},
  {id:'boots_basic',name:'รองเท้าฝึกหัด',price:500,type:'equip',slot:'boots',agi:1,vit:1},
  {id:'accessory_basic',name:'แหวนฝึกหัด',price:750,type:'equip',slot:'accessory',luk:1,int:1},
  {id:'rune_basic',name:'รูนฝึกหัด',price:750,type:'equip',slot:'rune_stone',str:1,int:1},
];

function populateShopList(){
  if(!shopList) return;
  shopList.innerHTML = '';
  SHOP_ITEMS.forEach(it=>{
    const imgSrc = getItemImageSrc(it);
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `
      <div class="shop-item-info" data-id="${it.id}" style="cursor: pointer;" title="คลิกเพื่อดูรายละเอียด">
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
  // Attach handlers for viewing item details
  shopList.querySelectorAll('.shop-item-info').forEach(infoDiv => {
    infoDiv.addEventListener('click', () => {
      showShopItemDetails(infoDiv.dataset.id);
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
  state.mapId = 1; state.quest = null; state.equipped = state.equipped || {weapon:null,armor:null, gloves:null, boots:null, accessory:null, rune_stone:null};
    state.created = true; // lock character creation
    // lock UI controls
    nameInput.disabled = true; nameInput.classList.add('disabled');
    classItems.forEach(i=>i.classList.add('disabled'));
    saveState(); startGame();
  });

  inventoryBtn.addEventListener('click', ()=>{ toggleModal(inventoryModal); renderInventory(); });
  // New equipment modal button
  const equipmentBtn = document.getElementById('equipment-btn');
  if (equipmentBtn) {
      equipmentBtn.addEventListener('click', () => { toggleModal(equipmentModal); renderEquippedView(); });
  }
  // --- New Character Details Modal Button ---
  const charDetailsBtn = document.getElementById('char-details-btn');
  if (charDetailsBtn) {
      charDetailsBtn.addEventListener('click', () => { showCharacterDetailsModal(); });
  }
  // --- Map Modal Logic ---
  const MAP_DATA = {
    1: { name: 'เมืองแห่งการเริ่มต้น', desc: 'เมืองหลวงที่คึกคัก ปลอดภัยจากมอนสเตอร์', level: 1, img: 'assets/map/map1.png', toast: 'เมืองแห่งการเริ่มต้น' },
    2: { name: 'ทุ่งหญ้าเริ่มต้น', desc: 'ทุ่งหญ้าเขียวขจีขนาดใหญ่ เหมาะสำหรับผู้เริ่มต้นฝึกฝน', level: 1, img: 'assets/map/map2.png', toast: 'ทุ่งหญ้าชานเมือง' },
    3: { name: 'ป่าเงียบสงบ', desc: 'ป่าที่มีลำธารไหลผ่าน ต้นไม้สูงใหญ่ มอนสเตอร์เริ่มมีการตอบโต้บ้าง', level: 10, img: 'assets/map/map3.png', toast: 'ถ้ำลึกอันตราย' },
    4: { name: 'ถ้ำเหมืองร้าง', desc: 'ทางเข้าถ้ำที่ไม่มั่นคง มีแร่และหินงอกหินย้อย  มอนสเตอร์เริ่มแข็งแกร่งขึ้นเล็กน้อย', level: 20, img: 'assets/map/map4.png', toast: 'ภูเขาไฟอันตราย' },
    5: { name: 'ที่ราบสูงแดดจัด', desc: 'พื้นที่โล่งกว้างบนเนินเขา มีหญ้าแห้งและโขดหิน มอนสเตอร์มีการรวมกลุ่มกันมากขึ้น', level: 30, img: 'assets/map/map5.png', toast: 'ป่าลึกลับ' }, // Changed to map6.png
    6: { name: 'ป่าต้องสาป', desc: 'ป่าที่ปกคลุมไปด้วยหมอกหนาทึบ มอนสเตอร์ที่นี่มีความสามารถพิเศษมากขึ้น', level: 40, img: 'assets/map/map6.png', toast: 'ทะเลทรายอันกว้างใหญ่' }, // Changed to map7.png
    7: { name: 'ทะเลทรายเพลิง', desc: 'ทะเลทรายร้อนระอุ มีซากปรักหักพัง มอนสเตอร์มีความต้านทานธาตุไฟ', level: 50, img: 'assets/map/map7.png', toast: 'หุบเขาแห่งความตาย' }, // Changed to map5.png
    8: { name: 'ภูเขาน้ำแข็ง', desc: 'ภูเขาสูงปกคลุมด้วยหิมะและน้ำแข็ง มอนสเตอร์มีความต้านทานธาตุน้ำ/น้ำแข็ง', level: 60, img: 'assets/map/map8.png', toast: 'ปราสาทลอยฟ้า' }, // Changed to map9.png
    9: { name: 'ปราสาทลอยฟ้า', desc: 'ซากปราสาทเก่าแก่ที่ลอยอยู่บนก้อนเมฆ มอนสเตอร์มีระดับสูงและบางตัวบินได้', level: 70, img: 'assets/map/map9.png', toast: 'ดินแดนน้ำแข็ง' }, // Changed to map8.png
    10: { name: 'เขาวงกตใต้พิภพ', desc: 'เครือข่ายถ้ำและอุโมงค์ที่ซับซ้อน ไม่มีแสงสว่างเลย มอนสเตอร์ที่นี่ดุดันและมีพลังป้องกันสูง', level: 80, img: 'assets/map/map10.png', toast: 'นรกภูมิ' },
    11: { name: 'ดินแดนบอสโลก', desc: 'ที่อยู่ของบอสโลกสุดโหด', level: 90, img: 'assets/map/map11.png', toast: 'ดินแดนบอสโลก' },
  };
  const mapCardContent = document.getElementById('map-card-content');
  const mapPrevBtn = document.getElementById('map-prev-btn');
  const mapNextBtn = document.getElementById('map-next-btn');
  const mapTravelBtn = document.getElementById('map-travel-btn');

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

  mapPrevBtn.addEventListener('click', () => {
    let prevId = mapModalState.currentViewId - 1;
    if (prevId < 1) prevId = 11; // Loop around from 1 to 11
    renderMapCard(prevId);
  });

  mapNextBtn.addEventListener('click', () => {
    let nextId = mapModalState.currentViewId + 1; 
    if (nextId > 11) nextId = 1; // Loop around from 11 to 1
    renderMapCard(nextId);
  });

  mapTravelBtn.addEventListener('click', () => {
    // --- FIX: Prevent warping while in a boss fight ---
    if (state.bossFightActive) {
      log('ไม่สามารถวาร์ปได้ในขณะที่ต่อสู้กับบอส!');
      mapModal.classList.add('hidden'); // Close the map modal
      return;
    }
    const targetId = mapModalState.currentViewId;
    if (!canEnterMap(targetId)) {
        const requiredLevel = MAP_DATA[targetId]?.level || '??';
        showToast(`ยังไม่ปลดล็อกแผนที่นี้ ต้องการเลเวล ${requiredLevel}`, 'error');
        return;
    }
    state.mapId = targetId;
    // --- New: Center player on map travel ---
    if (player) { // --- FIX: Adjust player spawn position for Map 11 ---
      if (targetId === 11) { // If traveling to map 11
          player.x = 1; // Far left
          player.y = Math.floor(MAP_H / 2) - 1; // Vertically centered
      } else {
          player.x = Math.floor(MAP_W / 2);
          player.y = Math.floor(MAP_H / 2);
      }
  }
    log('ย้ายไปแผนที่ ' + MAP_DATA[targetId].name);
    showMapTransition(MAP_DATA[targetId].toast || MAP_DATA[targetId].name);
    setupTownNPCs();
    spawnMonstersForMap();

    // --- FIX: Deactivate boss fight on any map travel to reset state ---
    state.bossFightActive = false;
    draw();
    saveState();
    try { AudioManager.playMusic(state.mapId || 1); } catch (e) {}
    mapModal.classList.add('hidden');
  });
  // --- End New Map Modal Logic ---

  statsBtn.addEventListener('click', ()=>{ toggleModal(statsModal); renderStatsModalFull(); renderCharacterPanel(); });
  document.querySelectorAll('.btn.close').forEach(b=>b.addEventListener('click', ()=>{ b.closest('.modal').classList.add('hidden'); }));
  document.querySelectorAll('.dpad').forEach(b=>b.addEventListener('click', ()=> movePlayer(b.dataset.dir)));
  const _origAttackBtn = document.getElementById('attack-btn'); if(_origAttackBtn) _origAttackBtn.addEventListener('click', ()=> playerPrimaryAction());
  skillButtons.forEach(b=>b.addEventListener('click', ()=> handleSkill(b.dataset.key)));
  window.addEventListener('keydown',(e)=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); const dir = e.key.replace('Arrow','').toLowerCase(); movePlayer(dir); }
    if(['z','x','c'].includes(e.key)){ handleSkill(e.key); }
    if(e.code==='Space'){ playerPrimaryAction(); }
    if(e.key === 'Escape') {
      // Close the top-most visible modal or popup
      const modalsToClose = [
        'confirm-modal', 'item-modal', 'shop-modal', 'quest-modal',
        'inventory', 'equipment-modal', 'stats-modal', 'map-modal',
        'admin-console', 'admin-login', 'respawn-modal', 'ui-edit-overlay'
      ];
      const popupsToClose = ['audio-popup', 'settings-popup'];

      for (const id of modalsToClose) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
          el.classList.add('hidden');
          return; // Close only one at a time
        }
      }
    }
  });

  // populate shop list (centralized) - defined elsewhere as populateShopList()
  try{ populateShopList(); }catch(e){ console.warn('populateShopList not available', e); }

  // ensure admin modals are available
  ensureAdminModals();

  // --- New: Click minimap to open map modal ---
  minimapContainer.addEventListener('click', (e) => {
    AudioManager.playSFX('sfxButton', 0.8); // Add sound effect for minimap click
    toggleModal(mapModal); renderMapCard(state.mapId);
  });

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

// --- Mobile Class Navigation ---
const classKeys = Object.keys(CLASSES);

function updateClassSelection(newClassKey) {
    if (state.created) return; // Lock class after creation
    state.selectedClass = newClassKey;
    renderClassPreview(newClassKey);
    state.bagSize = (newClassKey === 'merchant') ? 20 : 16;
    state.lastPlayedClass = newClassKey;
    saveState();

    // Update active state on the (hidden) class list for consistency
    classItems.forEach(i => {
        i.classList.toggle('active', i.dataset.class === newClassKey);
    });
}

prevClassBtn.addEventListener('click', () => {
    const currentIndex = classKeys.indexOf(state.selectedClass);
    const prevIndex = (currentIndex - 1 + classKeys.length) % classKeys.length;
    updateClassSelection(classKeys[prevIndex]);
});

nextClassBtn.addEventListener('click', () => {
    const currentIndex = classKeys.indexOf(state.selectedClass);
    const nextIndex = (currentIndex + 1) % classKeys.length;
    updateClassSelection(classKeys[nextIndex]);
});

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
  else if(key === 'assassin') candidates.push('thief');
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
  if(txt.trim() === '/admin'){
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
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.textContent = message;

  if (type === 'error') {
    toast.style.background = 'rgba(220, 53, 69, 0.9)'; // Red
    toast.style.color = '#fff';
  }

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.remove();
  }, 2500); // Must match animation duration in CSS
}

function showPurchaseNotification(itemName, quantity) {
    showToast(`ซื้อ ${itemName} x${quantity} สำเร็จ!`, 'success');
}

function showMapTransition(mapName) {
    const container = document.getElementById('vfx-container');
    if (!container) {
        // Fallback to toast if the container doesn't exist
        showToast(mapName, 'success');
        return;
    }

    // Remove any existing transition text to handle rapid changes
    const existing = document.getElementById('map-transition-text');
    if (existing) existing.remove();

    const textEl = document.createElement('div');
    textEl.id = 'map-transition-text';
    textEl.className = 'map-transition-text';
    textEl.textContent = mapName;

    container.appendChild(textEl);

    requestAnimationFrame(() => textEl.classList.add('animate'));
    setTimeout(() => { textEl.remove(); }, 3500); // Match CSS animation duration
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
  const fab = document.getElementById('settings-fab');
  const popup = document.getElementById('settings-popup');
  if(!musicToggle || !sfxToggle || !musicVol || !fab || !popup) return;
  // initialize UI states
  musicVol.value = AudioManager._musicVolume || 0.5;
  if(sfxVol){ sfxVol.value = AudioManager._sfxVolume || 1; }
  musicToggle.setAttribute('aria-pressed', AudioManager._musicMuted? 'true':'false');
  sfxToggle.setAttribute('aria-pressed', AudioManager._sfxMuted? 'true':'false');
  
  // FAB toggles popup
  fab.addEventListener('click', ()=>{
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
    musicToggle.querySelector('.icon').textContent = AudioManager._musicMuted ? '🔇' : '🎵';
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
let TILE=48; // Will be dynamically calculated
const MAP_W=40, MAP_H=30; // --- New: Increased map size for scrolling ---
// preload map background images (map1..map12)
const MAP_IMAGES = {};
const mapImagePaths = {
    1: 'map1.png', 2: 'map2.png', 3: 'map3.png', 4: 'map4.png',
    5: 'map5.png', 6: 'map6.png', 7: 'map7.png', 8: 'map8.png',
    9: 'map9.png', 10: 'map10.png', 11: 'map11.png'
};
Object.keys(mapImagePaths).forEach(mapId => {
    try { const im = new Image(); im.src = `assets/map/${mapImagePaths[mapId]}`; MAP_IMAGES[mapId] = im; } catch (e) { MAP_IMAGES[mapId] = null; }
});

let player=null, monsters=[], mobIdCounter=1, npcs=[], floatingTexts = [];
// --- New: Camera object for scrolling map ---
let camera = { x: 0, y: 0 };

function resizeCanvas() {
    const mapArea = document.getElementById('map-area');
    if (!mapArea) return;

    const containerW = mapArea.clientWidth;
    const containerH = mapArea.clientHeight;

    // --- New: Conditional zoom based on screen size ---
    let VIEWPORT_W_TILES = 20;
    let VIEWPORT_H_TILES = 15;
    let useMaxTileSize = false; // Flag to determine fill behavior

    // Check for mobile screen size (portrait)
    if (containerW < 820) {
        VIEWPORT_W_TILES = 20; // Zoom in for mobile
        VIEWPORT_H_TILES = 15;
        useMaxTileSize = true; // Fill the screen vertically on mobile
    }

    const tileW = containerW / VIEWPORT_W_TILES;
    const tileH = containerH / VIEWPORT_H_TILES;
    // Use max to fill screen (cropping sides), min to fit screen (letterboxing)
    TILE = useMaxTileSize ? Math.max(tileW, tileH) : Math.min(tileW, tileH);

    // --- FIX: Set canvas size to the container size, not the full map size ---
    canvas.width = containerW;
    canvas.height = containerH;
    vfxCanvas.width = containerW;
    vfxCanvas.height = containerH;
}
function initMap(){
  canvas.width = MAP_W*TILE; canvas.height = MAP_H*TILE;
  // player now occupies a footprint of size x size tiles (default 2x2)
  player = {x:Math.floor(MAP_W/2), y:Math.floor(MAP_H/2), size:2, hp:100 + state.stats.vit*10, mp:50 + state.stats.int*3, maxHp:100 + state.stats.vit*10, maxMp:50 + state.stats.int*3, lastMapId: 1}; // Added lastMapId
  setupTownNPCs();
  // Start HP/MP regen interval
  if (window._regenInterval) clearInterval(window._regenInterval);
  window._regenInterval = setInterval(() => {
      regeneratePlayerStats();
  }, 5000);
  spawnMonstersForMap();
  draw(); renderHUD();
  resizeCanvas(); // Resize on init
}

// --- Monster Stat Ceilings by Map ---
// This object defines the MAXIMUM difficulty for each map.
// Monsters will scale with player level UP TO this ceiling.
const MONSTER_STATS_CEILING_BY_MAP = {
    2: { regular: { hp: 80, damage: 15 }, mini: { hp: 300, damage: 30 }, boss: { hp: 1000, damage: 50 } },
    3: { regular: { hp: 400, damage: 40 }, mini: { hp: 1500, damage: 80 }, boss: { hp: 5000, damage: 120 } },
    4: { regular: { hp: 1200, damage: 70 }, mini: { hp: 5000, damage: 140 }, boss: { hp: 20000, damage: 200 } },
    5: { regular: { hp: 3000, damage: 110 }, mini: { hp: 12000, damage: 220 }, boss: { hp: 50000, damage: 300 } },
    6: { regular: { hp: 6000, damage: 160 }, mini: { hp: 25000, damage: 320 }, boss: { hp: 100000, damage: 450 } },
    7: { regular: { hp: 10000, damage: 220 }, mini: { hp: 40000, damage: 450 }, boss: { hp: 180000, damage: 600 } },
    8: { regular: { hp: 15000, damage: 300 }, mini: { hp: 60000, damage: 600 }, boss: { hp: 250000, damage: 800 } },
    9: { regular: { hp: 22000, damage: 400 }, mini: { hp: 90000, damage: 800 }, boss: { hp: 350000, damage: 1000 } },
    10: { regular: { hp: 30000, damage: 550 }, mini: { hp: 120000, damage: 1000 }, boss: { hp: 500000, damage: 1300 } },
    11: { regular: { hp: 40000, damage: 700 }, mini: { hp: 160000, damage: 1250 }, boss: { hp: 700000, damage: 1600 } },
    11: { regular: { hp: 0, damage: 0 }, mini: { hp: 0, damage: 0 }, boss: { hp: 1000000, damage: 2500 } } // World Boss only
};

const MONSTER_DEF_BY_MAP = {
    2: { regular: 0,  mini: 10, boss: 20 },
    3: { regular: 25, mini: 40, boss: 60 },
    4: { regular: 50, mini: 70, boss: 100 },
    5: { regular: 70, mini: 90, boss: 120 },
    6: { regular: 90, mini: 110, boss: 140 },
    7: { regular: 110, mini: 130, boss: 160 },
    8: { regular: 130, mini: 150, boss: 180 },
    9: { regular: 150, mini: 170, boss: 200 },
    10: { regular: 170, mini: 190, boss: 220 },
    11: { regular: 190, mini: 210, boss: 240 },
    11: { regular: 0,  mini: 0,  boss: 250 } // World Boss Defense
};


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
  if (state.mapId === 1) {
    // town - add a training dummy
    const dummyX = 4;
    const dummyY = Math.floor(MAP_H / 2) - 1;
    const dummyHp = 9999999; // Fixed high HP for testing
    monsters.push({id: 'training_dummy', x: dummyX, y: dummyY, hp: dummyHp, maxHp: dummyHp, isDummy: true, mapId: 1, size: 2, name: 'หุ่นไม้ทดลอง', img: NPC_IMAGES.dummy});
    return;
  }

  // Special handling for final map (map 5): only spawn a single boss (if not currently on boss-dead cooldown)
  if(state.mapId === 11){ // Changed from 12 to 11
    const bossDeadTime = state.bossDead && state.bossDead[11]; // Changed from 12 to 11
    if(bossDeadTime && Date.now() < bossDeadTime){
      // boss recently killed and still on cooldown -> no spawns
      return;
    }
    // final map has only one extremely strong boss that occupies 3x3 tiles
    // --- FIX: Set boss position to the far right ---
    const bossSize = 3;
    const bossX = MAP_W - bossSize - 1; // Position on the far right
    const bossY = Math.floor(MAP_H / 2) - Math.floor(bossSize / 2); // Vertically centered
    const pos = { x: bossX, y: bossY };
    const bossHp = MONSTER_STATS_CEILING_BY_MAP[11].boss.hp; // Use ceiling for world boss
    monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:bossHp,maxHp:bossHp,isBoss:true,mvp:true,deadAt:0, mapId: state.mapId, size:3, img: MONSTER_IMAGES['boss_map12'], name: 'เวิลด์บอส'}); // Use boss_map12 image for map 11 boss
    return;
  }

  // spawn up to 5 regular monsters for other maps
  const maxRegular = 5;
  // --- Use a generic monster image for maps 5-11 if specific ones aren't provided ---
  const monsterImg = MONSTER_IMAGES[state.mapId] || MONSTER_IMAGES[2]; // Fallback to map2 monster if no specific image
  const mapCeiling = MONSTER_STATS_CEILING_BY_MAP[state.mapId] || MONSTER_STATS_CEILING_BY_MAP[2];
  const mapDef = MONSTER_DEF_BY_MAP[state.mapId] || { regular: 0, mini: 0, boss: 0 };

  for(let i=0;i<maxRegular;i++){
    const pos = findFreeTile(); if(!pos) break;
    const hp = mapCeiling.regular.hp; // Fixed HP based on map ceiling
    const def = mapDef.regular;
    monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:hp, maxHp:hp, isMini:false, mapId: state.mapId, img: monsterImg, def: def});
  }
  // miniboss (walking) - one per map (not map12)
  if(state.mapId !== 11){ // Changed from 12 to 11
    const miniPos = findFreeTile(2); // Miniboss size 2x2
    if(miniPos) {
        const hp = Math.min(mapCeiling.mini.hp, 150 + state.level * 50);
        const def = mapDef.mini;
        monsters.push({id:mobIdCounter++,x:miniPos.x,y:miniPos.y,hp:hp,maxHp:hp,isMini:true,deadAt:0, mapId: state.mapId, size:2, img: monsterImg, def: def});
    }
    const bossPos = findFreeTileNear(Math.floor(MAP_W/2), 2, 2); // Map boss size 2x2
    // respect boss-dead timer for non-world-boss maps as well
    const bossDeadTime = state.bossDead && state.bossDead[state.mapId];
    if(bossPos && !(bossDeadTime && Date.now() < bossDeadTime) && !isOccupied(bossPos.x,bossPos.y)) {
        const hp = Math.min(mapCeiling.boss.hp, 600 + state.level * 180);
        const def = mapDef.boss;
        monsters.push({id:mobIdCounter++,x:bossPos.x,y:bossPos.y,hp:hp,maxHp:hp,isBoss:true,deadAt:0, mapId: state.mapId, size:2, img: monsterImg, def: def});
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

function isOccupied(x, y, ignorePlayer, ignoreEntityId = null){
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
    if (m.id === ignoreEntityId) continue;
    for(let dx=0;dx<s;dx++) for(let dy=0;dy<s;dy++){
      if(m.x + dx === x && m.y + dy === y) return true;
    }
  }
  // Check clones
  for (const c of state.clones) {
      if (c.id === ignoreEntityId) continue;
      if (x >= c.x && x < c.x + c.size && y >= c.y && y < c.y + c.size) return true;
  }
  return false;
}

function draw(){
  // --- New: Camera Update Logic ---
  if (player) {
      // Center camera on player
      camera.x = player.x * TILE - canvas.width / 2 + (player.size * TILE / 2);
      camera.y = player.y * TILE - canvas.height / 2 + (player.size * TILE / 2);

      // Clamp camera to map boundaries
      camera.x = Math.max(0, Math.min(camera.x, MAP_W * TILE - canvas.width));
      camera.y = Math.max(0, Math.min(camera.y, MAP_H * TILE - canvas.height));
  }

  // Save context and translate to camera position
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // --- New: Improved Screen Shake Effect ---
  const now = Date.now();
  if (screenShake.active && now < screenShake.until) {
    // Create a smoother, more earthquake-like shake
    const elapsed = now - screenShake.startTime;
    const progress = elapsed / (screenShake.until - screenShake.startTime);
    const damper = 1 - progress; // Shake intensity decreases over time
    const dx = Math.sin(elapsed * 0.1) * screenShake.intensity * damper; // Fast sine wave for vibration
    const dy = Math.cos(elapsed * 0.12) * screenShake.intensity * damper; // Different frequency for y-axis
    ctx.save();
    ctx.translate(dx, dy);
  }

  ctx.clearRect(0,0,canvas.width,canvas.height);
  // draw map background image if available
  const bg = MAP_IMAGES[state.mapId];
  if(bg && bg.complete && bg.naturalWidth){
    try{ ctx.drawImage(bg, 0, 0, MAP_W * TILE, MAP_H * TILE); }catch(e){ /* fallback below */ console.warn(e); }
  } else {
    // fallback tiled fill
    for(let y=0;y<MAP_H;y++){
      for(let x=0;x<MAP_W;x++){
        ctx.fillStyle = ((x+y)%2===0) ? '#15323a' : '#0f2a34'; // This will be mostly covered by bg image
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
    // --- New Monster Health Bar & Symbol Logic ---
    // Don't draw for the final world boss, as it has its own dedicated UI
    if (!(m.isBoss && m.mapId === 11)) { // Changed from 12 to 11
        const barWidth = s * TILE * 0.9;
        const barHeight = 12; // ทำให้หลอดเลือดบางลงเล็กน้อย
        const barX = m.x * TILE + (s * TILE - barWidth) / 2;
        const barY = m.y * TILE + (s * TILE) + 2; // ตำแหน่งใต้ตัวมอนสเตอร์

        let frameColor = '#4a5568'; // Default gray for regular mobs
        let symbol = null;

        if (m.isBoss && m.mapId !== 11) { // Changed from 12 to 11
            frameColor = '#6b21a8'; // Purple for Boss
            symbol = '💀';
        } else if (m.isMini) {
            frameColor = '#c2410c'; // Orange for Miniboss
            symbol = '😈';
        }

        // Draw Bar Frame
        ctx.fillStyle = 'rgba(10, 2, 15, 0.8)'; // Dark background
        ctx.fillRect(barX, barY, barWidth, barHeight);
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Draw HP Fill
        const hpPercent = Math.max(0, m.hp / m.maxHp);
        ctx.fillStyle = '#dc2626'; // Red fill
        ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * hpPercent, barHeight - 4);

        // Draw HP Text inside the bar
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 4;
        ctx.fillText(`${Math.max(0, Math.floor(m.hp))}`, barX + barWidth / 2, barY + barHeight - 2);
        ctx.shadowBlur = 0; // Reset shadow

        // Draw Symbol (if any)
        if (symbol) {
            const symbolX = barX - 12;
            const symbolY = barY + barHeight / 2;
            ctx.font = '16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(symbol, symbolX, symbolY + 6);
        }

        ctx.textAlign = 'start'; // Reset alignment
    }

  // --- FIX: Draw Boss Attack Range Indicator for Map 5 ---
  if (m.isBoss && m.mapId === 11) { // Changed from 12 to 11
      try {
          const mSize = m.size || 1;
          const centerX = (m.x + mSize / 2) * TILE;
          const centerY = (m.y + mSize / 2) * TILE;
          const range = 3; // 2.5-tile engagement and attack range
          const radius = range * TILE;

          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI, false);

          // Create a red/purple glowing gradient for the boss
          const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.8, centerX, centerY, radius);
          gradient.addColorStop(0, 'rgba(139, 92, 246, 0)');
          gradient.addColorStop(0.8, 'rgba(239, 68, 68, 0.2)');
          gradient.addColorStop(1, 'rgba(239, 68, 68, 0.4)');
          ctx.fillStyle = gradient;
          ctx.fill();
          ctx.restore();
      } catch(e) { /* ignore */ }
  }

    // --- New: Draw Monster Debuffs ---
    if (m.debuffs && m.debuffs.length > 0) {
        const debuffSize = 24;
        const debuffSpacing = 4;
        const totalWidth = m.debuffs.length * (debuffSize + debuffSpacing) - debuffSpacing;
        const startDebuffX = (m.x * TILE + (s * TILE) / 2) - (totalWidth / 2);
        const startDebuffY = m.y * TILE - debuffSize - 22; // Position above the name

        const getDebuffIcon = (id) => {
            if (id.startsWith('burn')) return '🔥';
            if (id === 'stun') return '💫';
            if (id === 'freeze') return '❄️';
            return null; // No icon for this debuff
        };

        m.debuffs.forEach((debuff, index) => {
            const icon = getDebuffIcon(debuff.id);
            if (!icon) return;

            const debuffX = startDebuffX + index * (debuffSize + debuffSpacing);
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.beginPath(); ctx.roundRect(debuffX, startDebuffY, debuffSize, debuffSize, [6]); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.stroke();
            ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(String(icon), debuffX + debuffSize / 2, startDebuffY + debuffSize / 2 + 6);
            ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#fff';
            const count = debuff.duration_type === 'attacks' ? debuff.stacks : debuff.duration;
            const displayCount = (debuff.id === 'freeze' || debuff.id === 'stun') && debuff.duration_type === 'attacks' ? Math.max(0, count - 1) : count; // Don't show count for the current attack
            if (displayCount > 0 && (debuff.id === 'stun' || debuff.id === 'freeze' || debuff.id.startsWith('burn'))) {
                ctx.fillText(String(displayCount), debuffX + debuffSize - 4, startDebuffY + debuffSize - 2);
            }
        });
        ctx.textAlign = 'start';
    }
  });
  // --- Monster Name Labels ---
  const MONSTER_BASE_NAMES = { 2: 'โพริ่งลูกเจี๊ยบ', 3: 'หมาป่าพิกซี่', 4: 'ก๊อบลินคนงาน', 5: 'มังกรน้อยวาร์ป', 6: 'วิสป์พเนจร', 7: 'มัมมี่นักรบ', 8: 'หมาป่าหิมะ', 9: 'อัศวินแห่งท้องฟ้า', 10: 'บาซิลิสก์ตาเดียว', 11: 'โฮมุนครูสกลายพันธุ์' }; // Corrected monster names
  monsters.forEach(m => {
      if (m.isDummy) return; // ไม่แสดงชื่อสำหรับหุ่นไม้
      const s = m.size || 1;
      const baseName = MONSTER_BASE_NAMES[m.mapId] || 'มอนสเตอร์';
      let monsterName = baseName;
      if (m.isBoss && m.mapId !== 5) monsterName = `Boss ${baseName}`;
      if (m.isMini) monsterName = `Mini ${baseName}`;
      if (m.name) monsterName = m.name; // ใช้ชื่อเฉพาะถ้ามี เช่น เวิลด์บอส

      try {
          ctx.font = 'bold 11px "IBM Plex Sans Thai", sans-serif';
          const nameWidth = ctx.measureText(monsterName).width;
          const boxW = nameWidth + 10;
          const boxH = 18;
          const centerX = m.x * TILE + (s * TILE) / 2;
          const boxX = centerX - boxW / 2;
          const boxY = m.y * TILE - boxH - 2; // ตำแหน่งเหนือตัวมอนสเตอร์
          ctx.fillStyle = 'rgba(4, 10, 18, 0.75)'; ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, boxH, [5]); ctx.fill();
          ctx.fillStyle = '#dfe6e9'; ctx.textAlign = 'center'; ctx.fillText(monsterName, centerX, boxY + boxH / 2 + 3); ctx.textAlign = 'start';
      } catch(e) { /* ignore render errors */ }
  });
  // player - draw sprite for selected class when available, otherwise fallback rect
  const heroImg = HERO_IMAGES[state.selectedClass];
  const pad = 6;
  // Apply invisibility effect
  const isInvisible = state.buffs.some(b => b.id === 'invisibility');
  if (isInvisible) ctx.globalAlpha = 0.4;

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
  // Reset alpha after drawing player
  ctx.globalAlpha = 1.0;

  // Draw clones
  state.clones.forEach(c => {
    ctx.globalAlpha = 0.6; // Make clones semi-transparent
    const cloneSize = c.size || 1;
    const cloneDrawW = cloneSize * TILE - pad*2 + (cloneSize>1? (cloneSize-1)*2 : 0);
    const cloneDrawH = cloneSize * TILE - pad*2 + (cloneSize>1? (cloneSize-1)*2 : 0);
    if (heroImg && heroImg.complete && heroImg.naturalWidth) {
        ctx.drawImage(heroImg, c.x*TILE+pad, c.y*TILE+pad, cloneDrawW, cloneDrawH);
    } else {
        ctx.fillStyle = '#4aa96c';
        ctx.fillRect(c.x*TILE+pad, c.y*TILE+pad, cloneDrawW, cloneDrawH);
    }

    // --- New: Draw Clone Name, Level, and HP Bar (similar to player) ---
    try {
        const boxW = cloneSize * TILE;
        const centerX = c.x * TILE + (cloneSize * TILE) / 2;
        const topY = c.y * TILE;

        // Name + Level Bar
        ctx.font = 'bold 12px "IBM Plex Sans Thai", sans-serif';
        const nameText = c.name || 'ร่างแยก';
        const nameWidth = ctx.measureText(nameText).width;
        const levelText = String(c.level || 1);
        const levelCircleR = 14;
        const namePadding = 24;
        const totalWidth = levelCircleR * 2 + nameWidth + namePadding;
        const boxH = 28;
        const boxX = centerX - totalWidth / 2;
        const boxY = topY - boxH - 4;

        ctx.fillStyle = 'rgba(4, 18, 26, 0.8)';
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, totalWidth, boxH, [8]);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(nameText, centerX, boxY + boxH / 2 + 4);

        // HP Bar under clone
        const barWidth = cloneSize * TILE - 8;
        const barHeight = 10;
        const startX = c.x * TILE + 4;
        const startY_hp = c.y * TILE + cloneSize * TILE + 4;

        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(startX, startY_hp, barWidth, barHeight);
        ctx.fillStyle = '#e33'; ctx.fillRect(startX, startY_hp, Math.max(0, (c.hp / c.maxHp) * barWidth), barHeight);
        ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 1; ctx.strokeRect(startX, startY_hp, barWidth, barHeight);
        ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif';
        ctx.fillText(`${Math.max(0, Math.floor(c.hp))}/${Math.floor(c.maxHp)}`, startX + barWidth / 2, startY_hp + barHeight - 1);

        ctx.textAlign = 'start';
    } catch(e) {}

    ctx.globalAlpha = 1.0;
  });

  // Attack range indicator
  try {
    const pSize = player.size || 1;
    const centerX = (player.x + pSize / 2) * TILE;
    const centerY = (player.y + pSize / 2) * TILE;
    const classInfo = CLASSES[state.selectedClass];
    const isRanged = classInfo && classInfo.type === 'ranged';
    // --- Archer Passive: Increased range ---
    let range = isRanged ? 2.5 : 1.5; // Manhattan distance to radius approximation
    if (isRanged && state.selectedClass === 'archer') {
        range = 3.5;
    }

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

  // --- Level Up VFX ---
  if (player.levelUpVFX && player.levelUpVFX.startTime) {
    const now = Date.now();
    const elapsed = now - player.levelUpVFX.startTime;
    const duration = player.levelUpVFX.duration;

    if (elapsed < duration) {
        const progress = elapsed / duration;
        const pSize = player.size || 1;
        const centerX = (player.x + pSize / 2) * TILE;
        const startY = (player.y + pSize) * TILE; // Bottom of the player
        const endY = player.y * TILE; // Top of the player

        const currentY = startY - (startY - endY) * progress;
        const alpha = 1 - progress;
        const radius = 10 + 40 * progress;

        ctx.beginPath();
        ctx.arc(centerX, currentY, radius, 0, 2 * Math.PI, false);
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha * 0.5})`; // Yellow glow
        ctx.fill();
    } else { player.levelUpVFX = null; }
  }
  // --- Floating Combat Text ---
  // HP and MP boxes under the player's footprint
  try{
    const barWidth = pSize * TILE - 8;
    const barHeight = 10; // ลดความสูงของหลอดให้เล็กลง
    const startX = player.x * TILE + 4;
    const startY = player.y * TILE + pSize * TILE + 4; // ขยับเข้าใกล้ตัวละครมากขึ้น

    // --- New: Stroke for text readability ---
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineJoin = 'round';

    // --- HP Bar (Line 1) ---
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(startX, startY, barWidth, barHeight); // พื้นหลังโปร่งแสง
    ctx.fillStyle = '#e33'; ctx.fillRect(startX, startY, Math.max(0, (player.hp/player.maxHp) * barWidth), barHeight);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth=1; ctx.strokeRect(startX, startY, barWidth, barHeight); // เพิ่มเส้นขอบ
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    const hpText = `${Math.max(0,Math.floor(player.hp))}/${Math.floor(player.maxHp)}`;
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText(hpText, startX + barWidth / 2, startY + barHeight - 1);
    ctx.fillText(`${Math.max(0,Math.floor(player.hp))}/${Math.floor(player.maxHp)}`, startX + barWidth / 2, startY + barHeight - 1);

    // --- MP Bar (Line 2) ---
    const mpY = startY + barHeight + 2; // ลดช่องว่างระหว่างหลอด
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(startX, mpY, barWidth, barHeight); // พื้นหลังโปร่งแสง
    ctx.fillStyle = '#2e9de5'; ctx.fillRect(startX, mpY, Math.max(0, (player.mp/player.maxMp) * barWidth), barHeight);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth=1; ctx.strokeRect(startX, mpY, barWidth, barHeight); // เพิ่มเส้นขอบ
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    const mpText = `${Math.max(0,Math.floor(player.mp))}/${Math.floor(player.maxMp)}`;
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText(mpText, startX + barWidth / 2, mpY + barHeight - 1);
    ctx.fillText(`${Math.max(0,Math.floor(player.mp))}/${Math.floor(player.maxMp)}`, startX + barWidth / 2, mpY + barHeight - 1);

    // Reset stroke style
    ctx.lineWidth = 1;
    ctx.textAlign = 'start';
  }catch(e){ /* ignore render errs */ }

  // Draw player buffs
  try {
      const buffSize = 24;
      const buffSpacing = 4;
      const startBuffX = player.x * TILE;
      const startBuffY = player.y * TILE - buffSize - 30;

      state.buffs.forEach((buff, index) => {
          const buffX = startBuffX + index * (buffSize + buffSpacing);
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.fillRect(buffX, startBuffY, buffSize, buffSize);
          ctx.strokeStyle = '#fff';
          ctx.strokeRect(buffX, startBuffY, buffSize, buffSize);
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(buff.icon, buffX + buffSize / 2, startBuffY + buffSize / 2 + 6);
          ctx.font = 'bold 10px sans-serif';
          ctx.fillStyle = '#fff';
          ctx.fillText(buff.stacks, buffX + buffSize - 4, startBuffY + buffSize - 2);
      });
      ctx.textAlign = 'start';
  } catch(e) {}
  renderBossUI();

  // --- Targeting Reticle (e.g., for Meteor) ---
  if (state.targeting) {
    const { x, y, radius } = state.targeting;
    const drawX = x * TILE;
    const drawY = y * TILE;
    const drawRadius = radius * TILE;

    ctx.save();
    ctx.beginPath();
    ctx.arc(drawX, drawY, drawRadius, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255, 0, 0, 0.3)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('คลิกเพื่อปล่อยสกิล', drawX, drawY + 5);
    ctx.restore();
  }

  // --- New: Improved Screen Shake Effect (Restore) ---
  if (screenShake.active && now < screenShake.until) {
    ctx.restore();
  }
  if (screenShake.active && now >= screenShake.until) screenShake.active = false;

  // --- New: Restore camera translation ---
  ctx.restore();
}

// --- New: Minimap Rendering ---
function movePlayer(dir){
  // --- FIX: Block movement if already in a boss fight ---
  if (state.bossFightActive && state.mapId === 11) {
    log('ไม่สามารถหนีจากการต่อสู้กับบอสได้!');
    draw(); // Redraw to ensure any UI updates are shown
    return; // Block all movement
  }

  const deltas = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}; const d=deltas[dir]; if(!d) return;
  const nx = player.x + d[0], ny = player.y + d[1];
  const pSize = player.size || 1;

  // --- New: Instant Boss Engagement Check ---
  // Check if the *next* move would enter the boss's range.
  if (state.mapId === 11 && !state.bossFightActive) {
    const boss = monsters.find(m => m.isBoss && m.mapId === 11); // Changed from 12 to 11
    if (boss) {
      const nextPlayerCenterX = nx + pSize / 2;
      const nextPlayerCenterY = ny + pSize / 2;
      const mCenterX = boss.x + (boss.size || 1) / 2;
      const mCenterY = boss.y + (boss.size || 1) / 2;
      const dist = Math.hypot(nextPlayerCenterX - mCenterX, nextPlayerCenterY - mCenterY);
      const bossAttackRange = 3;

      // If the next move enters the range, lock the player and block the move.
      if (dist <= bossAttackRange) {
        state.bossFightActive = true;
        log('คุณถูกล็อกแล้ว! ไม่สามารถหนีจากการต่อสู้กับบอสได้');
        draw(); // Redraw to show the player hasn't moved
        return; // Block the movement entirely
      }
    }
  }

  // ensure new footprint is within bounds
  if(nx < 0 || ny < 0 || (nx + pSize) > MAP_W || (ny + pSize) > MAP_H) return;
  // prevent moving into occupied tiles for any tile in the footprint
  let blocked = false;
  for(let dx=0; dx<pSize && !blocked; dx++) for(let dy=0; dy<pSize; dy++) if(isOccupied(nx+dx, ny+dy, true)) { blocked = true; break; }
  if(blocked) {
    if (state.targeting) {
        state.targeting = null; log('ยกเลิกการใช้สกิล'); draw();
    }
    return; }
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
    const nSize = n.size || 1;
    // Check for adjacency between player and NPC bounding boxes
    const playerBox = { x1: player.x, y1: player.y, x2: player.x + pSize - 1, y2: player.y + pSize - 1 };
    const npcBox = { x1: n.x, y1: n.y, x2: n.x + nSize - 1, y2: n.y + nSize - 1 };

    // Check if boxes are touching (but not overlapping)
    const touchingX = (playerBox.x2 + 1 === npcBox.x1 || npcBox.x2 + 1 === playerBox.x1) && playerBox.y1 <= npcBox.y2 && playerBox.y2 >= npcBox.y1;
    const touchingY = (playerBox.y2 + 1 === npcBox.y1 || npcBox.y2 + 1 === playerBox.y1) && playerBox.x1 <= npcBox.x2 && playerBox.x2 >= npcBox.x1;

    if (touchingX || touchingY) {
        return true;
    }

    // Original check for simple cases
    for(let px=0; px<pSize; px++) {
        for(let py=0; py<pSize; py++) {
            for(let nx=0; nx<nSize; nx++) {
                for(let ny=0; ny<nSize; ny++) {
                    const dist = Math.abs((n.x + nx) - (player.x + px)) + Math.abs((n.y + ny) - (player.y + py));
                    if(dist === 1) return true;
                }
            }
        }
    }
    return false;
  });

  if(npc){ interactWithNPC(npc); return; }
  playerAttack();
}

function interactWithNPC(n){
  if(n.type==='shop'){
    // --- New Shop with Buy/Sell Modes ---
    const shopTitle = document.getElementById('shop-title');
    const shopListEl = document.getElementById('shop-list');
    shopTitle.textContent = 'ร้านค้า';

    // Create mode toggle buttons if they don't exist
    let modeContainer = document.getElementById('shop-mode-toggle');
    if (!modeContainer) {
        modeContainer = document.createElement('div');
        modeContainer.id = 'shop-mode-toggle';
        modeContainer.className = 'shop-mode-toggle';
        modeContainer.innerHTML = `
            <button id="shop-mode-buy" class="btn active">ซื้อของ</button>
            <button id="shop-mode-sell" class="btn">ขายของ</button>
        `;
        // Insert before the shop list
        shopListEl.parentNode.insertBefore(modeContainer, shopListEl);

        // Wire up the buttons
        document.getElementById('shop-mode-buy').addEventListener('click', (e) => {
            e.target.classList.add('active');
            document.getElementById('shop-mode-sell').classList.remove('active');
            populateShopList();
        });
        document.getElementById('shop-mode-sell').addEventListener('click', (e) => {
            e.target.classList.add('active');
            document.getElementById('shop-mode-buy').classList.remove('active');
            populatePlayerSellList();
        });
    }

    // Show enchant UI on the enchant NPC, hide mode toggle
    modeContainer.style.display = 'flex';

    // Default to "buy" mode
    document.getElementById('shop-mode-buy').classList.add('active');
    document.getElementById('shop-mode-sell').classList.remove('active');
    populateShopList();
    shopModal.classList.remove('hidden');

  } else if(n.type==='quest'){
    // Quest NPC: accept or turn-in daily quest
    questTitle.textContent = 'ภารกิจรายวัน';
    const acceptBtn = questModal.querySelector('.accept-quest');
    let turnBtn = document.getElementById('turnin-quest-btn'); if(turnBtn) turnBtn.remove();

    if(!state.quest){
      // --- New UI for accepting quest ---
      questBody.innerHTML = `
        <div class="quest-card">
          <div class="quest-card-icon">🎯</div>
          <div class="quest-card-title">ล่ามอนสเตอร์</div>
          <div class="quest-card-desc">จัดการมอนสเตอร์ชนิดใดก็ได้ 10 ตัว</div>
          <div class="quest-rewards">
            <div class="quest-reward-item">
              <span class="reward-icon">⭐</span>
              <span>+1 เลเวล</span>
            </div>
            <div class="quest-reward-item">
              <span class="reward-icon">💰</span>
              <span>+10,000 ฿</span>
            </div>
          </div>
        </div>
      `;
      acceptBtn.style.display = 'block';
    } else {
      // --- New UI for showing progress ---
      acceptBtn.style.display = 'none';
      const progress = state.quest.progress || 0;
      const target = state.quest.target;
      const isComplete = progress >= target;
      const progressPercent = Math.min(100, (progress / target) * 100);

      questBody.innerHTML = `
        <div class="quest-card">
          <div class="quest-card-icon">${isComplete ? '✅' : '⏳'}</div>
          <div class="quest-card-title">ความคืบหน้า</div>
          <div class="quest-progress-bar">
            <div class="quest-progress-fill" style="width: ${progressPercent}%;"></div>
          </div>
          <div class="quest-progress-text">${progress} / ${target}</div>
          <div class="quest-status-text ${isComplete ? 'complete' : ''}">
            ${isComplete ? 'สำเร็จแล้ว! กดส่งเควสเพื่อรับรางวัล' : 'ทำภารกิจให้สำเร็จ...'}
          </div>
        </div>
      `;

      if(isComplete){
        turnBtn = document.createElement('button'); turnBtn.id='turnin-quest-btn'; turnBtn.className='btn'; turnBtn.textContent='ส่งเควส';
        turnBtn.addEventListener('click', ()=>{
          // reward: level up (rewardLevel) and money - Cap at level 100
          const rewardLevel = state.quest.rewardLevel || 0;
          const rewardMoney = state.quest.rewardMoney || 0;
          const prevLevel = state.level;
          state.level = Math.min(99, state.level + rewardLevel); // Cap at level 99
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
    questModal.classList.remove('hidden');
  } else if(n.type==='enchant'){
    // Enchant NPC: show UI to enchant equipped weapon/armor
    document.getElementById('shop-title').textContent = 'ตีบวก (ใช้ 10000 เหรียญ)';
    // build enchant UI inside shop-list
    const modeContainer = document.getElementById('shop-mode-toggle');
    if (modeContainer) {
        modeContainer.style.display = 'none'; // Hide buy/sell toggle for enchant
    }
    shopList.innerHTML = '';

    // Add enchantment rates information
    const ratesInfo = document.createElement('div');
    ratesInfo.style.cssText = 'font-size: 13px; color: var(--muted); background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px; margin-bottom: 12px;';
    ratesInfo.innerHTML = `
        <h4 style="margin: 0 0 8px 0; color: var(--soft);">อัตราความสำเร็จ</h4>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
            <div><span style="color: #f59e0b; font-weight: bold;">Legendary:</span> 1%</div><div>(+15 ถึง +30)</div>
            <div><span style="color: #a78bfa; font-weight: bold;">Epic:</span> 10%</div><div>(+8 ถึง +14)</div>
            <div><span style="color: #60a5fa; font-weight: bold;">Rare:</span> 30%</div><div>(+4 ถึง +7)</div>
            <div><span style="color: #9aa4b2;">Common:</span> 59%</div><div>(+1 ถึง +3)</div>
        </div>
    `;
    shopList.appendChild(ratesInfo);

    const makeRow = (label, item, slot)=>{
      const row = document.createElement('div'); row.className='shop-row';
      row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center';
      const left = document.createElement('div'); left.innerHTML = `${label}: ${item? (item.name + (item.rarity? (' ['+item.rarity+']') : '')) : 'ไม่มี'}`;
      const right = document.createElement('div');
      const btn = document.createElement('button'); btn.className='btn'; btn.textContent = 'ตีบวก';
      if (item) {
        btn.addEventListener('click', ()=> doEnchant(slot));
      } else {
        btn.disabled = true;
        btn.classList.add('disabled');
      }
      right.appendChild(btn);
      row.appendChild(left); row.appendChild(right);
      return row;
    };
    // --- New: Iterate over all 6 equipment slots ---
    const slotNames = { weapon: 'อาวุธ', armor: 'ชุดเกราะ', gloves: 'ถุงมือ', boots: 'รองเท้า', accessory: 'ประดับ', rune_stone: 'หินรูน' };
    Object.keys(slotNames).forEach(slotKey => {
        const item = state.equipped[slotKey];
        const label = slotNames[slotKey];
        shopList.appendChild(makeRow(label, item, slotKey));
    });

    shopModal.classList.remove('hidden');
  } else {
    log('คุยกับ NPC: '+(n.label||n.id));
  }
}

function playerAttack(){
  const now = Date.now();
  if ((skillCooldowns.atk || 0) > now) { log('ปุ่มโจมตีกำลังคูลดาวน์'); return; }

  // Play SFX and set cooldown immediately, regardless of target.
  try { AudioManager.playSFX('sfxAttack', 0.9); } catch(e) {}
  skillCooldowns.atk = now + (SKILL_DEFS.atk.cool || 1000);

  // Find monster in range
  const inRange = monsters.find(m => {
    const mSize = m.size || 1;
    // compute minimum Manhattan distance between any player tile and any monster tile
    let minDist = Infinity;
    const pSize = player.size || 1;
    for (let px=0; px<pSize; px++) for (let py=0; py<pSize; py++) {
      const pxPos = player.x + px, pyPos = player.y + py;
      for (let dx=0; dx<mSize; dx++) for (let dy=0; dy<mSize; dy++) {
        const mx = m.x + dx, my = m.y + dy;
        const dist = Math.abs(mx - pxPos) + Math.abs(my - pyPos);
        if(dist < minDist) minDist = dist;
      }
    }
    const classInfo = CLASSES[state.selectedClass];
    // --- Archer Passive: Increased range ---
    let attackRange = (classInfo && classInfo.type === 'ranged') ? 2 : 1;
    if (classInfo && classInfo.type === 'ranged' && state.selectedClass === 'archer') {
        attackRange = 3;
    }

    return minDist <= attackRange;
  });

  // --- FIX: Activate boss fight lock when player attacks the boss ---
  if (inRange && inRange.isBoss && inRange.mapId === 11 && !state.bossFightActive) {
    state.bossFightActive = true;
    log('การต่อสู้กับบอสได้เริ่มขึ้นแล้ว ไม่สามารถหนีได้!'); // This log is a bit redundant if movePlayer already logged it, but it's a good failsafe.
  }

  // --- New: Make monster stop moving when attacked ---
  // Set a timestamp to keep it engaged for a few seconds
  if (inRange) inRange.engagedUntil = now + 5000; // Stop for 5 seconds

  if (!inRange) { log('ไม่มีเป้าหมายใกล้เคียง'); draw(); saveState(); return; }

  // --- New: Handle attack-based debuffs on monster ---
  // Check if monster is stunned/frozen BEFORE this attack. This will determine if it can attack back.
  const isStunnedOrFrozen = inRange.debuffs && inRange.debuffs.some(d => d.id === 'freeze' || d.id === 'stun');
  if (isStunnedOrFrozen) {
      const debuffName = inRange.debuffs.some(d => d.id === 'freeze') ? 'แช่แข็ง' : 'มึนงง';
      log(`มอนสเตอร์ติดสถานะ${debuffName} ไม่สามารถโจมตีกลับได้!`);
  }

  // --- New: Handle Debuffs on Monster BEFORE player attacks ---
  // This logic is now specifically for on-attack effects like Burn.
  if (inRange.debuffs && inRange.debuffs.length > 0) {
      // Find ALL burn debuffs to process them.
      const burnDebuffs = inRange.debuffs.filter(d => d.id.startsWith('burn'));
      
      for (const burnDebuff of burnDebuffs) {
          const burnDmg = Math.floor(burnDebuff.value);
          inRange.hp -= burnDmg;
          log(`มอนสเตอร์โดนเผา -${burnDmg}`);
          
          // Check if monster dies from this burn tick
          if (inRange.hp <= 0) {
              // Clean up all debuffs before death to prevent re-processing
              inRange.debuffs = []; 
              onMonsterDeath(inRange);
              return; // Stop the entire attack function
          }

          setTimeout(() => {
            addFloatingText(String(burnDmg), (inRange.x + (inRange.size || 1) / 2) * TILE, inRange.y * TILE, 'skill_damage');
          }, 200); // 200ms delay
          burnDebuff.duration--; // Decrement the duration
          if (burnDebuff.duration <= 0) {
              log(`สถานะเผาไหม้ (${burnDebuff.id}) หายไปแล้ว`);
          }
      }
      
      // Filter out all expired debuffs after processing
      inRange.debuffs = inRange.debuffs.filter(d => d.duration > 0);
  }

  // --- New Damage Calculation ---
  const derivedStats = calculateDerivedStats();
  let dmg = derivedStats.atk;
  let isCrit = state.buffs.some(b => b.id === 'guaranteed_crit');
  let isDouble = false;

  // Check for Double Attack
  if (Math.random() * 100 < derivedStats.doubleAttackChance) {
      isDouble = true;
      dmg *= 2;
  }

  // Check for Critical Hit
  if (!isCrit && Math.random() * 100 < derivedStats.critChance) {
      isCrit = true;
  }

  if (isCrit) {
    dmg *= 2; // Critical hits deal double damage
  }

  // Apply buffs
  const atkBuff = state.buffs.find(b => b.id === 'atk_boost');
  if (atkBuff) dmg *= (1 + atkBuff.value);

  // --- New: Apply monster defense ---
  // If monster is stunned, it takes more damage
  const isStunned = inRange.debuffs && inRange.debuffs.some(d => d.id === 'stun');
  if (isStunned) dmg *= 1.2; // Take 20% more damage when stunned
  const finalDmg = Math.max(1, Math.floor(dmg - (inRange.def || 0)));
    
    // --- Priest Passive: 10% chance to block damage ---
    if (state.selectedClass === 'priest' && Math.random() < 0.1) {
        log(`(สกิลติดตัว) ป้องกันความเสียหายทั้งหมด!`);
        return; // No damage taken
    }

  // Lifesteal
  const lifestealBuff = state.buffs.find(b => b.id === 'lifesteal');
  if (lifestealBuff) {
      const healed = Math.floor(finalDmg * lifestealBuff.value);
      player.hp = Math.min(player.maxHp, player.hp + healed);
      addFloatingText(`+${healed}`, (player.x + player.size / 2) * TILE, player.y * TILE, 'heal');
  }

  // Decrement attack-based buffs
  state.buffs.forEach(b => { if (b.duration_type === 'attacks') b.stacks--; });
  state.buffs = state.buffs.filter(b => b.stacks > 0);

  let logMessage = `${state.name}: โจมตี -${finalDmg}`;
  if (isCrit) logMessage += " (คริติคอล!)";
  if (isDouble) logMessage += " (เบิ้ล!)";
  log(logMessage);

  // --- Add Floating Text ---
  const targetCenterX = (inRange.x + (inRange.size || 1) / 2) * TILE;
  const targetTopY = inRange.y * TILE;
  let textType = 'player_damage';
  if (isCrit) textType = 'player_crit';
  else if (isDouble) textType = 'player_double';
  addFloatingText(
      String(finalDmg),
      targetCenterX,
      targetTopY,
      textType
  );
  inRange.hp -= finalDmg;
  if(inRange.hp<=0){ onMonsterDeath(inRange); } else { monsterAttack(inRange, isStunnedOrFrozen); renderBossUI(); }

  draw(); saveState();
}

function monsterAttack(m, isFrozenBeforeAttack = false){
  // Training dummy does not attack
  if (m.isDummy) {
    // Per user request: Dummy attacks back with 0 damage.
    log('หุ่นไม้ทดลอง: โจมตี -0');
    try{ AudioManager.playSFX('sfxMonsterAttack', 0.9); }catch(e){}
    const playerCenterX = (player.x + player.size / 2) * TILE;
    const playerTopY = player.y * TILE;
    addFloatingText('0', playerCenterX, playerTopY, 'monster_damage');
    draw(); // Redraw to show floating text
    return;
  }

  // --- Stun/Freeze Check ---
  // Use the pre-calculated flag to decide if the monster can attack.
  // This ensures the monster is frozen/stunned for the correct number of player attacks.
  if (isFrozenBeforeAttack) {
      // The "frozen" message is now logged in playerAttack
      draw(); saveState(); return;
  }

  // scale damage: bosses hit very hard, minibosses hit hard, regular mobs do light damage
  const mapCeiling = MONSTER_STATS_CEILING_BY_MAP[m.mapId] || MONSTER_STATS_CEILING_BY_MAP[2];
  let baseDmg = 0;
  if (m.isBoss && m.mapId === 11) {
    // This condition is for the old Map 5 boss. The new world boss is Map 12.
    baseDmg = MONSTER_STATS_CEILING_BY_MAP[11].boss.damage; // Use Map 11 boss damage for world boss
  } else if(m.isBoss){
    baseDmg = mapCeiling.boss.damage; // Fixed damage based on map ceiling
  } else if(m.isMini){
    baseDmg = mapCeiling.mini.damage; // Fixed damage based on map ceiling
  } else {
    baseDmg = mapCeiling.regular.damage; // Fixed damage based on map ceiling
  }

  const derivedStats = calculateDerivedStats();
  // Reduce damage by player's defense. Ensure damage is at least 1.
  const finalDmg = Math.max(1, Math.floor(baseDmg - derivedStats.def));

  // --- Swordsman Passive: Damage reduction at low HP ---
    // --- Thief Invisibility: Monsters don't retaliate ---
    const isInvisible = state.buffs.some(b => b.id === 'invisibility');
    if (isInvisible) {
        log('มอนสเตอร์มองไม่เห็นคุณและไม่โจมตีกลับ!');
        return; // Monster does not attack back
    }
    if (state.selectedClass === 'sword' && (player.hp / player.maxHp) < 0.3) {
      finalDmg = Math.floor(finalDmg * 0.7); // Reduce damage by 30%
      log(`(สกิลติดตัว) ได้รับความเสียหายลดลง!`);
  }

  // Evasion Check
  const evasionBuff = state.buffs.find(b => b.id === 'evasion_boost');
  const totalEvasion = derivedStats.evasion + (evasionBuff ? evasionBuff.value : 0);
  if (Math.random() * 100 < totalEvasion) {
      log(`หลบการโจมตีของมอนสเตอร์ได้!`);
      // Optionally play a dodge sound effect
      return; // No damage taken
  }

  // Invincibility Check
  const invincibilityBuff = state.buffs.find(b => b.id === 'invincibility');
  if (invincibilityBuff) {
      log('ไม่ได้รับความเสียหายจากการโจมตี!');
      invincibilityBuff.stacks--;
      state.buffs = state.buffs.filter(b => b.stacks > 0);
      return;
  }
    // --- Clone takes damage instead of player ---
    const clone = state.clones[0];
    if (clone && clone.hitsTaken < 4) {
        log('ร่างแยกรับความเสียหายแทน!');
        clone.hitsTaken = (clone.hitsTaken || 0) + 1;
        clone.hp -= finalDmg; // Clone now takes damage
        addFloatingText(String(finalDmg), (clone.x + clone.size / 2) * TILE, clone.y * TILE, 'monster_damage');
        if (clone.hitsTaken >= 4 || clone.hp <= 0) { state.clones = []; log('ร่างแยกหายไปแล้ว'); }
        return; // Clone takes the hit, player is safe for this attack
    }
  player.hp -= finalDmg;  
  log(`มอนเตอร์: โจมตี -${finalDmg}`);
  // เพิ่มการหน่วงเวลา 300ms ก่อนเล่นเสียงโจมตีของมอนสเตอร์
  setTimeout(() => {
    try{ AudioManager.playSFX('sfxMonsterAttack', 0.9); }catch(e){}
  }, 750);

  // --- Add Floating Text for monster damage ---
  const playerCenterX = (player.x + player.size / 2) * TILE;
  const playerTopY = player.y * TILE;
  addFloatingText(String(finalDmg), playerCenterX, playerTopY, 'monster_damage');

  if(player.hp<=0){ handlePlayerDeath(); }
}

function handlePlayerDeath(){
  // on death: show respawn modal with 10s countdown; allow immediate respawn button
  player.hp = 0;
  saveState();
  showRespawnModal();
  try{ AudioManager.playSFX('sfxPlayerDeath', 1); }catch(e){}
}

function playerAttack_OLD(){
  const now = Date.now();
  if ((skillCooldowns.atk || 0) > now) { log('ปุ่มโจมตีกำลังคูลดาวน์'); return; }

  // Play SFX and set cooldown immediately
  try { AudioManager.playSFX('sfxAttack', 0.9); } catch(e) {}
  skillCooldowns.atk = now + (SKILL_DEFS.atk.cool || 1000);

  // Find monster in range
  const inRange = monsters.find(m => {
    const s = m.size || 1;
    let minDist = Infinity;
    const pSize = player.size || 1;
    for (let px=0; px<pSize; px++) for (let py=0; py<pSize; py++) {
      const pxPos = player.x + px, pyPos = player.y + py;
      for (let dx=0; dx<s; dx++) for (let dy=0; dy<s; dy++) {
        const mx = m.x + dx, my = m.y + dy;
        const dist = Math.abs(mx - pxPos) + Math.abs(my - pyPos);
        if(dist < minDist) minDist = dist;
      }
    }
    const attackRange = (CLASSES[state.selectedClass].type === 'ranged') ? 2 : 1;
    return minDist <= attackRange;
  });

  if(!inRange){ log('ไม่มีเป้าหมายใกล้เคียง'); draw(); saveState(); return; }
  const dmg = Math.max(1, state.stats.str + rand(0,3)); inRange.hp -= dmg; log(`${state.name}: โจมตี -${dmg}`);
  if(inRange.hp<=0){ onMonsterDeath(inRange); } else { monsterAttack(inRange); renderBossUI(); }
  draw(); saveState();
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
  // --- New: Reset boss fight state on respawn ---
  state.bossFightActive = false;
  state.mapId = 1;
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  saveState();
  log('เกิดใหม่แล้ว: วาปกลับเมืองเริ่มต้น');
  initMap();
  try{ AudioManager.playMusic('lobby'); }catch(e){}
}

function onMonsterDeath(m){
  // If it's the training dummy, just reset its HP and don't give rewards
  if (m.isDummy) {
    m.hp = m.maxHp;
    log('หุ่นไม้ทดลองกลับสู่สภาพเดิม');
    draw();
    return;
  }

  // --- Merchant Passive: Increased money drop ---
  let coinMultiplier = 1.0;
  if (state.selectedClass === 'merchant') {
      coinMultiplier = 1.5; // 50% more money
  }
  const coin = Math.floor(rand( (state.mapId*50), (state.mapId*150) ) * coinMultiplier);
  if(coin>0){ state.money += coin; log(`ได้รับเหรียญ: ${coin}`); }
  // exp reward
  const expGain = Math.max(5, 10 * state.mapId);
  state.exp += expGain; log(`ได้รับ EXP: ${expGain}`);
  if(state.exp >= state.expToNext){ 
    state.exp -= state.expToNext; 
    state.level++; 
    state.statPoints += 3; 
    state.expToNext = Math.floor(state.expToNext*1.25); 
    log(`ได้รับ 3 พอยท์สำหรับอัพสเตตัส!`);
    // --- Auto-stats on level up (Kept from previous change) ---
    const AUTO_STATS_ON_LEVEL_UP = { sword: { str: 3, vit: 2, agi: 1 }, archer: { dex: 3, agi: 2, luk: 1 }, mage: { int: 3, vit: 1, dex: 2 }, merchant: { luk: 3, str: 2, vit: 1 }, assassin: { agi: 3, dex: 1, luk: 2 }, priest: { int: 3, vit: 2, dex: 1 } };
    const autoStats = AUTO_STATS_ON_LEVEL_UP[state.selectedClass];
    if (autoStats) {
      Object.keys(autoStats).forEach(stat => { state.stats[stat] = (state.stats[stat] || 0) + autoStats[stat]; });
      log(`ได้รับสเตตัสอัตโนมัติ: ${Object.entries(autoStats).map(([s,v]) => `${s.toUpperCase()} +${v}`).join(', ')}`);
    }
    
    log(`เลเวลขึ้น! Lv ${state.level}`); 
    if(state.level>=30) state.skillsUnlocked.x=true; // Skill X unlock at Lv 30
    if(state.level>=60) state.skillsUnlocked.c=true; // Skill C unlock at Lv 60
    // --- New Level Up Effects ---
    player.hp = player.maxHp; // Restore HP
    player.mp = player.maxMp; // Restore MP
    showLevelUpAnimation();   // Show text animation
    player.levelUpVFX = { startTime: Date.now(), duration: 800 }; // Trigger canvas VFX
    try{ AudioManager.playSFX('sfxLevelUp', 1); }catch(e){}
  }
  if(state.level >= 100){ // Changed max level from 140 to 100
    state.level = 100;
    state.exp = 0;
    state.expToNext = 999999999; // Effectively stop EXP gain
    state.skillsUnlocked.x = true;
    state.skillsUnlocked.c = true;
    log('เลเวลสูงสุดถึงแล้ว: 100');
    // Ensure all skills are unlocked at max level
    state.skillsUnlocked.z = true;
    state.skillsUnlocked.x = true;
    state.skillsUnlocked.c = true;
  }
  // drop (regular small chance or handled by miniboss/boss logic elsewhere)
  // --- Assassin Passive: Double drop chance ---
  let dropMultiplier = 1;
  if (state.selectedClass === 'thief' && Math.random() < 0.05) {
      dropMultiplier = 2;
      log(`(สกิลติดตัว) ดรอป 2 เท่า!`);
  }

  monsters = monsters.filter(x=>x.id!==m.id);
  try{ AudioManager.playSFX('sfxMonsterDeath', 0.9); }catch(e){}
  // schedule respawn for regular monsters
  if(!m.isBoss && !m.isMini){
    const spawnMap = m.mapId || state.mapId;
    const mapCeiling = MONSTER_STATS_CEILING_BY_MAP[spawnMap] || MONSTER_STATS_CEILING_BY_MAP[2]; // Fallback to map2
    const mapDef = MONSTER_DEF_BY_MAP[spawnMap] || { regular: 0 };
    setTimeout(()=>{ // only respawn if the spawn map still allows mobs and the player hasn't moved to town
      if(spawnMap !==1 && spawnMap !== 11){
        const pos=findFreeTile(); // --- New: Use generic monster image for respawn if specific one not found ---
        const monsterImg = MONSTER_IMAGES[spawnMap] || MONSTER_IMAGES[2]; // Fallback to map2 monster if no specific image
        if(pos && spawnMap === state.mapId) { const hp = Math.min(mapCeiling.regular.hp, 20 + state.level * 15);
        const def = mapDef.regular || 0;
        monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:hp,maxHp:hp, mapId: spawnMap, img: monsterImg, def: def}); draw(); }
      }
    }, 4000); }
  // miniboss respawn after 1 minute
  if(m.isMini){
    // --- Mini-Boss Drop Logic ---
    const dropChance = 0.35 + (state.stats.luk * 0.01); // 35% base chance + LUK
    if (Math.random() < dropChance) {
        const isWeapon = Math.random() < 0.5;
        const newItem = {id:'equip_'+rand(1,9999),name:'อุปกรณ์สุ่ม',type:'equip',slot: isWeapon ? 'weapon':'armor', atk: isWeapon ? rand(2,5) : 0, def: isWeapon ? 0 : rand(2,5), enchantBonus: 0};
        addItemToBag(newItem, dropMultiplier);
        log(`มินิบอส ดรอปไอเทม: อุปกรณ์สุ่ม x${dropMultiplier}`);
    }
    const spawnMap = m.mapId || state.mapId; const respawnTime = 2 * 60 * 1000; setTimeout(()=>{ // only spawn if map unchanged and map allows mobs (no town)
      const mapCeiling = MONSTER_STATS_CEILING_BY_MAP[spawnMap] || MONSTER_STATS_CEILING_BY_MAP[2];
      const mapDef = MONSTER_DEF_BY_MAP[spawnMap] || { mini: 10 };
      // --- New: Use generic monster image for respawn if specific one not found ---
      const monsterImg = MONSTER_IMAGES[spawnMap] || MONSTER_IMAGES[2]; // Fallback to map2 monster if no specific image
      if(spawnMap !== 1 && spawnMap !== 11 && state.mapId===spawnMap){ const pos=findFreeTile(); if(pos) { // Changed from 12 to 11
        const hp = Math.min(mapCeiling.mini.hp, 100 + state.level * 40);
        const def = mapDef.mini;
        monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:hp,maxHp:hp,isMini:true, mapId: spawnMap, img: monsterImg, def: def}); draw(); }
      }
    }, respawnTime); }
  if(m.isBoss){ state.money += rand(5000,10000); addItemToBag({id:'boss_loot',name:'ของบอส',type:'equip',slot:'weapon'},1); log('บอสถูกฆ่า! ได้ของบอส');
    const spawnMap = m.mapId;
    const respawnMs = (spawnMap===11) ? 30*60*1000 : 5*60*1000; // Changed from 12 to 11
    state.bossDead = state.bossDead || {};
    state.bossDead[spawnMap] = Date.now() + respawnMs;
    setTimeout(()=>{
      // only respawn if spawnMap still allows boss (non-town) and spawnMap is still the same map context
      if(spawnMap !== 1){
        const pos = (spawnMap===11) ? findFreeTileNear(Math.floor(MAP_W/2),2,3) : {x:Math.floor(MAP_W/2),y:2}; // Changed from 12 to 11
        if(pos && !isOccupied(pos.x,pos.y) && state.mapId === spawnMap){
          if(spawnMap === 11){ // Changed from 12 to 11
            const bossHp = MONSTER_STATS_CEILING_BY_MAP[11].boss.hp; // Use ceiling for world boss
            const bossDef = MONSTER_DEF_BY_MAP[11].boss;
            monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:bossHp,maxHp:bossHp,isBoss:true, mapId: spawnMap, size:3, img: MONSTER_IMAGES['boss_map12'], name: 'เวิลด์บอส', def: bossDef});
          } else {
            const mapCeiling = MONSTER_STATS_CEILING_BY_MAP[spawnMap] || MONSTER_STATS_CEILING_BY_MAP[2];
            const mapDef = MONSTER_DEF_BY_MAP[spawnMap] || { boss: 20 };
            const hp = Math.min(mapCeiling.boss.hp, 500 + state.level * 150);
            const def = mapDef.boss;
            monsters.push({id:mobIdCounter++,x:pos.x,y:pos.y,hp:hp,maxHp:hp,isBoss:true, mapId: spawnMap, size: 2, img: MONSTER_IMAGES[spawnMap], def: def});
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
    if(state.quest.progress >= state.quest.target){ state.quest.progress = state.quest.target; log('เควสรายวัน: ครบแล้ว! กลับไปส่งที่ NPC เควส'); } // This is fine
  } renderBossUI();
  // --- New: End boss fight when boss is defeated ---
  if (m.isBoss && m.mapId === 11) { state.bossFightActive = false; }
  renderHUD(); renderInventory(); saveState(); }

function handleSkill(k){
    const def = SKILL_DEFS[k];
    if (!def) { log('Unknown skill ' + k); return; }

    if (k === 'x' && !state.skillsUnlocked.x && state.level < 30) { log('สกิล X ปลดล็อก Lv 30'); return; }
    if (k === 'c' && !state.skillsUnlocked.c && state.level < 60) { log('สกิล C ปลดล็อก Lv 60'); return; }

    // If already targeting, cancel it
    if (state.targeting) {
        state.targeting = null;
        log('ยกเลิกการใช้สกิล');
        draw(); return;
    }
    const now = Date.now();
    if ((skillCooldowns[k] || 0) > now) { log(`สกิล ${k.toUpperCase()} กำลังคูลดาวน์`); return; }
    if (player.mp < def.cost) { log('มานาไม่พอ'); return; }

    // --- New: Cooldown Reduction from INT ---
    const derived = calculateDerivedStats();
    const cooldownReductionMs = (derived.cooldownReduction || 0) * 1000;
    const finalCooldown = Math.max(500, (def.cool || 0) - cooldownReductionMs);

    // --- Special handling for targeting skills ---
    if (state.selectedClass === 'mage' && k === 'c') {
        enterTargetingMode('c', 1.5); // 1.5 tile radius = 3x3 area
        return; // Don't proceed with cost/cooldown until target is selected
    }

    // Play skill sound immediately after checks pass
    try { AudioManager.playSFX('sfxSkill', 0.9); } catch (e) {}

    player.mp = Math.max(0, player.mp - def.cost);
    if (def.cool && def.cool > 0) skillCooldowns[k] = now + finalCooldown;
    log(`${state.name} ใช้สกิล ${CLASSES[state.selectedClass].skills.find(s=>s.k===k)?.name || k.toUpperCase()} (-${def.cost} MP)`);

    // --- New Centralized Skill Damage Logic ---
    // Note: useSkillDamage already calls calculateDerivedStats, but we need it earlier for cooldown.
    useSkillDamage(k);

    // --- AGI-based Skill Double Cast ---
    if (Math.random() * 100 < derived.skillDoubleCastChance) {
        log(`(AGI) สกิลออกเบิ้ล!`);
        // Use a short delay for visual clarity, doesn't cost MP or trigger cooldown again.
        setTimeout(() => useSkillDamage(k, true), 200); // Pass flag to prevent re-applying buffs
    }
    
    // --- Mage Passive: 10% chance to double cast ---
    if (state.selectedClass === 'mage' && Math.random() < 0.1) {
        log(`(สกิลติดตัว) ร่ายซ้ำ!`);
        setTimeout(() => useSkillDamage(k, true), 200); // Pass flag to prevent re-applying buffs
    }
    renderHUD();
    updateSkillUI();
    saveState();
}
function enterTargetingMode(skillKey, radius) {
    const pSize = player.size || 1;
    const centerX = player.x + pSize / 2;
    const centerY = player.y + pSize / 2;

    state.targeting = {
        skillKey: skillKey,
        radius: radius,
        x: centerX, // Start at player's center
        y: centerY,
    };
    log('เลือกพื้นที่เป้าหมาย (คลิกบนแผนที่เพื่อปล่อยสกิล)');
    draw();
}

function handleTargetingClick(canvasX, canvasY) {
    if (!state.targeting) return;

    const targetTileX = Math.floor(canvasX / TILE);
    const targetTileY = Math.floor(canvasY / TILE);

    const { skillKey, radius } = state.targeting;
    const def = SKILL_DEFS[skillKey];

    // Now apply cost and cooldown
    if (player.mp < def.cost) { log('มานาไม่พอ'); state.targeting = null; draw(); return; }
    player.mp = Math.max(0, player.mp - def.cost);

    const derived = calculateDerivedStats();
    const cooldownReductionMs = (derived.cooldownReduction || 0) * 1000;
    const finalCooldown = Math.max(500, (def.cool || 0) - cooldownReductionMs);
    skillCooldowns[skillKey] = Date.now() + finalCooldown;

    log(`${state.name} ใช้สกิล ${CLASSES[state.selectedClass].skills.find(s=>s.k===skillKey)?.name || skillKey.toUpperCase()} (-${def.cost} MP)`);

    // Execute the skill at the targeted location
    useSkillDamage(skillKey, false, { x: targetTileX, y: targetTileY, radius: radius });

    state.targeting = null; // Exit targeting mode
    updateSkillUI();
    draw();
}

function useSkillDamage(key, isDoubleCast = false) {
    const derivedStats = calculateDerivedStats();
    const classKey = state.selectedClass;

    // Helper to find targets
    const findTargets = (isAoe, range) => {
        const targets = monsters.filter(m => {
            const mSize = m.size || 1;
            let minDist = Infinity;
            const pSize = player.size || 1;
            for(let px=0; px<pSize; px++) for(let py=0; py<pSize; py++){
                const pxPos = player.x + px, pyPos = player.y + py;
                for(let dx=0;dx<mSize;dx++) for(let dy=0;dy<mSize;dy++){
                    const mx = m.x + dx, my = m.y + dy;
                    const dist = Math.abs(mx - pxPos) + Math.abs(my - pyPos);
                    if(dist < minDist) minDist = dist;
                }
            }
            return minDist <= range;
        });

        if (isAoe) return targets;
        if (targets.length === 0) return [];
        // For single target, return the closest one
        targets.sort((a, b) => {
            const distA = Math.abs(a.x - player.x) + Math.abs(a.y - player.y);
            const distB = Math.abs(b.x - player.x) + Math.abs(b.y - player.y);
            return distA - distB;
        });
        return [targets[0]];
    };

    // Helper to consume attack-based buffs
    const consumeAttackBuffs = () => {
        // Consume player buffs
        state.buffs = state.buffs.map(b => (b.duration_type === 'attacks' ? { ...b, stacks: b.stacks - 1 } : b)).filter(b => (b.duration_type !== 'attacks') || b.stacks > 0);
        // Consume monster debuffs (stun/freeze)
        monsters.forEach(m => {
            if (m.debuffs && m.debuffs.length > 0) {
                m.debuffs = m.debuffs.map(d => ((d.id === 'stun' || d.id === 'freeze') && d.duration_type === 'attacks' ? { ...d, stacks: d.stacks - 1 } : d)).filter(d => (d.duration_type !== 'attacks') || d.stacks > 0);
            }
        });
    };

    // Helper to apply damage
    const applyDamage = (target, damage) => {
        // If monster is stunned, it takes more damage
        const isStunned = target.debuffs && target.debuffs.some(d => d.id === 'stun');
        const damageMultiplier = isStunned ? 1.2 : 1.0;
        const dmgAfterDef = Math.max(1, Math.floor((damage * damageMultiplier) - (target.def || 0)));

        const targetCenterX = (target.x + (target.size || 1) / 2) * TILE;
        const targetTopY = target.y * TILE;
        addFloatingText(String(dmgAfterDef), targetCenterX, targetTopY, 'skill_damage');
        target.hp -= dmgAfterDef;
        if (target.hp <= 0) {
            onMonsterDeath(target);
            return { dealt: dmgAfterDef, died: true };
        }
        return { dealt: dmgAfterDef, died: false };
    };

    // Helper to apply debuffs
    const applyDebuff = (target, debuff) => {
        if (!target.debuffs) target.debuffs = [];
        const existing = target.debuffs.find(d => d.id === debuff.id);
        if (existing) {
            existing.duration = Math.max(existing.duration, debuff.duration);
        } else {
            target.debuffs.push(debuff);
        }
    };

    // Helper to apply buffs
    const applyBuff = (buff) => {
        const existing = state.buffs.find(b => b.id === buff.id);
        if (existing) {
            if (buff.duration_type === 'time') {
                existing.expires = Math.max(existing.expires, buff.expires);
            } else if (buff.duration_type === 'attacks') {
                existing.stacks = Math.max(existing.stacks, buff.stacks);
            }
        } else {
            state.buffs.push(buff);
        }
    };

    // --- SKILL LOGIC ---
    if (classKey === 'sword') {
        if (key === 'z') { // พุ่งชน
            const targets = findTargets(false, 1);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 1.5; // +150% -> 1.5x multiplier
                const { died } = applyDamage(target, damage);
                if (Math.random() < 0.50) {
                    applyDebuff(target, { id: 'stun', duration_type: 'attacks', stacks: 2 });
                    log(`${target.name || 'มอนสเตอร์'} ติดมึนงง!`);
                }
                consumeAttackBuffs();
                if (!died && !(target.debuffs && target.debuffs.some(d => d.id === 'stun'))) monsterAttack(target);
            }
        } else if (key === 'x') { // หมุนดาบ
            const targets = findTargets(true, 2); // AoE range
            const damage = derivedStats.atk * 2.0; // +200% -> 2.0x multiplier
            targets.forEach(t => {
                const { died } = applyDamage(t, damage);
                if (!died) monsterAttack(t);
            });
        } else if (key === 'c' && !isDoubleCast) { // บัพพลัง
            applyBuff({ id: 'melee_atk_boost', value: 0.30, stacks: 5, duration_type: 'attacks', icon: '⚔️' });
            applyBuff({ id: 'lifesteal', value: 0.20, stacks: 5, duration_type: 'attacks', icon: '🩸' });
        }
    } else if (classKey === 'archer') {
        const range = 3;
        if (key === 'z') { // ยิงแรง
            const targets = findTargets(false, range);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 1.5; // +150% -> 1.5x multiplier
                const { died } = applyDamage(target, damage);
                if (!isDoubleCast) applyBuff({ id: 'crit_chance_boost', value: 20, stacks: 2, duration_type: 'attacks', icon: '🎯' }); // stacks: 2 so it applies to the NEXT attack
                consumeAttackBuffs(); // This will consume 1 stack, leaving 1 for the next attack
                if (!died) monsterAttack(target);
            }
        } else if (key === 'x' && !isDoubleCast) { // บัพว่องไว
            applyBuff({ id: 'atk_boost', value: 0.20, stacks: 3, duration_type: 'attacks', icon: '⚔️' });
            applyBuff({ id: 'evasion_boost', value: 30, stacks: 3, duration_type: 'attacks', icon: '💨' });
            applyBuff({ id: 'double_attack_boost', value: 30, stacks: 3, duration_type: 'attacks', icon: '👯' });
            applyBuff({ id: 'guaranteed_crit', stacks: 3, duration_type: 'attacks', icon: '💥' });
        } else if (key === 'c') { // เหยี่ยวจู่โจม
            const targets = findTargets(false, range);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 3.8; // +280% -> 3.8x multiplier
                const { died } = applyDamage(target, damage);
                // Guaranteed stun for 1 turn
                applyDebuff(target, { id: 'stun', duration_type: 'attacks', stacks: 2 });
                log(`${target.name || 'มอนสเตอร์'} ติดมึนงง!`);
                consumeAttackBuffs();
                // Monster cannot attack back because it's stunned
            }
        }
    } else if (classKey === 'mage') {
        const range = 3;
        if (key === 'z') { // ไฟบอล
            const targets = findTargets(false, range);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.matk * 1.8; // +180% -> 1.8x multiplier
                const { dealt, died } = applyDamage(target, damage);
                // Burn damage is 10% of the skill's damage
                applyDebuff(target, { id: 'burn_fireball', value: dealt * 0.10, duration: 2 });
                consumeAttackBuffs();
                if (!died) monsterAttack(target);
            }
        } else if (key === 'x') { // แช่แข็ง
            const targets = findTargets(false, range);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.matk * 1.2;
                const { dealt, died } = applyDamage(target, damage);
                // Heal for 20% of damage dealt
                const healed = Math.floor(dealt * 0.20);
                player.hp = Math.min(player.maxHp, player.hp + healed);
                addFloatingText(`+${healed}`, (player.x + player.size / 2) * TILE, player.y * TILE, 'heal');
                applyDebuff(target, { id: 'freeze', duration_type: 'attacks', stacks: 2 });
                consumeAttackBuffs();
                // No monster attack because it's frozen
            }
        } else if (key === 'c') { // เมเทโอ
            // Check if targetInfo is passed as the 3rd argument for targeting skills
            const targetInfo = arguments.length > 2 ? arguments[2] : null;
            if (!targetInfo) return; // Should not happen if called correctly
            const targets = monsters.filter(m => {
                const dist = Math.hypot(m.x - targetInfo.x, m.y - targetInfo.y);
                return dist <= targetInfo.radius;
            });
            const damage = derivedStats.matk * 3.0; // +300% -> 3.0x multiplier
            targets.forEach(t => {
                const { dealt, died } = applyDamage(t, damage);
                // Burn damage is 30% of the skill's damage
                applyDebuff(t, { id: 'burn_meteor', value: dealt * 0.30, duration: 3 });
                if (!died) monsterAttack(t);
            });
            consumeAttackBuffs();
        }
    } else if (classKey === 'merchant') {
        if (key === 'z') { // โยนขวาน
            const targets = findTargets(false, 1);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 1.8; // +180% -> 1.8x multiplier
                const { died } = applyDamage(target, damage);
                if (Math.random() < 0.50) {
                    applyDebuff(target, { id: 'stun', duration_type: 'attacks', stacks: 2 });
                    log(`${target.name || 'มอนสเตอร์'} ติดมึนงง!`);
                }
                consumeAttackBuffs();
                if (!died && !(target.debuffs && target.debuffs.some(d => d.id === 'stun'))) monsterAttack(target);
            }
        } else if (key === 'x' && !isDoubleCast) { // ตั้งร้าน
            applyBuff({ id: 'hp_regen_boost', value: 0.05, stacks: 3, duration_type: 'attacks', icon: '🏪' });
            applyBuff({ id: 'atk_boost', value: 0.15, stacks: 3, duration_type: 'attacks', icon: '💪' });
            // Special: If near enchant NPC, add a special buff
            const pSize = player.size || 1;
            const enchantNpc = npcs.find(n => n.type === 'enchant');
            if (enchantNpc) {
                const dist = Math.abs(enchantNpc.x - player.x) + Math.abs(enchantNpc.y - player.y);
                // Check if player's attack range (1.5) covers the NPC
                if (dist <= 2) {
                    applyBuff({ id: 'enchant_legend_boost', value: 5, stacks: 1, duration_type: 'attacks', icon: '✨' });
                    log('ตั้งร้านใกล้ NPC ตีบวก! ได้รับบัพเพิ่มโอกาสติด Legendary!');
                }
            }
        } else if (key === 'c') { // โยนเหรียญ
            if (state.money < 1000) { log('เงินไม่พอโยนเหรียญ!'); return; }
            if (!isDoubleCast) state.money -= 1000;

            const targets = findTargets(false, 1);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 3.5; // +350% -> 3.5x multiplier
                const { died } = applyDamage(target, damage);
                consumeAttackBuffs();
                if (!died) monsterAttack(target);
            }
            // Base 5% chance + 1% for every 5 LUK
            const procChance = 5 + Math.floor(derivedStats.luk / 5); 
            if (!isDoubleCast && Math.random() * 100 < procChance) {
                log('โชคดี! โยนเหรียญซ้ำ!');
                setTimeout(() => useSkillDamage('c', true), 200);
            }
        }
    } else if (classKey === 'assassin') {
        if (key === 'z') { // มีดคู่
            const targets = findTargets(false, 1);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.atk * 1.5; // +150% -> 1.5x multiplier
                const { died } = applyDamage(target, damage);
                if (!isDoubleCast) applyBuff({ id: 'guaranteed_crit', stacks: 1, duration_type: 'attacks', icon: '💥' });
                consumeAttackBuffs();
                if (!died) monsterAttack(target);
            }
        } else if (key === 'x' && !isDoubleCast) { // หายตัว
            applyBuff({ id: 'invisibility', stacks: 3, duration_type: 'attacks', icon: '👻' });
            applyBuff({ id: 'crit_chance_boost', value: 20, stacks: 3, duration_type: 'attacks', icon: '🎯' });
            applyBuff({ id: 'atk_boost', value: 0.10, stacks: 3, duration_type: 'attacks', icon: '⚔️' });
            applyBuff({ id: 'double_attack_boost', value: 10, stacks: 3, duration_type: 'attacks', icon: '👯' });
        } else if (key === 'c' && !isDoubleCast) { // ร่างแยก (Clone)
            applyBuff({ id: 'evasion_boost', value: 20, stacks: 3, duration_type: 'attacks', icon: '💨' });
            applyBuff({ id: 'crit_chance_boost', value: 20, stacks: 3, duration_type: 'attacks', icon: '🎯' });
            applyBuff({ id: 'double_attack_boost', value: 20, stacks: 3, duration_type: 'attacks', icon: '👯' });
            // Create a clone if one doesn't exist
            if (state.clones.length === 0) {
                const cloneStats = calculateDerivedStats();
                const cloneHp = cloneStats.maxHp * 0.7;
                const clone = {
                    id: 'clone_' + Date.now(),
                    x: player.x, y: player.y, // Place clone at player's position
                    size: player.size,
                    hp: cloneHp, maxHp: cloneHp,
                    atk: cloneStats.atk * 0.7,
                    hitsTaken: 0,
                    targetId: null,
                    name: 'ร่างแยก',
                    level: state.level
                };
                state.clones.push(clone);
                log('สร้างร่างแยก!');
            } else {
                log('มีร่างแยกอยู่แล้ว');
            }
        }
    } else if (classKey === 'priest') {
        if (key === 'z') { // ฟื้นฟู/โจมตี
            const targets = findTargets(false, 3);
            if (targets.length > 0) {
                const target = targets[0];
                const damage = derivedStats.matk * 1.4; // +140% -> 1.4x multiplier
                const { died } = applyDamage(target, damage);
                consumeAttackBuffs();
                if (!died) monsterAttack(target);
            } else {
                const healAmount = player.maxHp * 0.30;
                const manaAmount = player.maxMp * 0.30;
                player.hp = Math.min(player.maxHp, player.hp + healAmount);
                player.mp = Math.min(player.maxMp, player.mp + manaAmount);
                addFloatingText(`+${Math.floor(healAmount)}`, (player.x + player.size / 2) * TILE, player.y * TILE, 'heal');
                // Healing doesn't consume attack buffs
            }
        } else if (key === 'x') { // แสงพิพากษา
            const targets = findTargets(true, 3);
            const damage = derivedStats.matk * 2.8; // +280% -> 2.8x multiplier
            targets.forEach(t => {
                const { died } = applyDamage(t, damage);
                if (!died) monsterAttack(t);
            });
            consumeAttackBuffs();
        } else if (key === 'c' && !isDoubleCast) { // บัพศักดิ์สิทธิ์
            player.hp = player.maxHp;
            player.mp = player.maxMp;
            applyBuff({ id: 'matk_boost', value: 0.20, stacks: 4, duration_type: 'attacks', icon: '✨' });
            applyBuff({ id: 'invincibility', stacks: 4, duration_type: 'attacks', icon: '🛡️' });
            const targets = findTargets(true, 3);
            const damage = derivedStats.matk * 1.6; // +160% -> 1.6x multiplier
            targets.forEach(t => {
                const { died } = applyDamage(t, damage);
                if (!died) monsterAttack(t);
            });
            consumeAttackBuffs();
        }
    }

    draw();
    renderBossUI();
}
function useSkill(key){
  const def = SKILL_DEFS[key]; // This function is deprecated and replaced by useSkillDamage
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
  else if(key==='x'){
    const derivedStats = calculateDerivedStats(); // INT is in state.stats.int
    const baseSkillDmg = state.stats.int * 10; // Skill damage is now based on INT
    const finalSkillDmg = Math.floor(baseSkillDmg * (1 + derivedStats.skillDamageBonus));

    monsters.forEach(m => { // apply to monsters whose footprint has any tile within 2 of player
      const s = m.size || 1; let hit=false; for(let dx=0;dx<s && !hit;dx++) for(let dy=0;dy<s;dy++){ const mx=m.x+dx,my=m.y+dy; if(Math.abs(mx-player.x)+Math.abs(my-player.y)<=2) { hit=true; break; } }
      if(hit){
        const dmgAfterDef = Math.max(1, finalSkillDmg - (m.def || 0));
        m.hp -= dmgAfterDef; if(m.hp<=0) onMonsterDeath(m); log(`สกิล X ทำ dmg ${dmgAfterDef}`);
      }
    }); draw(); renderBossUI(); }
  else if(key==='c'){
    const derivedStats = calculateDerivedStats();
    const baseSkillDmg = state.stats.int * 15; // Skill damage is now based on INT
    const finalSkillDmg = Math.floor(baseSkillDmg * (1 + derivedStats.skillDamageBonus));

    monsters.forEach(m => {
        const dmgAfterDef = Math.max(1, finalSkillDmg - (m.def || 0));
        m.hp -= dmgAfterDef; if(m.hp<=0) onMonsterDeath(m); log(`สกิล C ทำ dmg ${dmgAfterDef}`);
    }); draw();
  }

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
    for (let i = 0; i < size; i++) {
        const it = state.inventory[i];
        const slot = document.createElement('div');
        slot.className = 'inv-slot';
        if (it) {
            const card = document.createElement('div');
            card.className = 'inv-item';
            const imgSrc = getItemImageSrc(it);
            const rarityChar = it.rarity ? it.rarity.substring(0, 1) : '';
            card.innerHTML = `
                <img src="${imgSrc}" alt="${it.name}" onerror="this.style.display='none'">
                <div class="inv-item-name">${it.name}</div>
                <div class="iqty" style="color: ${getRarityColor(it.rarity)};">${it.type === 'equip' ? (it.rarity || '') : 'x'+(it.qty||1)}</div>
            `;
            card.title = it.name;
            card.addEventListener('click', () => openItemModal(i));
            slot.appendChild(card);
        } else {
            slot.textContent = '—';
        }
        inventoryGrid.appendChild(slot);
    }
}

function renderEquips(){
  // display equipped names
  const wEl = document.getElementById('slot-weapon');
  const aEl = document.getElementById('slot-armor');
  if(wEl) wEl.textContent = state.equipped.weapon ? state.equipped.weapon.name : '—';
  if(aEl) aEl.textContent = state.equipped.armor ? state.equipped.armor.name : '—';
}

function openItemModal(idx){
  const it = state.inventory[idx]; if(!it) return;
  const modal = document.getElementById('item-modal');
  document.getElementById('item-title').textContent = it.name;
  const body = document.getElementById('item-body'); body.innerHTML = '';
  // show larger image at top of modal (if available)
  const bigImg = document.createElement('img'); bigImg.src = getItemImageSrc(it); bigImg.alt = it.name; bigImg.style.width='96px'; bigImg.style.height='96px'; bigImg.style.objectFit='contain'; bigImg.style.borderRadius='8px'; bigImg.onerror = function(){ this.style.display='none'; };
  const bigWrap = document.createElement('div'); bigWrap.style.display='flex'; bigWrap.style.justifyContent='center'; bigWrap.style.marginBottom='8px'; bigWrap.appendChild(bigImg); body.appendChild(bigWrap);

  if(it.type==='consumable') {
      const p = document.createElement('div'); p.textContent = `จำนวน: ${it.qty||1}`; body.appendChild(p);
      const desc = document.createElement('div'); desc.style.marginTop='8px';
      if (it.hp) desc.innerHTML = `ฟื้นฟูพลังชีวิต <span style="color: var(--accent); font-weight: bold;">${it.hp}</span> หน่วย`;
      if (it.mp) desc.innerHTML = `ฟื้นฟูมานา <span style="color: var(--accent2); font-weight: bold;">${it.mp}</span> หน่วย`;
      body.appendChild(desc);
  } else if (it.type === 'equip') {
      const baseStat = it.slot === 'weapon' ? it.atk : it.def;
      const statName = it.slot === 'weapon' ? 'พลังโจมตี' : 'พลังป้องกัน';
      const statLine = document.createElement('div');
      const totalStat = baseStat + (it.enchantBonus || 0);
      statLine.innerHTML = `${statName}: <span style="font-weight: bold;">${totalStat}</span> ${it.enchantBonus ? `(${baseStat}+${it.enchantBonus})` : ''}`;
      body.appendChild(statLine);

      if (it.rarity) {
          const bonus = it.enchantBonus || 0;
          const rarityColor = getRarityColor(it.rarity);
          const enchantLine = document.createElement('div');
          enchantLine.style.marginTop = '8px';
          enchantLine.innerHTML = `
              ระดับ: <span style="color: ${rarityColor}; font-weight: bold;">${it.rarity}</span><br>
              โบนัส: <span style="color: ${rarityColor}; font-weight: bold;">+${bonus}</span>
          `;
          body.appendChild(enchantLine);
      }
  }

  const actions = document.getElementById('item-actions'); actions.innerHTML='';
  if(it.type==='consumable'){
    const useBtn = document.createElement('button'); useBtn.className='btn'; useBtn.textContent='ใช้'; useBtn.addEventListener('click', ()=>{
      // --- Merchant Passive: 10% chance to not consume item ---
      const freeUse = state.selectedClass === 'merchant' && Math.random() < 0.1;

      // --- Priest Passive: 50% increased potion effect ---
      let healMultiplier = 1.0;
      if (state.selectedClass === 'priest') {
          healMultiplier = 1.5;
      }
      const finalHp = Math.floor((it.hp || 0) * healMultiplier);
      const finalMp = Math.floor((it.mp || 0) * healMultiplier);

      if(finalHp > 0) player.hp = Math.min(player.maxHp, player.hp + finalHp);
      if(finalMp > 0) player.mp = Math.min(player.maxMp, player.mp + finalMp);

      if (!freeUse) {
          it.qty = (it.qty||1)-1; if(it.qty<=0) state.inventory.splice(idx,1);
      }
      renderInventory(); renderHUD(); saveState(); toggleModal(modal); log(`ใช้ไอเทม: ${it.name}` + (freeUse ? ' (ไม่เสียไอเทม!)' : ''));
    }); actions.appendChild(useBtn);
  }
  if(it.type==='equip'){
    const equipBtn = document.createElement('button'); equipBtn.className='btn'; equipBtn.textContent='สวมใส่'; equipBtn.addEventListener('click', ()=>{
      // --- New: Handle all 6 slots ---
      if (state.equipped[it.slot]) {
        // If a slot is already occupied, unequip the old item first
        unequipSlot(it.slot, true); // Pass a flag to prevent logging/modal refresh
      }
      state.equipped[it.slot] = it;

      state.inventory.splice(idx,1);
      renderInventory(); renderEquips(); renderHUD(); saveState(); toggleModal(modal); log(`สวมใส่: ${it.name}`);
    }); actions.appendChild(equipBtn);
  }
  const cancelBtn = document.createElement('button'); cancelBtn.className='btn'; cancelBtn.textContent='ยกเลิก'; cancelBtn.addEventListener('click', ()=>{ toggleModal(modal); }); actions.appendChild(cancelBtn);
  modal.classList.remove('hidden');
}

function showEquippedItemDetails(slot) {
    const it = state.equipped[slot];
    if (!it) return;

    const modal = document.getElementById('item-modal');
    document.getElementById('item-title').textContent = it.name;
    const body = document.getElementById('item-body');
    body.innerHTML = '';

    // Show larger image
    const bigImg = document.createElement('img');
    bigImg.src = getItemImageSrc(it);
    bigImg.alt = it.name;
    bigImg.style.cssText = 'width:96px; height:96px; object-fit:contain; border-radius:8px;';
    bigImg.onerror = function() { this.style.display = 'none'; };
    const bigWrap = document.createElement('div');
    bigWrap.style.cssText = 'display:flex; justify-content:center; margin-bottom:12px;';
    bigWrap.appendChild(bigImg);
    body.appendChild(bigWrap);

    // Show base stats and enchantment details
    const baseStat = it.slot === 'weapon' ? it.atk : it.def;
    const statName = it.slot === 'weapon' ? 'พลังโจมตี' : 'พลังป้องกัน';
    const statLine = document.createElement('div');
    const totalStat = baseStat + (it.enchantBonus || 0);
    statLine.innerHTML = `${statName}: <span style="font-weight: bold;">${totalStat}</span> ${it.enchantBonus ? `(${baseStat}+${it.enchantBonus})` : ''}`;
    body.appendChild(statLine);

    if (it.rarity) {
        const bonus = it.enchantBonus || 0;
        const rarityColor = getRarityColor(it.rarity);

        const enchantLine = document.createElement('div');
        enchantLine.style.marginTop = '8px';
        enchantLine.innerHTML = `
            ระดับ: <span style="color: ${rarityColor}; font-weight: bold;">${it.rarity}</span><br>
            โบนัส: <span style="color: ${rarityColor}; font-weight: bold;">+${bonus}</span>
        `;
        body.appendChild(enchantLine);
    }

    // Actions: Unequip
    const actions = document.getElementById('item-actions');
    actions.innerHTML = '';
    const unequipBtn = document.createElement('button');
    unequipBtn.className = 'btn secondary';
    unequipBtn.textContent = 'ถอดออก';
    unequipBtn.addEventListener('click', () => {
        showConfirm(`คุณต้องการถอด ${it.name} หรือไม่?`, () => {
            unequipSlot(slot);
            toggleModal(modal);
            // No need to call renderEquippedView() here, unequipSlot already does it.
        });
    });
    actions.appendChild(unequipBtn);

    const cancelBtn = document.createElement('button'); cancelBtn.className='btn'; cancelBtn.textContent='ยกเลิก'; cancelBtn.addEventListener('click', ()=>{ toggleModal(modal); }); actions.appendChild(cancelBtn);

    modal.classList.remove('hidden');
}

function showShopItemDetails(itemId) {
    const it = SHOP_ITEMS.find(i => i.id === itemId);
    if (!it) return;

    const modal = document.getElementById('item-modal');
    document.getElementById('item-title').textContent = it.name;
    const body = document.getElementById('item-body');
    body.innerHTML = '';

    // Show larger image
    const bigImg = document.createElement('img');
    bigImg.src = getItemImageSrc(it);
    bigImg.alt = it.name;
    bigImg.style.cssText = 'width:96px; height:96px; object-fit:contain; border-radius:8px;';
    bigImg.onerror = function() { this.style.display = 'none'; };
    const bigWrap = document.createElement('div');
    bigWrap.style.cssText = 'display:flex; justify-content:center; margin-bottom:12px;';
    bigWrap.appendChild(bigImg);
    body.appendChild(bigWrap);

    // Show description
    const desc = document.createElement('div');
    desc.style.textAlign = 'center';
    if (it.type === 'consumable') {
        if (it.hp) desc.innerHTML = `ฟื้นฟูพลังชีวิต <span style="color: var(--accent); font-weight: bold;">${it.hp}</span> หน่วย`;
        if (it.mp) desc.innerHTML = `ฟื้นฟูมานา <span style="color: var(--accent2); font-weight: bold;">${it.mp}</span> หน่วย`;
    } else if (it.type === 'equip') {
        if (it.atk) desc.innerHTML = `พลังโจมตี +<span style="color: var(--accent); font-weight: bold;">${it.atk}</span>`;
        if (it.def) desc.innerHTML = `พลังป้องกัน +<span style="color: var(--accent); font-weight: bold;">${it.def}</span>`;
    }
    body.appendChild(desc);

    // Show price
    const priceDiv = document.createElement('div');
    priceDiv.style.cssText = 'text-align: center; margin-top: 8px; font-size: 14px; color: var(--muted);';
    priceDiv.innerHTML = `ราคา: <span style="color: var(--secondary); font-weight: bold;">${it.price} ฿</span>`;
    body.appendChild(priceDiv);

    // Clear actions and show modal
    document.getElementById('item-actions').innerHTML = '';
    modal.classList.remove('hidden');
}

function showEnchantResult(message, rarity) {
    const container = document.getElementById('toast-container'); // This function is used for enchant results
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-notification';

    const rarityColors = {
        'Legend': { bg: 'rgba(120, 53, 15, 0.95)', text: '#f1f5f9', shadow: '#f59e0b' }, // Deep orange, gold glow
        'Epic':   { bg: 'rgba(76, 29, 149, 0.95)', text: '#f1f5f9', shadow: '#a78bfa' }, // Deep purple, violet glow
        'Rare':   { bg: 'rgba(30, 64, 175, 0.95)', text: '#f1f5f9', shadow: '#60a5fa' }, // Deep blue, blue glow
        'Common': { bg: 'rgba(55, 65, 81, 0.9)',   text: '#d1d5db', shadow: 'rgba(0,0,0,0.5)' }
    };
    const colors = rarityColors[rarity] || rarityColors['Common'];

    toast.textContent = message;
    toast.style.background = colors.bg;
    toast.style.color = colors.text;
    toast.style.textShadow = `0 0 8px ${colors.shadow}`;
    
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
        toast.remove();
    }, 2500);
}

function getSellPrice(item) {
    if (!item) return 0;    
    // Merchant passive: Sells for 75% instead of 50%
    const sellMultiplier = state.selectedClass === 'merchant' ? 0.75 : 0.5;

    const shopItem = SHOP_ITEMS.find(si => si.id === item.id);
    if (shopItem) {
        return Math.floor(shopItem.price * sellMultiplier);
    }
    // Default sell prices for non-shop items
    if (item.id === 'boss_loot') return 500;
    if (item.type === 'equip') return 25; // Generic dropped equipment
    // Check for base price on dropped equips if they have one
    if (item.price) {
        return Math.floor(item.price * sellMultiplier);
    }
    return 1; // Default sell price for other items
}

function populatePlayerSellList() {
    if (!shopList) return;
    shopList.innerHTML = '';
    if (state.inventory.length === 0) {
        shopList.innerHTML = '<div class="shop-row" style="justify-content: center;">ในกระเป๋าไม่มีของให้ขาย</div>';
        return;
    }

    state.inventory.forEach((it, index) => {
        const sellPrice = getSellPrice(it);
        if (sellPrice <= 0) return; // Don't show unsellable items

        const row = document.createElement('div');
        row.className = 'shop-row';
        const imgSrc = getItemImageSrc(it);
        row.innerHTML = `
            <div class="shop-item-info">
                <img src="${imgSrc}" alt="${it.name}" class="shop-item-img" onerror="this.style.display='none'">
                <div>
                    <div class="shop-item-name">${it.name} (x${it.qty || 1})</div>
                    <div class="shop-item-price">ราคาขาย: ${sellPrice} ฿</div>
                </div>
            </div>
            <div class="shop-actions">
                <button class="btn secondary sell-from-list" data-idx="${index}">ขาย 1 ชิ้น</button>
            </div>`;
        shopList.appendChild(row);
    });

    // Attach handlers for the new "Sell" buttons
    shopList.querySelectorAll('.sell-from-list').forEach(b => {
        b.addEventListener('click', (ev) => {
            const index = parseInt(b.dataset.idx, 10);
            const item = state.inventory[index];
            if (!item) return;

            const price = getSellPrice(item);
            state.money += price;
            item.qty = (item.qty || 1) - 1;
            if (item.qty <= 0) {
                state.inventory.splice(index, 1);
            }

            log(`ขาย ${item.name} (+${price} ฿)`);
            renderHUD();
            saveState();
            populatePlayerSellList(); // Refresh the sell list
        });
    });
}

// enchant helper
function doEnchant(slot){
  if(state.money < 10000){ log('เงินไม่พอสำหรับตีบวก (ต้องมี 10000)'); return; }
  const item = state.equipped[slot]; if(!item){ log('ไม่มีไอเทมในช่องที่จะตีบวก'); return; }
  // pay
  state.money -= 10000;
  
  // --- Enchantment Roll Logic ---
  const derivedStats = calculateDerivedStats();
  const lukBonus = derivedStats.enchantSuccessBonus;

  // Check for Merchant's special buff
  const merchantBuff = state.buffs.find(b => b.id === 'enchant_legend_boost');
  let legendBonus = 0;
  if (merchantBuff) {
      legendBonus = merchantBuff.value;
      // Consume the buff
      state.buffs = state.buffs.filter(b => b.id !== 'enchant_legend_boost');
      log(`(บัพตั้งร้าน) เพิ่มโอกาสติด Legendary +${legendBonus}%!`);
  }

  const r = (Math.random() * 100); // Base roll 0-99.99...
  const legendChance = 1 + lukBonus + legendBonus;
  const epicChance = 10 + lukBonus;
  const rareChance = 30 + lukBonus;
  let rarity='Common'; let bonus=0;
  if(r < legendChance){ rarity='Legend'; bonus = rand(15,30); }
  else if(r < epicChance){ rarity='Epic'; bonus = rand(8,14); }
  else if(r < rareChance){ rarity='Rare'; bonus = rand(4,7); }
  else { rarity='Common'; bonus = rand(1,3); }

  // Set the new bonus and rarity, replacing the old one.
  item.enchantBonus = bonus;
  item.rarity = rarity;
  log(`ตีบวกสำเร็จ: ${item.name} -> [${rarity}] (+${bonus}) (โอกาสสำเร็จ +${lukBonus.toFixed(1)}%)`);
  showEnchantResult(`ตีบวกสำเร็จ! [${rarity}]`, rarity);
  renderEquips(); renderInventory(); renderHUD(); saveState();
}

function getRarityColor(rarity) {
    const rarityColors = {
        'Legend': '#f59e0b', // Gold
        'Epic': '#a78bfa',   // Purple
        'Rare': '#60a5fa',   // Blue
        'Common': '#9aa4b2'  // Gray
    };
    return rarityColors[rarity] || '#f1f5f9'; // Default to soft white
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
    const base = state.stats[k] || 0;
    let equipBonus = 0;
    if(k==='str' && state.equipped.weapon) equipBonus += (state.equipped.weapon.atk || 0) + (state.equipped.weapon.enchantBonus || 0);
    if(k==='vit' && state.equipped.armor) equipBonus += (state.equipped.armor.def || 0) + (state.equipped.armor.enchantBonus || 0);

    const row = document.createElement('div'); row.style.display='flex'; row.style.alignItems='center'; row.style.justifyContent='space-between'; row.style.margin='6px 0';
    const left = document.createElement('div'); left.innerHTML = `<b style="width: 40px; display: inline-block;">${k.toUpperCase()}</b> ${base} ${ equipBonus ? `<span style="color:#6ee7b7">(+${equipBonus})</span>` : '' }`;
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

function unequipSlot(slot, silent = false){ const item = state.equipped[slot]; if(!item){ if(!silent) log('ไม่มีไอเทมในช่องนี้'); return; } if(state.inventory.length >= (state.bagSize||16)){ if(!silent) log('ไม่สามารถถอดอุปกรณ์ได้: กระเป๋าเต็ม'); return; } state.inventory.push(item); state.equipped[slot] = null; renderInventory(); renderEquips(); renderHUD(); saveState(); renderEquippedView(); if(!silent) log(`ถอดอุปกรณ์: ${item.name}`); }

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

function renderHUD(){ 
    const moneyValueEl = document.getElementById('money-value');
    if (moneyValueEl) moneyValueEl.textContent = state.money;
    renderEquips(); renderQuestList(); renderCharacterPanel(); const modalExp = document.getElementById('modal-exp-fill'); if(modalExp) modalExp.style.width = Math.min(100,(state.exp/state.expToNext*100)) + '%'; 
}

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
// cooldown values in milliseconds: z=10s, x=20s, c=30s, atk=1s
// --- New: Add canvas click listener for targeting ---
canvas.addEventListener('click', (e) => {
    if (state.targeting) {
        // --- FIX: Adjust click coordinates for camera offset ---
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left + camera.x;
        const clickY = e.clientY - rect.top + camera.y;
        handleTargetingClick(clickX, clickY);
    }
});
const SKILL_DEFS = { atk:{cost:0,cool:1000}, z:{cost:30,cool:10*1000}, x:{cost:50,cool:20*1000}, c:{cost:70,cool:30*1000} };
const skillCooldowns = { atk:0, z:0,x:0,c:0 };

function updateSkillUI(){
  document.querySelectorAll('.skill-btn[data-key]').forEach(b => {
    const k=b.dataset.key; const now=Date.now(); const cd = Math.max(0,(skillCooldowns[k]||0)-now);
    // --- FIX: Skip text update for the basic attack button ---
    if (k === 'atk') {
        // We still need to handle the cooldown display logic, but not the text content.
    } else {
        // Original logic to update skill name, cost, and description for Z, X, C
        const cls = CLASSES[state.selectedClass];
        const sk = cls.skills.find(s => s.k === k);
        const def = SKILL_DEFS[k] || {cost:0,cool:0};
        const name = sk ? sk.name : k.toUpperCase();
        const cost = def.cost || 0;
        const desc = sk ? sk.desc : '';
        try {
            b.querySelector('.skill-name-text').textContent = `${k.toUpperCase()} ${name}`;
            b.querySelector('.skill-cost-text').textContent = `MP ${cost}`;
            b.querySelector('.skill-desc-text').textContent = desc;
        } catch(e) { /* ignore if elements not found */ }
    }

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

  // --- New: Skill description toggle button ---
  const skillToggleBtn = document.createElement('button');
  skillToggleBtn.id = 'skill-toggle-btn';
  skillToggleBtn.className = 'btn-toggle-skills';
  skillToggleBtn.title = 'ย่อ/ขยายรายละเอียดสกิล';
  skillToggleBtn.innerHTML = uiSettings.skillsCollapsed ? '▼' : '▲'; // Use icons
  skillToggleBtn.addEventListener('click', () => {
      uiSettings.skillsCollapsed = !uiSettings.skillsCollapsed;
      document.querySelector('.skill-cluster-bottom').classList.toggle('skills-collapsed', uiSettings.skillsCollapsed);
      skillToggleBtn.innerHTML = uiSettings.skillsCollapsed ? '▼' : '▲'; // Use icons
      saveState();
  });
  // --- End New ---

  // create skill buttons (show per-class skill name, MP cost and short description)
  // Wire up inventory view toggle
  const invViewToggle = document.getElementById('inv-view-toggle');

  ['z','x','c'].forEach(k=>{
    const btn = document.createElement('button'); btn.className='skill-btn'; btn.dataset.key = k;
    // try to find skill info from the currently selected class; fall back to key
    const cls = CLASSES[state.selectedClass] || Object.values(CLASSES)[0];
    const sk = cls.skills.find(s=>s.k === k);
    const name = sk ? sk.name : k.toUpperCase();
    const desc = sk ? sk.desc : '';
    const cost = SKILL_DEFS[k]?.cost || 0;
    // compact layout: key + name on first line, MP cost on right, small description under
    btn.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div class="skill-name-text" style="font-weight:700">${k.toUpperCase()} ${name}</div>
        <div class="skill-cost-text" style="font-size:12px;opacity:0.9">MP ${cost}</div>
      </div>
      <div class="skill-desc-text" style="font-size:12px;color:#9fb7c4;margin-top:6px">${desc}</div>
    `;
    btn.addEventListener('click', ()=> handleSkill(k));
    skillWrap.appendChild(btn);
  });
  // Attack button styled like skill buttons so it participates in the same cooldown UI
  const attackBtn = document.createElement('button');
  attackBtn.className = 'skill-btn primary';
  attackBtn.dataset.key = 'atk';
  const atkCost = SKILL_DEFS.atk?.cost || 0;
  attackBtn.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <div class="skill-name-text" style="font-weight:700">___ โจมตี</div>
      <div class="skill-cost-text" style="font-size:12px;opacity:0.9">MP ${atkCost}</div>
    </div>
    <div class="skill-desc-text" style="font-size:12px;margin-top:6px">โจมตีปกติ (1s)</div>
  `;
  attackBtn.addEventListener('click', ()=> playerPrimaryAction());
  skillWrap.appendChild(attackBtn);

  skillWrap.appendChild(skillToggleBtn); // Add the toggle button inside the skill wrapper
  hudBR.appendChild(skillWrap);
  document.body.appendChild(hudBR);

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

function renderEquippedView() {
    const container = document.getElementById('equipment-view-content');
    if (!container) return;
    container.innerHTML = '';

    // --- New: Define all 6 slots and their display names ---
    const slots = {
      weapon: 'อาวุธ',
      gloves: 'ถุงมือ',
      accessory: 'ประดับ',
      armor: 'ชุดเกราะ',
      boots: 'รองเท้า',
      rune_stone: 'หินรูน'
    };

    Object.keys(slots).forEach(slotKey => {
        const item = state.equipped[slotKey];
        const card = document.createElement('div');
        card.className = 'equipped-view-card';
        card.dataset.slot = slotKey;

        let content = `<div class="equipped-view-slot-name">${slots[slotKey]}</div>`;
        if (item) {
            const baseStat = item.slot === 'weapon' ? item.atk : item.def;
            const statName = item.slot === 'weapon' ? 'พลังโจมตี' : 'พลังป้องกัน';
            const totalStat = baseStat + (item.enchantBonus || 0);
            const rarityColor = getRarityColor(item.rarity);

            // --- New: Display all relevant stats for the item ---
            const statBonuses = ['str','agi','vit','int','dex','luk','atk','def'].map(s => item[s] ? `<div>${s.toUpperCase()}: <b>+${item[s]}</b></div>` : '').join('');

            content += `
                <img src="${getItemImageSrc(item)}" class="equipped-view-img" alt="${item.name}">
                <div class="equipped-view-name" style="color: ${rarityColor};">${item.name}</div>
                <div class="equipped-view-stats">
                    <div>${statName}: <b>${totalStat}</b> ${item.enchantBonus ? `(${baseStat}+${item.enchantBonus})` : ''}</div>
                    ${item.rarity ? `<div>ระดับ: <b style="color: ${rarityColor};">${item.rarity}</b></div>` : ''}
                    ${statBonuses}
                </div>
            `;
            card.addEventListener('click', () => showEquippedItemDetails(slotKey));
        } else {
            content += `<div class="equipped-view-empty">ไม่ได้สวมใส่</div>`;
        }
        card.innerHTML = content;
        container.appendChild(card);
    });
}

// --- New: Stat Descriptions ---
const STAT_DESCRIPTIONS = {
  str: '<b>STR:</b> เพิ่มพลังโจมตีระยะใกล้',
  agi: '<b>AGI:</b> เพิ่มโอกาสโจมตี2ครั้ง, สกิล2ครั้ง, และอัตราการหลบหลีก',
  vit: '<b>VIT:</b> เพิ่มพลังชีวิตสูงสุด, พลังป้องกัน, และฟื้นฟู HP',
  int: '<b>INT:</b> เพิ่มพลังโจมตีเวท (MATK), พลังเวทสูงสุด, และฟื้นฟู MP',
  dex: '<b>DEX:</b> เพิ่มพลังโจมตีระยะไกลและลดคูลดาวน์สกิล',
  luk: '<b>LUK:</b> เพิ่มโอกาสคริติคอลและโอกาสตีบวกสำเร็จ'
};
// render a full stats modal with exp and equip slots
function renderStatsModalFull(){
  // --- New: Temporary state for stat allocation ---
  let tempStatPoints = state.statPoints;
  const pendingChanges = { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 };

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
      <div style="font-size: 13px; color: var(--muted); margin-bottom: 4px;">เลเวล: <span id="modal-level-label" style="color: var(--soft); font-weight: bold;">${state.level}</span></div>
      <div style="font-size: 13px; color: var(--muted);">แต้มสำหรับอัพ: <span id="modal-stat-points" style="color: var(--accent); font-weight: bold;">${tempStatPoints}</span></div>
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
    // --- MODIFIED LOGIC for pending stats ---
    // Calculate bonus only from items that directly grant the specific stat (e.g., { str: 5 })
    let equipBonus = 0; 
    const wep = state.equipped.weapon;
    const arm = state.equipped.armor;

    if (wep && typeof wep[k] === 'number') {
        equipBonus += wep[k];
    }
    if (arm && typeof arm[k] === 'number') {
        equipBonus += arm[k];
    }

    const pending = pendingChanges[k] || 0;
    const total = base + pending;

    const leftPart = `<div><b style="width: 40px; display: inline-block;">${k.toUpperCase()}</b> ${total} ${ equipBonus ? `<span style="color:#6ee7b7">(+${equipBonus})</span>` : '' } ${ pending > 0 ? `<span style="color: var(--secondary);">(+${pending})</span>` : '' }</div>`;
    const btn = document.createElement('button'); btn.className='btn stat-add-btn'; btn.textContent='+';
    if (tempStatPoints > 0) {
        btn.classList.add('glowing');
        btn.disabled = false;
        btn.addEventListener('click', ()=>{
            if (tempStatPoints > 0) {
                tempStatPoints--;
                pendingChanges[k]++;
                // Re-render just the rows and points, not the whole modal, to keep the state
                document.getElementById('stat-description-box').innerHTML = STAT_DESCRIPTIONS[k] || '';
                document.getElementById('modal-stat-points').textContent = tempStatPoints;
                document.getElementById('stats-modal-actions').style.display = 'flex'; // Show save button
                // Redraw all rows to update their values and button states
                leftCol.innerHTML = '';
                rightCol.innerHTML = '';
                leftKeys.forEach(key => leftCol.appendChild(makeRow(key)));
                rightKeys.forEach(key => rightCol.appendChild(makeRow(key)));
            }
        });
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

  // --- New: Stat Description Box ---
  const descriptionBox = document.createElement('div');
  descriptionBox.id = 'stat-description-box';
  descriptionBox.style.cssText = 'margin-top: 16px; padding: 10px; background: rgba(0,0,0,0.2); border-radius: 6px; min-height: 38px; font-size: 13px; color: var(--muted); transition: all 0.2s ease;';
  descriptionBox.innerHTML = 'กดปุ่ม + เพื่อดูรายละเอียดสเตตัส';
  container.appendChild(descriptionBox);
  // --- New: Add Save/Reset buttons ---
  const footer = document.getElementById('stats-modal-footer');
  // Clear previous buttons except the close button
  footer.querySelectorAll('.btn:not(.close)').forEach(btn => btn.remove());

  const actionsWrapper = document.createElement('div');
  actionsWrapper.style.display = 'flex';
  actionsWrapper.style.gap = '8px';
  actionsWrapper.innerHTML = `<button id="reset-stats-btn" class="btn secondary">รีเซ็ต</button><button id="save-stats-btn" class="btn primary">บันทึก</button>`;
  footer.appendChild(actionsWrapper);

  document.getElementById('reset-stats-btn').addEventListener('click', () => {
    // Just re-render the modal to reset the temp state
    renderStatsModalFull();
  });

  document.getElementById('save-stats-btn').addEventListener('click', () => {
    Object.keys(pendingChanges).forEach(k => { state.stats[k] = (state.stats[k] || 0) + pendingChanges[k]; });
    state.statPoints = tempStatPoints;
    saveState();
    log('บันทึกการอัพสเตตัสแล้ว');
    renderStatsModalFull(); // Re-render to show the new state
    renderHUD();
  });
}

function calculateDerivedStats() {
    const s = state.stats;
    const classInfo = CLASSES[state.selectedClass];
    const wep = state.equipped.weapon;
    const arm = state.equipped.armor;
    // --- New: Get all new equipment pieces ---
    const gloves = state.equipped.gloves;
    const boots = state.equipped.boots;
    const accessory = state.equipped.accessory;
    const rune = state.equipped.rune_stone;

    // --- New: Combine all equipment for stat calculation ---
    const allEquips = [wep, arm, gloves, boots, accessory, rune].filter(Boolean);

    // --- Buff Bonuses ---
    const bonuses = {
        atk: 0,
        melee_atk: 0,
        matk: 0,
        critChance: 0,
        doubleAttackChance: 0,
        evasion: 0,
    };

    state.buffs.forEach(buff => {
        if (buff.id === 'atk_boost') bonuses.atk += buff.value; // This is a multiplier
        if (buff.id === 'melee_atk_boost') bonuses.melee_atk += buff.value; // Melee only
        if (buff.id === 'matk_boost') bonuses.matk += buff.value; // This is a multiplier
        if (buff.id === 'crit_chance_boost') bonuses.critChance += buff.value;
        if (buff.id === 'double_attack_boost') bonuses.doubleAttackChance += buff.value;
        if (buff.id === 'evasion_boost') bonuses.evasion += buff.value;
    });
  // --- Passive Skill Bonuses ---
  let critBonus = 0;
  let evasionBonus = 0;
  if (state.selectedClass === 'archer' || state.selectedClass === 'assassin') {
      critBonus += 10;
  }
    // --- Equipment ATK/DEF ---
    const equipAtk = (wep ? (wep.atk || 0) + (wep.enchantBonus || 0) : 0);
    const equipDef = (arm ? (arm.def || 0) + (arm.enchantBonus || 0) : 0);

    // --- New: Add base stats from all equipment ---
    const equipStats = { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0 };
    allEquips.forEach(eq => {
        Object.keys(equipStats).forEach(stat => { equipStats[stat] += (eq[stat] || 0); });
    });

    // --- New: Separate ATK calculations ---
    const atkMelee = (s.str * 3) + equipAtk;
    const atkRanged = (s.dex * 3) + equipAtk;

    // --- Primary ATK for damage functions ---
    const primaryAtk = (classInfo.type === 'melee') ? atkMelee : atkRanged;

    // Apply percentage-based ATK/MATK buffs
    const finalAtkMelee = Math.floor(atkMelee * (1 + bonuses.atk + bonuses.melee_atk));
    const finalAtkRanged = Math.floor(atkRanged * (1 + bonuses.atk));
    const finalMatk = Math.floor((s.int * 3) * (1 + bonuses.matk));

    // --- Final Derived Stats ---
    const derived = {
        matk: finalMatk + (equipStats.int * 3),
        atk: (classInfo.type === 'melee') ? finalAtkMelee : finalAtkRanged,
        atkMelee: finalAtkMelee + (equipStats.str * 3),
        atkRanged: finalAtkRanged + (equipStats.dex * 3),
        def: ((s.vit + equipStats.vit) * 3) + equipDef,
        maxHp: 100 + ((s.vit + equipStats.vit) * 10),
        maxMp: 50 + ((s.int + equipStats.int) * 3),
        hpRegen: (s.vit + equipStats.vit) * 0.5,
        mpRegen: (s.int + equipStats.int) * 1,
        critChance: ((s.luk + equipStats.luk) * 0.3) + critBonus + bonuses.critChance,
        doubleAttackChance: (s.agi + equipStats.agi) * 0.2,
        skillDoubleCastChance: (s.agi + equipStats.agi) * 0.2, // New: Chance to double cast skills based on AGI
        evasion: ((s.agi + equipStats.agi) * 0.5) + (state.selectedClass === 'assassin' ? 10 : 0),
        enchantSuccessBonus: (s.luk + equipStats.luk) * 0.1, // 0.1% per LUK point
        cooldownReduction: Math.floor((s.dex + equipStats.dex) / 3), // -1 second per 3 DEX
        bonuses: {
            atk: Math.floor(primaryAtk * (bonuses.atk + (classInfo.type === 'melee' ? bonuses.melee_atk : 0))),
            matk: Math.floor((s.int * 3) * bonuses.matk),
            critChance: bonuses.critChance,
            doubleAttackChance: bonuses.doubleAttackChance,
            evasion: bonuses.evasion,
        }
    };

    return derived;
}

function regeneratePlayerStats() {
    if (!player || player.hp <= 0) return; // Don't regen if dead or not in game

    const derived = calculateDerivedStats();

    if (player.hp < player.maxHp) {
        let regen = derived.hpRegen;
        const regenBuff = state.buffs.find(b => b.id === 'hp_regen_boost');
        if (regenBuff) regen += player.maxHp * regenBuff.value;

        player.hp = Math.min(player.maxHp, player.hp + (derived.hpRegen * 5));
    }
    if (player.mp < player.maxMp) {
        player.mp = Math.min(player.maxMp, player.mp + (derived.mpRegen * 5));
    }

    // Update player object max values in case stats changed
    player.maxHp = derived.maxHp;
    player.maxMp = derived.maxMp;

    draw(); // Redraw to update HP/MP bars on the map
    renderHUD(); // Redraw HUD elements if they show HP/MP
}

function renderCharacterPanel() {
    const panel = document.getElementById('char-panel');
    if (!panel || !player) return;

    const portraitEl = document.getElementById('char-portrait');
    const nameLevelEl = document.getElementById('char-name-level');
    const hpBar = document.querySelector('#char-hp-bar');
    const mpBar = document.querySelector('#char-mp-bar');
    const expBar = document.querySelector('#char-exp-bar');

    // Update Image
    const lobbyHeroImgSrc = LOBBY_HERO_IMAGES[state.selectedClass];
    if (lobbyHeroImgSrc) {
        portraitEl.innerHTML = `<img src="${lobbyHeroImgSrc}" alt="${CLASSES[state.selectedClass].name}" style="width:100%;height:100%;object-fit:contain;">`;
    }
    // Update Name and Level
    nameLevelEl.innerHTML = `<div class="char-name-display">${state.name}</div><div class="char-level-display">Lv.${state.level}</div>`;

    // Update Bars
    hpBar.style.setProperty('--percent', `${Math.max(0, (player.hp / player.maxHp) * 100)}%`);
    hpBar.innerHTML = `<div class="char-bar-text">${Math.floor(player.hp)} / ${Math.floor(player.maxHp)}</div>`;

    mpBar.style.setProperty('--percent', `${Math.max(0, (player.mp / player.maxMp) * 100)}%`);
    mpBar.innerHTML = `<div class="char-bar-text">${Math.floor(player.mp)} / ${Math.floor(player.maxMp)}</div>`;

    // Update EXP bar
    if (expBar) {
        const expPercent = state.expToNext > 0 ? (state.exp / state.expToNext) * 100 : 0;
        expBar.style.setProperty('--percent', `${Math.min(100, expPercent)}%`);
    }
}

function showCharacterDetailsModal() {
    const modal = document.getElementById('char-details-modal');
    if (!modal) return;

    const content = document.getElementById('char-details-content');
    const derived = calculateDerivedStats();

    const formatEquipBonus = (bonus) => bonus > 0 ? ` <span style="color: var(--accent);">(+${bonus})</span>` : '';
    const formatBuffBonus = (bonus) => bonus > 0 ? ` <span style="color: var(--accent2);">(+${bonus})</span>` : '';
    const formatPercent = (val, bonus) => `${val.toFixed(1)}%${bonus > 0 ? ` <span style="color: var(--accent2);">(+${bonus.toFixed(1)}%)</span>` : ''}`;

    content.innerHTML = `
        <div class="details-grid">
            <div class="detail-item">
                <span class="detail-label">พลังชีวิต (HP)</span>
                <span class="detail-value" style="color: #6ee7b7;">${Math.floor(player.hp)} / ${derived.maxHp}${formatEquipBonus(derived.bonuses.hpFromEquip)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">พลังเวท (MP)</span>
                <span class="detail-value" style="color: #60a5fa;">${Math.floor(player.mp)} / ${derived.maxMp}${formatEquipBonus(derived.bonuses.mpFromEquip)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">พลังโจมตี (ใกล้)</span>
                <span class="detail-value">${derived.atkMelee}${formatBuffBonus(derived.bonuses.atk)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">พลังโจมตีเวท (MATK)</span>
                <span class="detail-value">${derived.matk}${formatBuffBonus(derived.bonuses.matk)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">พลังโจมตี (ไกล)</span>
                <span class="detail-value">${derived.atkRanged}${CLASSES[state.selectedClass].type === 'ranged' ? formatBuffBonus(derived.bonuses.atk) : ''}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">พลังป้องกัน (DEF)</span>
                <span class="detail-value">${derived.def}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">ฟื้นฟู HP/5วินาที</span>
                <span class="detail-value">${derived.hpRegen.toFixed(1)}</span> 
            </div>
            <div class="detail-item">
                <span class="detail-label">ฟื้นฟู MP/5วินาที</span>
                <span class="detail-value">${derived.mpRegen}</span> 
            </div>
            <div class="detail-item">
                <span class="detail-label">โอกาสคริติคอล</span>
                <span class="detail-value">${formatPercent(derived.critChance, derived.bonuses.critChance)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">โอกาสโจมตีเบิ้ล,สกิล</span>
                <span class="detail-value">${formatPercent(derived.doubleAttackChance, derived.bonuses.doubleAttackChance)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">โอกาสหลบหลีก</span>
                <span class="detail-value">${formatPercent(derived.evasion, derived.bonuses.evasion)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">ลดคูลดาวน์สกิล</span>
                <span class="detail-value">-${derived.cooldownReduction} วินาที</span>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
}

function calculateDerivedStats() {
    const s = state.stats;
    const classInfo = CLASSES[state.selectedClass];
    const wep = state.equipped.weapon;
    const arm = state.equipped.armor;

    // --- Buff Bonuses ---
    const bonuses = { atk: 0, melee_atk: 0, matk: 0, critChance: 0, doubleAttackChance: 0, evasion: 0, };
    state.buffs.forEach(buff => {
        if (buff.id === 'atk_boost') bonuses.atk += buff.value;
        if (buff.id === 'melee_atk_boost') bonuses.melee_atk += buff.value;
        if (buff.id === 'matk_boost') bonuses.matk += buff.value;
        if (buff.id === 'crit_chance_boost') bonuses.critChance += buff.value;
        if (buff.id === 'double_attack_boost') bonuses.doubleAttackChance += buff.value;
        if (buff.id === 'evasion_boost') bonuses.evasion += buff.value;
    });
    let critBonus = 0;
    if (state.selectedClass === 'archer' || state.selectedClass === 'thief') { critBonus += 10; }
    const equipAtk = (wep ? (wep.atk || 0) + (wep.enchantBonus || 0) : 0);
    const equipDef = (arm ? (arm.def || 0) + (arm.enchantBonus || 0) : 0);
    const atkMelee = (s.str * 3) + equipAtk;
    const atkRanged = (s.dex * 3) + equipAtk;
    const primaryAtk = (classInfo.type === 'melee') ? atkMelee : atkRanged;
    const finalAtkMelee = Math.floor(atkMelee * (1 + bonuses.atk + bonuses.melee_atk));
    const finalAtkRanged = Math.floor(atkRanged * (1 + bonuses.atk));
    const finalMatk = Math.floor((s.int * 3) * (1 + bonuses.matk));
    const derived = {
        matk: finalMatk, atk: (classInfo.type === 'melee') ? finalAtkMelee : finalAtkRanged, atkMelee: finalAtkMelee, atkRanged: finalAtkRanged, def: (s.vit * 3) + equipDef, maxHp: 100 + (s.vit * 10), maxMp: 50 + (s.int * 3), hpRegen: s.vit * 0.5, mpRegen: s.int * 1, critChance: (s.luk * 0.3) + critBonus + bonuses.critChance, doubleAttackChance: s.agi * 0.2, skillDoubleCastChance: s.agi * 0.2, evasion: (s.agi * 0.5) + (state.selectedClass === 'assassin' ? 10 : 0), enchantSuccessBonus: s.luk * 0.1, cooldownReduction: Math.floor(s.dex / 3), bonuses: { atk: Math.floor(primaryAtk * (bonuses.atk + (classInfo.type === 'melee' ? bonuses.melee_atk : 0))), matk: Math.floor((s.int * 3) * bonuses.matk), critChance: bonuses.critChance, doubleAttackChance: bonuses.doubleAttackChance, evasion: bonuses.evasion, hpFromEquip: 0, mpFromEquip: 0, }
    };
    return derived;
}
// --- New: VFX Animation Loop ---
function vfxLoop() {
    if (!gameScreen.classList.contains('active')) {
        // Stop the loop if we're not in the game screen
        return;
    }

    vfxCtx.clearRect(0, 0, vfxCanvas.width, vfxCanvas.height);

    try {
        const now = Date.now();
        floatingTexts = floatingTexts.filter(ft => {
            const elapsed = now - ft.startTime;
            if (elapsed >= ft.duration) return false;
 
            const progress = elapsed / ft.duration;
            const currentY = ft.y - (progress * 60); // Float up
            const alpha = 1 - Math.pow(progress, 2); // Fade out (accelerated)
 
            // --- FIX: Adjust position by camera offset ---
            const drawX = ft.x - camera.x;
            const drawY = currentY - camera.y;
 
            vfxCtx.save();
            vfxCtx.globalAlpha = alpha;
            vfxCtx.font = ft.font;
            vfxCtx.fillStyle = ft.color;
            vfxCtx.shadowColor = 'rgba(0,0,0,1)';
            vfxCtx.shadowBlur = 8;
            vfxCtx.textAlign = 'center';
 
            // Add colored stroke for better visibility
            vfxCtx.strokeStyle = ft.color;
            vfxCtx.lineWidth = 4;
            vfxCtx.lineJoin = 'round';
            vfxCtx.strokeText(ft.text, drawX, drawY);
            vfxCtx.fillText(ft.text, drawX, drawY);
 
            if (ft.critText) {
                vfxCtx.font = 'bold 14px sans-serif';
                vfxCtx.fillStyle = ft.color;
                vfxCtx.fillText(ft.critText, drawX, drawY - 18);
            }
 
            vfxCtx.restore();
            return true;
        });
    } catch (e) { /* ignore render errors */ }

    requestAnimationFrame(vfxLoop);
}

function addFloatingText(text, x, y, type = 'default') {
    const styles = {
        player_damage:  { color: '#ffffff', font: 'bold 22px sans-serif' },
        player_double:  { color: '#ffffff', font: 'bold 26px sans-serif', text: `${text}!!` },
        player_crit:    { color: '#fde047', font: 'bold 34px sans-serif', critText: 'CRITICAL!' },
        monster_damage: { color: '#ef4444', font: 'bold 20px sans-serif' },
        skill_damage:   { color: '#a78bfa', font: 'bold 24px sans-serif' },
        heal:           { color: '#6ee7b7', font: 'bold 22px sans-serif' },
        default:        { color: '#cccccc', font: '18px sans-serif' }
    };

    const style = styles[type] || styles.default;

    const ft = {
        text: style.text || text,
        x: x,
        y: y,
        startTime: Date.now(),
        duration: 1500, // 1.5 seconds
        color: style.color,
        font: style.font,
        critText: style.critText || null
    };

    floatingTexts.push(ft);

    // Limit the number of floating texts to prevent performance issues
    if (floatingTexts.length > 30) {
        floatingTexts.shift();
    }
}
function showLevelUpAnimation() {
    const container = document.getElementById('vfx-container');
    if (!container) return;

    const vfx = document.createElement('div');
    vfx.className = 'level-up-vfx';
    vfx.textContent = 'LEVEL UP!';

    container.appendChild(vfx);

    // Trigger animation
    requestAnimationFrame(() => {
        vfx.style.opacity = '1';
        vfx.style.transform = 'translate(-50%, -50%) scale(1.2) translateY(-100px)';
    });

    setTimeout(() => { vfx.remove(); }, 1500); // Remove after animation
}

function canEnterMap(id){ if(id===3 && state.level<30) return false; if(id===4 && state.level<60) return false; if(id===5 && state.level<80) return false; return true; }

// monster movement interval
let mobMoveInterval = null;
// --- New: Improved Screen Shake State ---
let screenShake = { active: false, until: 0, startTime: 0, intensity: 4 };

function startMonsterMovement(){
  // --- New: Define movement intervals ---
  const BASE_INTERVAL = 400; // Base tick rate (e.g., 400ms)
  monsters.forEach(m => {
    m.moveCooldown = 0; // Ticks until next move // This was for map 5, now map 11. Corrected below.
    m.moveSpeed = (m.isBoss && m.mapId === 5) ? 1 : 4; // Boss moves every tick, others every 4 ticks (1.6s)
  });
  if(mobMoveInterval) clearInterval(mobMoveInterval);
  mobMoveInterval = setInterval(()=>{
    monsters.forEach(m => {
      // --- New: Check if monster is engaged in combat ---
      if (m.engagedUntil && Date.now() < m.engagedUntil) {
        // If engaged by a recent attack, don't move randomly.
        // The monster will stand still.
        return;
      }

      // --- New: Cooldown-based movement ---
      m.moveCooldown = (m.moveCooldown || 0) - 1;
      if (m.moveCooldown > 0) {
        return; // Skip movement this tick
      }
      // Reset cooldown
      m.moveCooldown = m.moveSpeed || 2;

      // --- New: Map 5 Boss AI ---
      if (m.isBoss && m.mapId === 11) { // Changed from 12 to 11
        const pCenterX = player.x + (player.size || 1) / 2;
        const pCenterY = player.y + (player.size || 1) / 2;
        const mCenterX = m.x + (m.size || 1) / 2;
        const mCenterY = m.y + (m.size || 1) / 2;

        const dx = Math.sign(pCenterX - mCenterX);
        const dy = Math.sign(pCenterY - mCenterY); // Corrected from dx to dy

        // --- FIX: Use hypot for distance check to match player's check ---
        const dist = Math.hypot(pCenterX - mCenterX, pCenterY - mCenterY);
        const adjacencyRange = 1.5; // Stop moving when adjacent

        if (dist > adjacencyRange) {
            const nx = m.x + dx;
            const ny = m.y + dy;
            if (!isOccupied(nx, ny, false, m.id)) {
                m.x = nx; m.y = ny;
                // --- New: Trigger improved screen shake when boss moves ---
                screenShake.active = true;
                screenShake.startTime = Date.now(); screenShake.until = screenShake.startTime + 400; // Shake for 400ms
            }
        }
        // --- NEW: Check for engagement after boss moves ---
        const newDist = Math.hypot(pCenterX - (m.x + (m.size || 1) / 2), pCenterY - (m.y + (m.size || 1) / 2));
        const bossAttackRange = 3;
        if (!state.bossFightActive && newDist <= bossAttackRange) { // This is fine
            state.bossFightActive = true;
            log('คุณถูกล็อกแล้ว! ไม่สามารถหนีจากการต่อสู้กับบอสได้');
            draw(); // Redraw to update UI state if needed
        }
      } else if(!m.isBoss && !m.isDummy){ // Original random movement for other mobs
        if(Math.random()<0.6){ const nx = Math.max(1, Math.min(MAP_W-2, m.x + rand(-1,1))); const ny = Math.max(1, Math.min(MAP_H-2, m.y + rand(-1,1))); if(!isOccupied(nx,ny, false, m.id)) { m.x = nx; m.y = ny; } }
      } }); draw(); }, BASE_INTERVAL);
}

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

    const boss = monsters.find(m => m.isBoss && m.mapId === 11); // Changed from 12 to 11

    if (state.mapId === 11 && boss) { // Changed from 12 to 11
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

function renderMinimap() {
    if (!minimapCtx) return;

    const container = document.getElementById('minimap-container');
    const isSmallScreen = window.innerWidth <= 820;
    const size = isSmallScreen ? 120 : 150; // ทำให้แผนที่เล็กลงบนจอเล็ก

    if (minimapCanvas.width !== size) {
        minimapCanvas.width = size;
        minimapCanvas.height = size;
        container.style.width = `${size}px`;
        container.style.height = `${size}px`;
    }

    const scaleX = size / MAP_W;
    const scaleY = size / MAP_H;

    // Background
    minimapCtx.fillStyle = 'rgba(11, 22, 34, 0.9)';
    minimapCtx.fillRect(0, 0, size, size);

    // Draw NPCs (Blue)
    minimapCtx.fillStyle = '#60a5fa';
    npcs.forEach(n => {
        minimapCtx.fillRect(n.x * scaleX, n.y * scaleY, 2 * scaleX, 2 * scaleY);
    });

    // Draw Monsters with different symbols
    monsters.forEach(m => {
        const dotSizeX = 2 * scaleX;
        const dotSizeY = 2 * scaleY;
        const x = m.x * scaleX;
        const y = m.y * scaleY;

        if (m.isBoss) {
            // Boss: Purple Skull
            minimapCtx.fillStyle = '#a78bfa'; // Purple
            minimapCtx.font = `${Math.max(12, 4 * scaleX)}px sans-serif`;
            minimapCtx.textAlign = 'center';
            minimapCtx.fillText('💀', x + dotSizeX, y + dotSizeY);
        } else if (m.isMini) {
            // Miniboss: Orange Star
            minimapCtx.fillStyle = '#f59e0b'; // Orange/Gold
            minimapCtx.font = `${Math.max(10, 3 * scaleX)}px sans-serif`;
            minimapCtx.textAlign = 'center';
            minimapCtx.fillText('😈', x + dotSizeX, y + dotSizeY);
        } else {
            // Regular Monster: Red dot
            minimapCtx.fillStyle = '#ef4444';
            minimapCtx.fillRect(x, y, dotSizeX, dotSizeY);
        }
    });
    minimapCtx.textAlign = 'start'; // Reset alignment

    // Draw Player (Green)
    if (player) {
        minimapCtx.fillStyle = '#6ee7b7';
        minimapCtx.fillRect(player.x * scaleX, player.y * scaleY, 2 * scaleX, 2 * scaleY);
    }

    // --- New: Draw Camera Viewport ---
    if (camera && TILE > 0) {
        // Convert camera pixel coordinates and canvas dimensions to tile coordinates
        const cameraTileX = camera.x / TILE;
        const cameraTileY = camera.y / TILE;
        const viewportTileW = canvas.width / TILE;
        const viewportTileH = canvas.height / TILE;

        minimapCtx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        minimapCtx.lineWidth = 1;
        minimapCtx.strokeRect(cameraTileX * scaleX, cameraTileY * scaleY, viewportTileW * scaleX, viewportTileH * scaleY);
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
    if (logToggleBtn && logEl && !logToggleBtn.dataset.listenerAttached) {
        logToggleBtn.addEventListener('click', () => {
            uiSettings.logCollapsed = !uiSettings.logCollapsed;
            logEl.classList.toggle('log-collapsed', uiSettings.logCollapsed);
            logToggleBtn.style.transform = uiSettings.logCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
            saveState();
        });
    }
    
    // Toggle settings popup
    if (settingsFab && !settingsFab.dataset.listenerAttached) {
        settingsFab.addEventListener('click', () => settingsPopup.classList.toggle('hidden'));
        settingsFab.dataset.listenerAttached = 'true';
    }
    
    // Toggle D-Pad visibility
    if (toggleDpadBtn && !toggleDpadBtn.dataset.listenerAttached) {
        toggleDpadBtn.addEventListener('click', () => {
            uiSettings.dpad.visible = !uiSettings.dpad.visible;
            dpadCluster.style.display = uiSettings.dpad.visible ? '' : 'none';
            toggleDpadBtn.setAttribute('aria-pressed', uiSettings.dpad.visible);
            saveState();
        });
        toggleDpadBtn.dataset.listenerAttached = 'true';
    }
    
    // Toggle Skills visibility
    if (toggleSkillsBtn && !toggleSkillsBtn.dataset.listenerAttached) {
        toggleSkillsBtn.addEventListener('click', () => {
            uiSettings.skills.visible = !uiSettings.skills.visible;
            skillsCluster.style.display = uiSettings.skills.visible ? '' : 'none';
            toggleSkillsBtn.setAttribute('aria-pressed', uiSettings.skills.visible);
            saveState();
        });
        toggleSkillsBtn.dataset.listenerAttached = 'true';
    }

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
            dpad: { visible: true, x: 12, y: 'auto', bottom: 12, left: 12, top: 'auto', right: 'auto' },
            skills: { visible: true, x: 'auto', y: 'auto', bottom: 12, left: 'auto', top: 'auto', right: 12 },
            logCollapsed: uiSettings.logCollapsed, // Keep log state
            skillsCollapsed: false, // Default skills to expanded on reset
        };
        // Remove scale property from existing settings as well
        delete defaultUiSettings.dpad.scale; delete defaultUiSettings.skills.scale;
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
        element.style.display = settings.visible ? '' : 'none'; // Keep visibility toggle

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

    // --- New: Apply skill collapsed state ---
    if (skillsCluster) {
        skillsCluster.querySelector('.skill-cluster-bottom')?.classList.toggle('skills-collapsed', !!uiSettings.skillsCollapsed);
        const toggleBtn = skillsCluster.querySelector('#skill-toggle-btn');
        if (toggleBtn) toggleBtn.innerHTML = uiSettings.skillsCollapsed ? '▼' : '▲'; // Use icons
    }
    // --- End New ---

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
      // Reset buffs on game start/map change
      state.buffs = [];
      state.clones = [];
      // --- FIX: Ensure boss fight is not active on game start ---
      state.bossFightActive = false;

      fabContainer.style.display = 'flex';
  }
  log(`เข้าสู่เกม: ${state.name} (${CLASSES[state.selectedClass].name})`);
  // Render the new character panel
  renderCharacterPanel();
  renderMinimap(); // Initial render for minimap
  initMap(); 

  // Recalculate max HP/MP on game start based on current stats
  const derived = calculateDerivedStats();
  player.maxHp = derived.maxHp;
  player.maxMp = derived.maxMp;
  startMonsterMovement(); try{ AudioManager.playMusic(state.mapId || 1); }catch(e){} saveState();
}
let vfxLoopStarted = false;

// Interval to handle buff/debuff durations
setInterval(() => {
    if (gameScreen.classList.contains('active')) renderMinimap();
    const now = Date.now();
    state.buffs = state.buffs.filter(b => b.duration_type !== 'time' || b.expires > now);
}, 1000);
// call setupGameUI after definition so it's available when starting
// --- New Clone Attack Interval ---
function updateClonesAI() {
    if (state.clones.length > 0) {
        const clone = state.clones[0];
        // Check if clone should disappear
        if (clone.hitsTaken >= 4 || clone.hp <= 0) {
            state.clones = [];
            log('ร่างแยกหายไปแล้ว');
            return;
        }

        // Find the closest monster
        let closestMonster = null;
        let minDistance = Infinity;
        monsters.forEach(m => {
            if (m.isDummy) return;
            const distance = Math.hypot(m.x - clone.x, m.y - clone.y);
            if (distance < minDistance) {
                minDistance = distance;
                closestMonster = m;
            }
        });

        if (closestMonster) {
            const attackRange = 1.5; // Clone is melee
            if (minDistance <= attackRange) {
                // Attack if in range
                const damage = Math.max(1, Math.floor(clone.atk - (closestMonster.def || 0)));
                closestMonster.hp -= damage;
                addFloatingText(String(damage), (closestMonster.x + (closestMonster.size || 1) / 2) * TILE, closestMonster.y * TILE, 'skill_damage');
                log(`ร่างแยกโจมตี -${damage}`);
                if (closestMonster.hp <= 0) {
                    onMonsterDeath(closestMonster);
                    clone.targetId = null; // Find new target
                } else {
                    // Monster retaliates against the clone
                    monsterAttack(closestMonster);
                    if (state.clones.length === 0) return; // Check if clone died from retaliation
                }
            } else {
                // Move towards the target
                const dx = Math.sign(closestMonster.x - clone.x);
                const dy = Math.sign(closestMonster.y - clone.y);
                
                // Try moving horizontally first, then vertically
                let moved = false;
                if (dx !== 0 && !isOccupied(clone.x + dx, clone.y, false, clone.id)) {
                    clone.x += dx;
                    moved = true;
                } else if (dy !== 0 && !isOccupied(clone.x, clone.y + dy, false, clone.id)) {
                    clone.y += dy;
                    moved = true;
                }
            }
        }
    }
}

setInterval(updateClonesAI, 1000); // Clone AI updates every second (move or attack)

const _origStart = startGame;
startGame = function(){ 
    _origStart(); 
    setupGameUI(); 
    setupUISettingsControls(); 
    applyAndSaveUISettings(); 
    if (!vfxLoopStarted) { vfxLoop(); vfxLoopStarted = true; }
};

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
    window.addEventListener('resize', () => { 
        clearTimeout(resizeTimeout); 
        resizeTimeout = setTimeout(() => {
            if (document.getElementById('game').classList.contains('active')) { 
                resizeCanvas(); 
                applyAndSaveUISettings();
                draw(); 
            }
        }, 200); 
    });
});
