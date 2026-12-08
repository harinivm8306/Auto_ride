// Auto Rickshaw Rush — YouTube Playable
// Three.js game with YouTube Playables SDK integration.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* ---------------------------------------------------------------
 * 1. YouTube Playables SDK wrapper (safe when SDK is absent)
 * ------------------------------------------------------------- */
const yt = (typeof window !== 'undefined' && window.ytgame) ? window.ytgame : null;
const SDK = {
  inPlayables: !!(yt && yt.IN_PLAYABLES_ENV),
  firstFrameReady() { try { yt && yt.game.firstFrameReady(); } catch (e) {} },
  gameReady() { try { yt && yt.game.gameReady(); } catch (e) {} },
  async load() {
    try { if (yt) return await yt.game.loadData(); } catch (e) { SDK.warn('loadData failed: ' + e); }
    try { return localStorage.getItem('arr_save') || ''; } catch (e) { return ''; }
  },
  async save(str) {
    try { if (yt) { await yt.game.saveData(str); return; } } catch (e) { SDK.warn('saveData failed: ' + e); }
    try { localStorage.setItem('arr_save', str); } catch (e) {}
  },
  audioEnabled() { try { return yt ? yt.system.isAudioEnabled() : true; } catch (e) { return true; } },
  onAudioChange(cb) { try { yt && yt.system.onAudioEnabledChange(cb); } catch (e) {} },
  onPause(cb) { try { yt && yt.system.onPause(cb); } catch (e) {} },
  onResume(cb) { try { yt && yt.system.onResume(cb); } catch (e) {} },
  async language() { try { if (yt) return await yt.system.getLanguage(); } catch (e) {} return navigator.language || 'en'; },
  sendScore(v) { try { yt && yt.engagement.sendScore({ value: Math.floor(v) }); } catch (e) {} },
  hasRewarded() { return !!(yt && yt.ads && yt.ads.requestRewardedAd); },
  async rewarded(id) { try { return !!(await yt.ads.requestRewardedAd(id)); } catch (e) { return false; } },
  async interstitial() { try { if (yt && yt.ads && yt.ads.requestInterstitialAd) await yt.ads.requestInterstitialAd(); } catch (e) {} },
  error(msg) { try { yt && yt.health.logError(); } catch (e) {} console.error(msg); },
  warn(msg) { try { yt && yt.health.logWarning(); } catch (e) {} console.warn(msg); },
};
window.addEventListener('error', (e) => SDK.error(e.message));
window.addEventListener('unhandledrejection', (e) => SDK.error(String(e.reason)));

/* ---------------------------------------------------------------
 * 2. Text (English / Hindi / Tamil) — language comes from YouTube
 * ------------------------------------------------------------- */
const STR = {
  en: { title: 'Auto Rickshaw Rush', play: 'Play', garage: 'Garage', back: 'Back', fare: 'Fare', best: 'Best', wallet: 'Wallet',
    pickup: 'Drive into the green circle to pick up!', dropIn: 'Drop in', lost: 'Passenger left!', paid: 'Fare paid', over: 'Ride Over',
    again: 'Play Again', double: 'Watch ad: 2× Fare', doubled: 'Fare doubled!', horn: 'HORN', armor: 'Strong Body (+1 life)',
    owned: 'Owned', use: 'Use', inUse: 'In use', max: 'Max', hint: 'Swipe or ← → to change lane · Tap HORN to move cows',
    rides: 'Rides', newBest: 'New best!', levelUp: 'Level', lv: 'Lv', missions: 'Daily Missions', claim: 'Claim', done: 'Done',
    daily: 'Daily Bonus', day: 'Day', claimX2: 'Watch ad: 2×', streakInfo: 'Come back every day for bigger rewards!', unlockAt: 'Lv', newTomorrow: 'New missions tomorrow',
    howTo: 'How to Play', next: 'Next', letsGo: "Let's Go!", toPick: 'to pick up', toDrop: 'to drop off', left: 'Move left', right: 'Move right', stay: 'Stay in this lane',
    gotIn: 'Passenger in! Drive through the flower gate', tut: [
      ['👆', 'Change lanes', 'Swipe left or right, tap the ◀ ▶ buttons, or use the arrow keys.'],
      ['🧍', 'Pick up passengers', 'Look for a waving passenger with a GREEN CIRCLE. Steer into their lane and drive right into the circle.'],
      ['🌼', 'Drop them off', 'Follow the arrow to the marigold flower gate and drive through it before the timer bar runs out. Faster = bigger tip!'],
      ['🐄', 'Avoid obstacles', 'Dodge cows, buses, carts and potholes. Tap HORN to make cows in your lane move away. 3 crashes and the ride is over.']] },
  hi: { title: 'ऑटो रिक्शा रश', play: 'खेलें', garage: 'गैराज', back: 'वापस', fare: 'किराया', best: 'सर्वश्रेष्ठ', wallet: 'बटुआ',
    pickup: 'सवारी उठाने के लिए हरे घेरे में चलाएँ!', dropIn: 'उतारना', lost: 'सवारी चली गई!', paid: 'किराया मिला', over: 'सफ़र खत्म',
    again: 'फिर से खेलें', double: 'विज्ञापन देखें: 2× किराया', doubled: 'किराया दोगुना!', horn: 'हॉर्न', armor: 'मज़बूत बॉडी (+1 जान)',
    owned: 'आपका', use: 'चुनें', inUse: 'चालू', max: 'पूरा', hint: 'लेन बदलने के लिए स्वाइप करें · गाय हटाने के लिए हॉर्न',
    rides: 'सवारियाँ', newBest: 'नया रिकॉर्ड!', levelUp: 'लेवल', lv: 'लेवल', missions: 'आज के मिशन', claim: 'लें', done: 'पूरा',
    daily: 'रोज़ का इनाम', day: 'दिन', claimX2: 'विज्ञापन देखें: 2×', streakInfo: 'रोज़ आइए, बड़ा इनाम पाइए!', unlockAt: 'लेवल', newTomorrow: 'कल नए मिशन',
    howTo: 'कैसे खेलें', next: 'आगे', letsGo: 'चलो!', toPick: 'सवारी उठाने', toDrop: 'सवारी उतारने', left: 'बाएँ जाएँ', right: 'दाएँ जाएँ', stay: 'इसी लेन में रहें',
    gotIn: 'सवारी बैठ गई! फूलों के गेट से निकलें', tut: [
      ['👆', 'लेन बदलें', 'बाएँ या दाएँ स्वाइप करें, या ◀ ▶ बटन दबाएँ।'],
      ['🧍', 'सवारी उठाएँ', 'हाथ हिलाती सवारी के नीचे हरा घेरा देखें। उसकी लेन में जाएँ और घेरे के अंदर से गाड़ी चलाएँ।'],
      ['🌼', 'सवारी उतारें', 'तीर के पीछे गेंदे के फूलों वाले गेट तक जाएँ और समय खत्म होने से पहले उसमें से निकलें। जल्दी = ज़्यादा टिप!'],
      ['🐄', 'टक्कर से बचें', 'गाय, बस, ठेले और गड्ढों से बचें। गाय हटाने के लिए हॉर्न दबाएँ। 3 टक्कर में खेल खत्म।']] },
  ta: { title: 'ஆட்டோ ரிக்ஷா ரஷ்', play: 'விளையாடு', garage: 'கேரேஜ்', back: 'பின்', fare: 'கட்டணம்', best: 'சிறந்தது', wallet: 'பணப்பை',
    pickup: 'பயணியை ஏற்ற பச்சை வட்டத்திற்குள் ஓட்டுங்கள்!', dropIn: 'இறக்க', lost: 'பயணி போய்விட்டார்!', paid: 'கட்டணம் கிடைத்தது', over: 'பயணம் முடிந்தது',
    again: 'மீண்டும்', double: 'விளம்பரம்: 2× கட்டணம்', doubled: 'கட்டணம் இரட்டிப்பு!', horn: 'ஹாரன்', armor: 'வலுவான உடல் (+1 உயிர்)',
    owned: 'உங்களுடையது', use: 'தேர்வு', inUse: 'பயன்பாட்டில்', max: 'முழு', hint: 'லேன் மாற ஸ்வைப் செய்யவும் · மாடுகளை நகர்த்த ஹாரன்',
    rides: 'பயணங்கள்', newBest: 'புதிய சாதனை!', levelUp: 'நிலை', lv: 'நிலை', missions: 'இன்றைய பணிகள்', claim: 'பெறு', done: 'முடிந்தது',
    daily: 'தினசரி பரிசு', day: 'நாள்', claimX2: 'விளம்பரம்: 2×', streakInfo: 'தினமும் வந்து பெரிய பரிசு பெறுங்கள்!', unlockAt: 'நிலை', newTomorrow: 'நாளை புதிய பணிகள்',
    howTo: 'எப்படி விளையாடுவது', next: 'அடுத்து', letsGo: 'போகலாம்!', toPick: 'ஏற்ற', toDrop: 'இறக்க', left: 'இடது செல்', right: 'வலது செல்', stay: 'இந்த லேனில் இரு',
    gotIn: 'பயணி ஏறினார்! மலர் வாயில் வழியே செல்லுங்கள்', tut: [
      ['👆', 'லேன் மாற்று', 'இடது அல்லது வலது ஸ்வைப் செய்யவும், அல்லது ◀ ▶ பொத்தான்களை அழுத்தவும்.'],
      ['🧍', 'பயணியை ஏற்று', 'கை அசைக்கும் பயணியின் கீழ் பச்சை வட்டத்தைப் பாருங்கள். அவர் லேனுக்குச் சென்று வட்டத்திற்குள் ஓட்டுங்கள்.'],
      ['🌼', 'பயணியை இறக்கு', 'அம்புக்குறியைப் பின்தொடர்ந்து சாமந்திப்பூ வாயில் வழியே, நேரம் முடிவதற்குள் செல்லுங்கள்.'],
      ['🐄', 'தடைகளைத் தவிர்', 'மாடுகள், பேருந்துகள், வண்டிகள், குழிகளைத் தவிருங்கள். மாடுகளை நகர்த்த ஹாரன். 3 மோதல்களில் முடிவு.']] },
};
let T = STR.en;

/* ---------------------------------------------------------------
 * 3. Save data
 * ------------------------------------------------------------- */
const SKINS = [
  { id: 'delhi', name: 'Delhi Green', body: 0x1f8f3a, roof: 0xf2c200, price: 0, lvl: 1 },
  { id: 'mumbai', name: 'Mumbai Classic', body: 0x111111, roof: 0xf2c200, price: 300, lvl: 2 },
  { id: 'chennai', name: 'Chennai Yellow', body: 0xf2c200, roof: 0x222222, price: 600, lvl: 4 },
  { id: 'pink', name: 'Pink Auto', body: 0xe84c8b, roof: 0xffffff, price: 1000, lvl: 6 },
  { id: 'electric', name: 'E-Auto Blue', body: 0x1e6fd9, roof: 0xe8f4ff, price: 1600, lvl: 8 },
  { id: 'royal', name: 'Royal Purple', body: 0x5b2a86, roof: 0xffd700, price: 2500, lvl: 12 },
  { id: 'diwali', name: 'Diwali Gold', body: 0xd4a017, roof: 0xc0392b, price: 4000, lvl: 16 },
  { id: 'chrome', name: 'Chrome King', body: 0xc0c0c8, roof: 0x111111, price: 7000, lvl: 22 },
];
const ARMOR_COST = [400, 900, 1800];
const save = {
  wallet: 0, best: 0, rides: 0, owned: ['delhi'], skin: 'delhi', armor: 0,
  xp: 0, level: 1,                       // driver level
  tutorialDone: false,
  streak: 0, lastLogin: '',              // daily bonus
  mDate: '', missions: [],               // daily missions
};
async function loadSave() {
  try { const s = await SDK.load(); if (s) Object.assign(save, JSON.parse(s)); } catch (e) { SDK.warn('bad save'); }
}
function writeSave() { SDK.save(JSON.stringify(save)); }

/* ---------------------------------------------------------------
 * 3b. Long-term systems: driver level, daily bonus, daily missions
 * ------------------------------------------------------------- */
const xpNeeded = (lvl) => 100 + (lvl - 1) * 60;
function addXp(amount) {
  save.xp += Math.round(amount);
  let leveled = false;
  while (save.xp >= xpNeeded(save.level)) {
    save.xp -= xpNeeded(save.level); save.level++; leveled = true;
    const reward = 100 * save.level; save.wallet += reward;
    const unlock = SKINS.find((s) => s.lvl === save.level);
    levelUps.push({ level: save.level, reward, unlock: unlock ? unlock.name : '' });
  }
  return leveled;
}
const levelUps = []; // shown after a run

// Local calendar day, e.g. "2026-12-08"
function dayKey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }

const DAILY = [ // 7-day streak rewards
  { cash: 50 }, { cash: 100 }, { cash: 150 }, { cash: 200, xp: 50 }, { cash: 300 }, { cash: 400, xp: 100 }, { cash: 1000, xp: 250 },
];
let dailyPending = null; // index of reward waiting to be claimed
function checkDaily() {
  const today = dayKey();
  if (save.lastLogin === today) return;
  save.streak = save.lastLogin === yesterdayKey() ? (save.streak % 7) + 1 : 1;
  dailyPending = save.streak - 1;
}
function claimDaily(double) {
  if (dailyPending === null) return;
  const r = DAILY[dailyPending], mult = double ? 2 : 1;
  save.wallet += r.cash * mult; if (r.xp) addXp(r.xp * mult);
  save.lastLogin = dayKey(); dailyPending = null; writeSave();
}

// Daily missions: 3 picked per day from these templates (same for the whole day)
const MISSION_TYPES = [
  { id: 'rides', goals: [3, 5, 8], cash: 40, xp: 12 },    // total rides today
  { id: 'coins', goals: [60, 120, 200], cash: 1, xp: 0.4 },
  { id: 'honk', goals: [3, 6, 10], cash: 50, xp: 15 },   // cows moved with horn
  { id: 'runFare', goals: [300, 600, 1000], cash: 0.5, xp: 0.15 }, // fare in one run
  { id: 'runDist', goals: [800, 1500, 2500], cash: 0.3, xp: 0.08 }, // metres in one run
  { id: 'clean', goals: [2, 3, 4], cash: 120, xp: 30 },  // rides in one run with no crash
  { id: 'fast', goals: [2, 4, 6], cash: 80, xp: 20 },    // rides finished with >50% time left
];
const MISSION_TEXT = {
  en: { rides: 'Complete {n} rides', coins: 'Collect {n} coins', honk: 'Honk {n} cows out of the way', runFare: 'Earn ₹{n} in one run',
    runDist: 'Drive {n}m in one run', clean: 'Complete {n} rides in a run without crashing', fast: 'Finish {n} rides with over half the time left' },
  hi: { rides: '{n} सवारियाँ पूरी करें', coins: '{n} सिक्के इकट्ठा करें', honk: 'हॉर्न से {n} गायें हटाएँ', runFare: 'एक बार में ₹{n} कमाएँ',
    runDist: 'एक बार में {n}m चलाएँ', clean: 'बिना टकराए एक बार में {n} सवारियाँ', fast: 'आधे से ज़्यादा समय बचाकर {n} सवारियाँ' },
  ta: { rides: '{n} பயணங்களை முடிக்கவும்', coins: '{n} நாணயங்களை சேகரிக்கவும்', honk: 'ஹாரனால் {n} மாடுகளை நகர்த்தவும்', runFare: 'ஒரே ஓட்டத்தில் ₹{n} சம்பாதிக்கவும்',
    runDist: 'ஒரே ஓட்டத்தில் {n}m ஓட்டவும்', clean: 'மோதாமல் {n} பயணங்கள்', fast: 'பாதி நேரம் மீதமிருக்க {n} பயணங்கள்' },
};
let MT = MISSION_TEXT.en;
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function checkMissions() {
  const today = dayKey();
  if (save.mDate === today && save.missions.length === 3) return;
  const rnd = seeded(Number(today.replace(/-/g, '')));
  const pool = MISSION_TYPES.slice(); const picks = [];
  for (let i = 0; i < 3; i++) picks.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  const tier = Math.min(2, Math.floor((save.level - 1) / 5)); // harder goals as you level up
  save.missions = picks.map((t) => {
    const goal = t.goals[tier];
    return { id: t.id, goal, p: 0, claimed: false, cash: Math.round(t.cash * goal), xp: Math.round(t.xp * goal) };
  });
  save.mDate = today;
}
function missionText(m) { return MT[m.id].replace('{n}', m.goal); }
const missionsReady = () => save.missions.filter((m) => m.p >= m.goal && !m.claimed).length;
// kind 'add': progress accumulates (today); kind 'max': best single-run value
function track(id, value, kind = 'add') {
  for (const m of save.missions) {
    if (m.id !== id || m.claimed || m.p >= m.goal) continue;
    m.p = kind === 'add' ? m.p + value : Math.max(m.p, value);
    if (m.p >= m.goal) { m.p = m.goal; if (G.state === 'play') toast('✅ ' + missionText(m), 'good'); }
  }
}
function claimMission(i) {
  const m = save.missions[i]; if (!m || m.claimed || m.p < m.goal) return;
  m.claimed = true; save.wallet += m.cash; addXp(m.xp); writeSave();
}

/* ---------------------------------------------------------------
 * 4. Audio — synthesized with WebAudio (no audio files to download)
 * ------------------------------------------------------------- */
const Audio = {
  ctx: null, master: null, engine: null, engineGain: null, ytOn: SDK.audioEnabled(), paused: false,
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.engine = this.ctx.createOscillator(); this.engine.type = 'sawtooth'; this.engine.frequency.value = 55;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
      this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
      this.engine.connect(f); f.connect(this.engineGain); this.engineGain.connect(this.master); this.engine.start();
      this.apply();
    } catch (e) { SDK.warn('audio init failed'); }
  },
  apply() {
    if (!this.ctx) return;
    this.master.gain.value = (this.ytOn && !this.paused) ? 0.5 : 0;
    if (this.paused) this.ctx.suspend().catch(() => {}); else this.ctx.resume().catch(() => {});
  },
  setEngine(on, speed) {
    if (!this.ctx) return;
    this.engineGain.gain.setTargetAtTime(on ? 0.06 : 0, this.ctx.currentTime, 0.1);
    this.engine.frequency.setTargetAtTime(45 + speed * 2.2, this.ctx.currentTime, 0.2);
  },
  tone(freq, dur, type = 'square', vol = 0.2, slide = 0) {
    if (!this.ctx || !this.ytOn || this.paused) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  horn() { this.tone(420, 0.18, 'square', 0.15); setTimeout(() => this.tone(380, 0.22, 'square', 0.15), 120); },
  coin() { this.tone(988, 0.08, 'square', 0.1); setTimeout(() => this.tone(1318, 0.12, 'square', 0.1), 60); },
  crash() { this.tone(160, 0.4, 'sawtooth', 0.3, -120); },
  pickup() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, 'triangle', 0.2), i * 80)); },
  paid() { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, 'triangle', 0.2), i * 70)); },
  fail() { this.tone(300, 0.35, 'triangle', 0.2, -150); },
};
SDK.onAudioChange((on) => { Audio.ytOn = on; Audio.apply(); });

/* ---------------------------------------------------------------
 * 5. Three.js setup — realistic lighting, shadows, sky, reflections
 * ------------------------------------------------------------- */
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const QUALITY = { pixelRatio: IS_MOBILE ? 1.5 : 2, shadowSize: IS_MOBILE ? 1024 : 2048 };
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY.pixelRatio));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
const HORIZON = 0xf3c6a0;
scene.fog = new THREE.Fog(HORIZON, 45, 150);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);

// Image-based lighting: soft reflections on paint, glass, chrome
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;
pmrem.dispose();

// Golden-hour sun + sky fill
scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x7a5a3c, 0.9));
const sun = new THREE.DirectionalLight(0xffdcb0, 3.0);
const SUN_DIR = new THREE.Vector3(-0.55, 0.62, 0.35).normalize();
sun.position.copy(SUN_DIR).multiplyScalar(60).add(new THREE.Vector3(0, 0, -20));
sun.target.position.set(0, 0, -20);
sun.castShadow = true;
sun.shadow.mapSize.set(QUALITY.shadowSize, QUALITY.shadowSize);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 45, bottom: -35, near: 1, far: 160 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// Sky dome with gradient + sun glow
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: SUN_DIR } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vDir; uniform vec3 sunDir;
    void main(){
      float h = clamp(vDir.y, 0.0, 1.0);
      vec3 horizon = vec3(0.95, 0.78, 0.63), mid = vec3(0.98, 0.72, 0.52), zenith = vec3(0.36, 0.56, 0.85);
      vec3 col = mix(horizon, zenith, pow(h, 0.55));
      col = mix(col, mid, smoothstep(0.25, 0.0, h) * 0.35);
      float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
      col += vec3(1.0, 0.75, 0.45) * pow(s, 24.0) * 0.55 + vec3(1.0, 0.95, 0.8) * pow(s, 400.0);
      gl_FragColor = vec4(col, 1.0);
    }`,
}));
sky.renderOrder = -1;
scene.add(sky);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 72 : 60;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// Auto quality: if the device struggles, drop shadows & resolution
const perf = { frames: 0, time: 0, checked: /[?&]test\b/.test(location.search) };
function perfCheck(dt) {
  if (perf.checked || G.state !== 'play') return;
  perf.frames++; perf.time += dt;
  if (perf.time > 3) {
    perf.checked = true;
    const fps = perf.frames / perf.time;
    if (fps < 38) { sun.castShadow = false; renderer.setPixelRatio(1); resize(); SDK.warn('low fps ' + fps.toFixed(0) + ' → low quality'); }
  }
}

/* ---------------------------------------------------------------
 * 6. Procedural textures & cached materials/geometry
 * ------------------------------------------------------------- */
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const GEO = {}, MAT = {};
const geo = (key, make) => GEO[key] || (GEO[key] = make());
function mat(c, opts = {}) {
  const key = c + JSON.stringify(opts);
  return MAT[key] || (MAT[key] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...opts }));
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const SPH = new THREE.SphereGeometry(0.5, 16, 12);
function mesh(g, m, parent, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz);
  o.castShadow = true; o.receiveShadow = true; if (parent) parent.add(o); return o;
}
const box = (c, sx, sy, sz, x, y, z, parent, opts) => mesh(BOX, typeof c === 'number' ? mat(c, opts) : c, parent, x, y, z, sx, sy, sz);

function canvasTex(w, h, draw, repeat = [1, 1], color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = MAX_ANISO;
  return t;
}
function speckle(g, w, h, n, lo, hi, size = 2) {
  for (let i = 0; i < n; i++) { const v = Math.floor(rand(lo, hi)); g.fillStyle = `rgb(${v},${v},${v})`; g.globalAlpha = rand(0.15, 0.6); g.fillRect(Math.random() * w, Math.random() * h, size, size); }
  g.globalAlpha = 1;
}
function blotch(g, x, y, r, rgba) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Asphalt: speckled, patched, cracked, oil-stained
const asphaltDraw = (g, w, h) => {
  g.fillStyle = '#48474a'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 26000, 20, 140, 2);
  for (let i = 0; i < 10; i++) blotch(g, rand(0, w), rand(0, h), rand(30, 90), `rgba(${pick(['30,30,32', '80,78,75', '25,25,25'])},0.35)`);
  for (let i = 0; i < 3; i++) { // irregular patch repairs
    g.fillStyle = 'rgba(38,38,40,0.28)'; g.beginPath(); const cx = rand(0, w), cy = rand(0, h), r = rand(25, 60);
    for (let a = 0; a < Math.PI * 2; a += 0.5) { const rr = r * rand(0.7, 1.2); g.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } g.fill(); }
  g.strokeStyle = 'rgba(15,15,15,0.7)'; g.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) { let x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += rand(-12, 12); y += rand(-14, 14); g.lineTo(x, y); } g.stroke(); }
};
const TEX = {};
TEX.asphalt = canvasTex(512, 512, asphaltDraw, [1.2, 40]);
TEX.asphaltBump = canvasTex(512, 512, asphaltDraw, [1.2, 40], false);
TEX.paver = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9d8f7d'; g.fillRect(0, 0, w, h);
  const bw = 64, bh = 32;
  for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) {
    const v = Math.floor(rand(-18, 18)); g.fillStyle = `rgb(${165 + v},${150 + v},${130 + v})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
  }
  speckle(g, w, h, 5000, 60, 200, 2);
  for (let i = 0; i < 6; i++) blotch(g, rand(0, w), rand(0, h), rand(20, 50), 'rgba(60,45,30,0.3)');
}, [2, 200]);
TEX.dirt = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b08d64'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, 70, 210, 2);
  for (let i = 0; i < 12; i++) blotch(g, rand(0, w), rand(0, h), rand(20, 60), 'rgba(90,65,40,0.35)');
}, [40, 80]);
const stripe = (vertical) => canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#f2c200'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b';
  vertical ? g.fillRect(0, 0, w, h / 2) : g.fillRect(0, 0, w / 2, h);
  speckle(g, w, h, 400, 40, 120, 2);
});
TEX.kerbSide = stripe(false); TEX.kerbSide.repeat.set(200, 1);
TEX.kerbTop = stripe(true); TEX.kerbTop.repeat.set(1, 200);

// Building facades: one "bay" = 3m × 3m with a window, varied styles
const WALLS = ['#e8b77a', '#d98c6b', '#9fc48e', '#8fb3d9', '#efd37a', '#c995b8', '#f0c9a5', '#b5a9d6', '#88b9b4', '#e9e2d3'];
function facadeTex(wall, style) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 3000, 80, 255, 2);
    const grime = g.createLinearGradient(0, 0, 0, h); grime.addColorStop(0, 'rgba(0,0,0,0)'); grime.addColorStop(1, 'rgba(60,40,20,0.25)');
    g.fillStyle = grime; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { const x = rand(0, w); g.fillStyle = 'rgba(70,50,30,0.12)'; g.fillRect(x, rand(100, 180), rand(4, 10), rand(40, 90)); } // rain streaks
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, w, 10); // floor slab line
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 10, w, 3);
    const wx = 58, wy = 60, ww = 140, wh = 120;
    g.fillStyle = '#efe9dc'; g.fillRect(wx - 8, wy - 8, ww + 16, wh + 16); // frame
    const glass = g.createLinearGradient(wx, wy, wx + ww, wy + wh); glass.addColorStop(0, '#5d7d99'); glass.addColorStop(0.5, '#2a3b4c'); glass.addColorStop(1, '#4d6f8e');
    g.fillStyle = glass; g.fillRect(wx, wy, ww, wh);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(wx, wy + wh * 0.7); g.lineTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.7, wy); g.lineTo(wx, wy + wh); g.fill();
    g.fillStyle = '#efe9dc'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + wh / 2 - 3, ww, 6);
    if (style % 3 === 0) { g.strokeStyle = '#333'; g.lineWidth = 3; for (let x = wx + 12; x < wx + ww; x += 16) { g.beginPath(); g.moveTo(x, wy); g.lineTo(x, wy + wh); g.stroke(); } } // grill
    if (style % 3 === 1) { g.fillStyle = '#d8d8d4'; g.fillRect(wx + ww - 60, wy + wh + 14, 64, 34); g.fillStyle = '#9a9a96'; for (let i = 0; i < 6; i++) g.fillRect(wx + ww - 56 + i * 10, wy + wh + 20, 5, 22); } // AC unit
    if (style % 3 === 2) { g.fillStyle = '#555'; g.fillRect(0, wy + wh + 10, w, 6); for (let x = 4; x < w; x += 14) g.fillRect(x, wy + wh + 10, 4, 46); g.fillRect(0, wy + wh + 52, w, 5); } // balcony rail
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(wx - 10, wy - 16, ww + 20, 8); // chajja shade
  }, [1, 1]);
}
const FACADES = WALLS.map((w, i) => facadeTex(w, i));
const SHOP_NAMES = ['SHARMA SWEETS', 'CHAI POINT', 'MEDICAL STORE', 'KIRANA STORE', 'MOBILE REPAIR', 'AGARWAL TRADERS', 'PHOTO STUDIO', 'JAIN HARDWARE', 'TAILOR', 'BIRYANI HOUSE', 'SAREE CENTRE', 'STATIONERY', 'GUPTA ELECTRICALS', 'FRESH JUICE', 'SRI GANESH STORES', 'PAAN SHOP'];
const SIGN_BG = ['#c62828', '#1565c0', '#2e7d32', '#f9a825', '#6a1b9a', '#ef6c00', '#00838f', '#ad1457'];
function signTex() {
  const bg = pick(SIGN_BG), name = pick(SHOP_NAMES);
  return canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, 0, w, h * 0.45);
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = bg === '#f9a825' ? '#1a1a1a' : '#fff'; g.font = 'bold 50px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, w / 2, h / 2 + 3, w - 40);
    g.font = 'bold 15px Arial'; g.fillText('☎ 98' + Math.floor(rand(10000000, 99999999)), w - 90, h - 16);
  });
}
const SIGNS = Array.from({ length: 14 }, signTex);
const shopTex = (open) => canvasTex(256, 128, (g, w, h) => {
  if (open) {
    g.fillStyle = '#2a2018'; g.fillRect(0, 0, w, h);
    for (let s = 0; s < 3; s++) { g.fillStyle = '#5a4030'; g.fillRect(10, 20 + s * 36, w - 20, 5);
      for (let x = 14; x < w - 20; x += rand(10, 20)) { g.fillStyle = pick(['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#f5f5f5', '#8e24aa']); const hh = rand(12, 28); g.fillRect(x, 20 + s * 36 - hh, rand(6, 14), hh); } }
    blotch(g, w / 2, 20, 120, 'rgba(255,220,150,0.35)'); // tube light glow
  } else {
    g.fillStyle = '#8a8d90'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { g.fillStyle = y % 12 ? '#9ea1a4' : '#6f7275'; g.fillRect(0, y, w, 3); }
    speckle(g, w, h, 1500, 50, 160, 2); g.fillStyle = '#4a4d50'; g.fillRect(w / 2 - 20, h - 10, 40, 6);
  }
});
const SHOPS = [shopTex(true), shopTex(true), shopTex(true), shopTex(false)];
const plateTex = canvasTex(128, 40, (g, w, h) => {
  g.fillStyle = '#f2f2ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
  g.fillStyle = '#111'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DL 1R 4521', w / 2, h / 2 + 1);
});
const coinFace = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 64); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#d4a017');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8860b'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 54, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#9a6b00'; g.font = 'bold 72px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₹', w / 2, h / 2 + 4);
});

// Shared realistic materials
const M = {
  tyre: mat(0x1c1c1c, { roughness: 0.9 }),
  chrome: mat(0xdddddd, { roughness: 0.18, metalness: 1 }),
  steel: mat(0x777a7e, { roughness: 0.45, metalness: 0.8 }),
  rubber: mat(0x222222, { roughness: 0.85 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x9fc4dd, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.5 }),
  darkGlass: mat(0x1f2d3a, { roughness: 0.08, metalness: 0.3 }),
  headlight: new THREE.MeshStandardMaterial({ color: 0xfffbe6, emissive: 0xfff2b0, emissiveIntensity: 1.6 }),
  tail: new THREE.MeshStandardMaterial({ color: 0xaa0000, emissive: 0xff2200, emissiveIntensity: 0.9 }),
  skin: mat(0xb07850, { roughness: 0.7 }),
  hair: mat(0x121212, { roughness: 0.9 }),
  khaki: mat(0x8a7a52, { roughness: 0.9 }),
  seat: mat(0x2a2a2a, { roughness: 0.6 }),
  cow: mat(0xebe6dc, { roughness: 0.95 }),
  hoof: mat(0x2b2520, { roughness: 0.8 }),
  horn: mat(0xd35400, { roughness: 0.6 }),
  marigold: mat(0xff9800, { roughness: 0.8 }),
  marigold2: mat(0xffc107, { roughness: 0.8 }),
  wood: mat(0x8b5a2b, { roughness: 0.85 }),
  concrete: mat(0x9c9890, { roughness: 0.95 }),
  wire: mat(0x111111, { roughness: 0.7 }),
  tank: mat(0x1a1a1a, { roughness: 0.6 }),
  roof: mat(0x7d7670, { roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ map: TEX.asphalt, bumpMap: TEX.asphaltBump, bumpScale: 2, roughness: 0.92 }),
  paver: new THREE.MeshStandardMaterial({ map: TEX.paver, roughness: 0.95 }),
  dirt: new THREE.MeshStandardMaterial({ map: TEX.dirt, roughness: 1 }),
  paint: mat(0xf4f1e8, { roughness: 0.7 }),
  coinEdge: mat(0xd4a017, { roughness: 0.25, metalness: 1 }),
  coinFace: new THREE.MeshStandardMaterial({ map: coinFace, roughness: 0.3, metalness: 0.9 }),
  plate: new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.5 }),
};

/* ---------------------------------------------------------------
 * 6b. Models
 * ------------------------------------------------------------- */
const LANES = [-2.6, 0, 2.6];
const ROAD_W = 8.4;

function makeWheel(r, w) {
  const g = new THREE.Group();
  const tyre = mesh(geo('tyre' + r + w, () => new THREE.TorusGeometry(r * 0.72, r * 0.3, 12, 24).rotateY(Math.PI / 2)), M.tyre, g);
  tyre.scale.set(w / (r * 0.6), 1, 1);
  mesh(geo('rim' + r + w, () => new THREE.CylinderGeometry(r * 0.55, r * 0.55, w * 0.9, 18).rotateZ(Math.PI / 2)), M.steel, g);
  mesh(geo('hub' + r, () => new THREE.CylinderGeometry(r * 0.18, r * 0.18, w * 1.05, 10).rotateZ(Math.PI / 2)), M.chrome, g);
  return g;
}

function makeRickshaw(skin) {
  const g = new THREE.Group();
  const paint = mat(skin.body, { roughness: 0.32, metalness: 0.2 });
  const roofM = mat(skin.roof, { roughness: 0.85, side: THREE.DoubleSide });
  // Side-profile body (classic tub + raised nose), extruded across the width
  const bodyGeo = geo('rickBody', () => {
    const s = new THREE.Shape();
    const P = [[-1.25, 0.38], [1.12, 0.38], [1.24, 0.52], [1.24, 1.02], [0.35, 1.0], [-0.55, 0.92], [-0.92, 0.98], [-1.22, 1.32], [-1.42, 1.3], [-1.44, 0.62]];
    s.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(([x, y]) => s.lineTo(x, y)); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3, curveSegments: 4 });
    e.rotateY(-Math.PI / 2); e.translate(0.65, 0, 0); return e;
  });
  mesh(bodyGeo, paint, g);
  box(0x151515, 1.48, 0.1, 2.5, 0, 0.42, -0.08, g, { roughness: 0.8 }); // rubber skirt
  box(0xdedede, 1.47, 0.05, 2.3, 0, 0.98, 0, g, { roughness: 0.2, metalness: 1 }); // chrome trim line
  // Canopy: curved half-cylinder shell
  mesh(geo('canopy', () => new THREE.CylinderGeometry(0.8, 0.8, 2.25, 24, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2)), roofM, g, 0, 1.6, 0.05, 1, 0.55, 1);
  mesh(geo('canopyBack', () => new THREE.CircleGeometry(0.8, 24, 0, Math.PI)), roofM, g, 0, 1.6, 1.17, 1, 0.55, 1);
  box(skin.roof, 1.6, 0.6, 0.05, 0, 1.3, 1.17, g, { roughness: 0.85 });
  box(0x1a1a1a, 0.9, 0.22, 0.06, 0, 1.55, 1.19, g, { roughness: 0.1, metalness: 0.4 }); // rear window
  // Pillars
  for (const [x, z] of [[-0.72, -0.98], [0.72, -0.98], [-0.76, 1.12], [0.76, 1.12]])
    mesh(geo('pillar', () => new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8)), M.steel, g, x, 1.33, z);
  // Windshield & wiper
  const ws = mesh(geo('wind', () => new THREE.PlaneGeometry(1.38, 0.62)), M.glass, g, 0, 1.62, -1.02); ws.rotation.x = -0.12; ws.castShadow = false;
  box(0x111111, 0.5, 0.02, 0.02, 0.1, 1.38, -1.04, g).rotation.z = 0.5;
  // Headlight, indicators, mirrors
  mesh(geo('hlRing', () => new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18).rotateX(Math.PI / 2)), M.chrome, g, 0, 1.12, -1.5);
  mesh(geo('hl', () => new THREE.CircleGeometry(0.11, 18)), M.headlight, g, 0, 1.12, -1.545).rotation.y = Math.PI;
  for (const x of [-0.52, 0.52]) { box(M.tail, 0.14, 0.08, 0.04, x, 1.18, -1.42, g); box(M.tail, 0.18, 0.1, 0.04, x * 1.05, 0.75, 1.3, g); }
  for (const x of [-0.82, 0.82]) { box(M.steel, 0.02, 0.25, 0.02, x, 1.42, -0.95, g); box(M.chrome, 0.12, 0.08, 0.03, x * 1.06, 1.56, -0.95, g); }
  box(M.plate, 0.42, 0.13, 0.02, 0, 0.62, 1.32, g);
  // Seats, handlebar, driver
  mesh(geo('rseat', () => new RoundedBoxGeometry(1.25, 0.18, 0.5, 3, 0.06)), M.seat, g, 0, 1.08, 0.62);
  mesh(geo('rback', () => new RoundedBoxGeometry(1.25, 0.5, 0.12, 3, 0.05)), M.seat, g, 0, 1.38, 0.95);
  box(M.seat, 0.5, 0.12, 0.45, 0, 1.08, -0.35, g);
  mesh(geo('hbar', () => new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8).rotateZ(Math.PI / 2)), M.steel, g, 0, 1.32, -0.82);
  const drv = new THREE.Group(); drv.position.set(0, 0.98, -0.38); g.add(drv);
  mesh(geo('torso', () => new THREE.CapsuleGeometry(0.2, 0.32, 4, 10)), M.khaki, drv, 0, 0.36, 0);
  mesh(SPH, M.skin, drv, 0, 0.8, -0.03, 0.3, 0.34, 0.3);
  mesh(SPH, M.hair, drv, 0, 0.88, 0.02, 0.31, 0.22, 0.31);
  for (const x of [-0.22, 0.22]) { const a = mesh(geo('arm', () => new THREE.CapsuleGeometry(0.06, 0.38, 4, 8)), M.khaki, drv, x, 0.38, -0.22); a.rotation.x = 1.1; }
  // Wheels: one front, two rear
  const wheels = [];
  for (const [x, z] of [[0, -1.18], [-0.68, 0.82], [0.68, 0.82]]) { const w = makeWheel(0.3, 0.16); w.position.set(x, 0.3, z); g.add(w); wheels.push(w); }
  mesh(geo('fork', () => new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8)), M.chrome, g, 0, 0.62, -1.2).rotation.x = 0.2;
  box(paint, 0.3, 0.06, 0.55, 0, 0.66, -1.18, g); // front mudguard
  g.userData.wheels = wheels;
  return g;
}

function makeCow() { // Indian zebu: hump, dewlap, painted horns, marigold garland
  const g = new THREE.Group();
  mesh(SPH, M.cow, g, 0, 1.18, 0.05, 0.95, 0.95, 1.9);
  mesh(SPH, M.cow, g, 0, 1.62, -0.55, 0.45, 0.45, 0.55); // hump
  mesh(SPH, M.cow, g, 0, 1.0, -0.8, 0.45, 0.6, 0.45); // dewlap/chest
  const head = new THREE.Group(); head.position.set(0, 1.42, -1.12); head.rotation.x = 0.35; g.add(head);
  mesh(SPH, M.cow, head, 0, 0, 0, 0.38, 0.42, 0.62);
  mesh(SPH, mat(0x8c6f64, { roughness: 0.6 }), head, 0, -0.07, -0.28, 0.27, 0.24, 0.2); // muzzle
  for (const s of [-1, 1]) {
    mesh(SPH, M.cow, head, s * 0.24, 0.1, 0.08, 0.28, 0.08, 0.14); // ears
    const h = mesh(geo('horn', () => new THREE.ConeGeometry(0.05, 0.32, 8)), M.horn, head, s * 0.13, 0.3, 0.12); h.rotation.z = -s * 0.35;
    mesh(SPH, M.hair, head, s * 0.15, 0.06, -0.12, 0.05, 0.05, 0.05); // eyes
  }
  const garland = mesh(geo('garland', () => new THREE.TorusGeometry(0.36, 0.06, 6, 16)), M.marigold, g, 0, 1.25, -0.85); garland.rotation.x = 1.2;
  for (const [x, z] of [[-0.28, -0.6], [0.28, -0.6], [-0.28, 0.65], [0.28, 0.65]]) {
    mesh(geo('cowLeg', () => new THREE.CylinderGeometry(0.09, 0.07, 0.8, 8)), M.cow, g, x, 0.42, z);
    mesh(geo('cowHoof', () => new THREE.CylinderGeometry(0.08, 0.09, 0.1, 8)), M.hoof, g, x, 0.05, z);
  }
  const tail = mesh(geo('tail', () => new THREE.CylinderGeometry(0.025, 0.02, 0.8, 6)), M.cow, g, 0, 1.0, 0.98); tail.rotation.x = 0.25;
  mesh(SPH, M.hoof, g, 0, 0.62, 1.07, 0.09, 0.18, 0.09);
  g.userData.tail = tail;
  return g;
}

const BUS_LIVERY = [[0xb71c1c, 0xf5f0e1], [0x1b5e20, 0xff8f00], [0x0d47a1, 0xeeeeee], [0xc62828, 0xffca28]];
function makeBus() {
  const g = new THREE.Group();
  const [c1, c2] = pick(BUS_LIVERY);
  const body = mat(c1, { roughness: 0.4, metalness: 0.15 }), band = mat(c2, { roughness: 0.45 });
  mesh(geo('busBody', () => new RoundedBoxGeometry(2.45, 2.2, 6.8, 3, 0.18)), body, g, 0, 1.55, 0);
  mesh(geo('busRoof', () => new RoundedBoxGeometry(2.35, 0.35, 6.6, 3, 0.15)), band, g, 0, 2.75, 0);
  box(band, 2.47, 0.28, 6.7, 0, 1.0, 0, g);
  for (const s of [-1, 1]) { // side windows with pillars
    box(M.darkGlass, 0.04, 0.75, 5.8, s * 1.23, 2.12, -0.1, g);
    for (let z = -2.9; z <= 2.8; z += 0.82) box(body, 0.06, 0.78, 0.1, s * 1.24, 2.12, z, g);
  }
  box(M.darkGlass, 2.0, 0.85, 0.05, 0, 2.15, 3.41, g); // rear window
  box(0x111111, 1.4, 0.25, 0.05, 0, 2.72, 3.4, g); // destination board
  box(new THREE.MeshStandardMaterial({ color: 0xffa000, emissive: 0xff8f00, emissiveIntensity: 0.8 }), 1.3, 0.16, 0.06, 0, 2.72, 3.41, g);
  for (const x of [-0.95, 0.95]) box(M.tail, 0.2, 0.3, 0.05, x, 1.2, 3.41, g);
  box(M.plate, 0.55, 0.16, 0.03, 0, 0.85, 3.42, g);
  box(0x1a1a1a, 2.4, 0.3, 0.2, 0, 0.55, 3.38, g, { roughness: 0.7 }); // bumper
  for (const [x, z] of [[-1.08, -2.3], [1.08, -2.3], [-1.08, 2.2], [1.08, 2.2]]) { const w = makeWheel(0.52, 0.32); w.position.set(x, 0.52, z); g.add(w); }
  return g;
}

function makePothole() {
  const g = new THREE.Group();
  const hole = mesh(geo('hole', () => new THREE.CircleGeometry(1.0, 20)), mat(0x1c1915, { roughness: 1 }), g, 0, 0.012, 0, 1.15, 0.85, 1); hole.rotation.x = -Math.PI / 2;
  const water = mesh(geo('puddle', () => new THREE.CircleGeometry(0.7, 20)), mat(0x3a3530, { roughness: 0.05, metalness: 0.6 }), g, 0.1, 0.018, 0.05, 1.1, 0.7, 1); water.rotation.x = -Math.PI / 2;
  const rim = mesh(geo('rim', () => new THREE.RingGeometry(0.95, 1.25, 20)), mat(0x5a5048, { roughness: 1 }), g, 0, 0.01, 0, 1.15, 0.85, 1); rim.rotation.x = -Math.PI / 2;
  for (const [x, z] of [[-1.0, -0.9], [1.0, -0.9]]) { // traffic cones
    mesh(geo('cone', () => new THREE.ConeGeometry(0.2, 0.62, 14)), mat(0xff5a00, { roughness: 0.5 }), g, x, 0.33, z);
    mesh(geo('coneBand', () => new THREE.CylinderGeometry(0.11, 0.135, 0.1, 14)), mat(0xffffff, { roughness: 0.4 }), g, x, 0.38, z);
    box(0x222222, 0.36, 0.04, 0.36, x, 0.02, z, g);
  }
  return g;
}

function makeCart() { // fruit thela with a vendor
  const g = new THREE.Group();
  mesh(geo('cartBed', () => new RoundedBoxGeometry(1.6, 0.16, 2.1, 2, 0.04)), M.wood, g, 0, 0.92, 0);
  for (const s of [-1, 1]) box(M.wood, 0.06, 0.18, 2.1, s * 0.8, 1.06, 0, g);
  const fruit = [mat(0xd32f2f, { roughness: 0.4 }), mat(0xff9800, { roughness: 0.5 }), mat(0x7cb342, { roughness: 0.5 }), mat(0xfdd835, { roughness: 0.4 })];
  for (let i = 0; i < 26; i++) mesh(SPH, fruit[i % 4], g, rand(-0.6, 0.6), 1.12 + rand(0, 0.12), rand(-0.85, 0.85), 0.22, 0.2, 0.22);
  for (const x of [-0.85, 0.85]) { const w = makeWheel(0.42, 0.08); w.position.set(x, 0.45, 0.1); g.add(w); }
  for (const [x, z] of [[-0.75, -0.95], [0.75, -0.95], [-0.75, 0.95], [0.75, 0.95]]) mesh(geo('cartPole', () => new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6)), M.wood, g, x, 1.6, z);
  mesh(geo('tarp', () => new THREE.CylinderGeometry(1.1, 1.1, 2.3, 16, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2)), mat(0x1976d2, { roughness: 0.8, side: THREE.DoubleSide }), g, 0, 2.2, 0, 0.85, 0.3, 1);
  const v = new THREE.Group(); v.position.set(1.1, 0, 0.6); g.add(v); // vendor
  mesh(geo('vBody', () => new THREE.CapsuleGeometry(0.22, 0.6, 4, 10)), mat(0xeeeeee, { roughness: 0.9 }), v, 0, 1.05, 0);
  mesh(geo('vLegs', () => new THREE.CapsuleGeometry(0.16, 0.5, 4, 8)), mat(0x5d4037, { roughness: 0.9 }), v, 0, 0.4, 0);
  mesh(SPH, M.skin, v, 0, 1.62, 0, 0.3, 0.33, 0.3);
  mesh(SPH, mat(0xd84315, { roughness: 0.9 }), v, 0, 1.75, 0, 0.34, 0.16, 0.34); // pagdi
  return g;
}

const SHIRTS = [0xe67e22, 0x8e44ad, 0x16a085, 0xc0392b, 0x2980b9, 0xf1c40f, 0xe91e63];
function makePassenger() {
  const g = new THREE.Group();
  const shirt = mat(pick(SHIRTS), { roughness: 0.85 });
  mesh(geo('pBody', () => new THREE.CapsuleGeometry(0.24, 0.6, 4, 12)), shirt, g, 0, 1.12, 0);
  mesh(geo('pLegs', () => new THREE.CapsuleGeometry(0.18, 0.55, 4, 10)), mat(0x2c3e50, { roughness: 0.9 }), g, 0, 0.42, 0);
  mesh(SPH, M.skin, g, 0, 1.72, 0, 0.32, 0.36, 0.32);
  mesh(SPH, M.hair, g, 0, 1.8, 0.03, 0.34, 0.22, 0.34);
  const arm = mesh(geo('pArm', () => new THREE.CapsuleGeometry(0.07, 0.45, 4, 8)), shirt, g, 0.32, 1.65, 0); arm.rotation.z = -0.35;
  mesh(geo('bag', () => new RoundedBoxGeometry(0.35, 0.4, 0.18, 2, 0.04)), mat(0x6d4c41, { roughness: 0.7 }), g, -0.32, 0.9, 0);
  const ring = new THREE.Mesh(geo('pRing', () => new THREE.RingGeometry(1.0, 1.25, 32)), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  const marker = new THREE.Mesh(geo('pMark', () => new THREE.ConeGeometry(0.35, 0.7, 4)), new THREE.MeshBasicMaterial({ color: 0x00e676, fog: false }));
  marker.rotation.x = Math.PI; marker.position.y = 2.9; g.add(marker);
  g.userData.ring = ring; g.userData.marker = marker; g.userData.arm = arm;
  return g;
}

function makeDropZone() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(geo('dPad', () => new THREE.PlaneGeometry(2.4, 4)), new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.45 }));
  pad.rotation.x = -Math.PI / 2; pad.position.y = 0.04; g.add(pad);
  for (const x of [-1.3, 1.3]) { mesh(geo('dPole', () => new THREE.CylinderGeometry(0.08, 0.1, 3.4, 10)), M.wood, g, x, 1.7, 0); mesh(geo('bananaLeaf', () => new THREE.ConeGeometry(0.3, 1.6, 6)), mat(0x43a047, { roughness: 0.7 }), g, x, 0.8, 0); }
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; mesh(SPH, i % 2 ? M.marigold : M.marigold2, g, Math.cos(a) * 1.3, 3.4 + Math.sin(a) * 0.55, 0, 0.32, 0.32, 0.32); }
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) mesh(SPH, i % 2 ? M.marigold : M.marigold2, g, -0.9 + k * 0.6, 3.3 - i * 0.22, 0, 0.17, 0.17, 0.17); // hanging strings
  g.userData.pad = pad;
  return g;
}
function makeCoin() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(geo('coin', () => new THREE.CylinderGeometry(0.4, 0.4, 0.09, 24)), [M.coinEdge, M.coinFace, M.coinFace]);
  c.rotation.x = Math.PI / 2; c.position.y = 0.85; c.castShadow = true; g.add(c); g.userData.spin = c;
  return g;
}

function makeBuilding(side) {
  const g = new THREE.Group();
  const floors = 1 + Math.floor(rand(1, 4.5)), d = 3 * Math.floor(rand(2, 3.99)), w = rand(5, 8);
  const shopH = 3.4, upperH = floors * 3, h = shopH + upperH;
  const wallIdx = Math.floor(Math.random() * WALLS.length);
  const wallM = mat(new THREE.Color(WALLS[wallIdx]).getHex(), { roughness: 0.95 });
  const fTex = FACADES[wallIdx].clone(); fTex.repeat.set(d / 3, floors); fTex.needsUpdate = true;
  const faceM = new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.9 });
  const front = side < 0 ? 0 : 1; // road-facing box face (+x for left side, −x for right side)
  const mats = [wallM, wallM, M.roof, wallM, wallM, wallM]; mats[front] = faceM;
  mesh(BOX, mats, g, 0, shopH + upperH / 2, 0, w, upperH, d);
  // Ground-floor shop: recessed front + shutter/goods + sign board + awning
  const shopM = new THREE.MeshStandardMaterial({ map: pick(SHOPS), roughness: 0.85 });
  const sMats = [wallM, wallM, wallM, wallM, wallM, wallM]; sMats[front] = shopM;
  mesh(BOX, sMats, g, side * 0.3, shopH / 2, 0, w - 0.6, shopH, d - 0.4);
  const rf = -side * (w / 2); // road-facing x
  box(new THREE.MeshStandardMaterial({ map: pick(SIGNS), roughness: 0.5 }), 0.12, 0.85, d * 0.92, rf - side * 0.08, shopH - 0.05, 0, g);
  const awn = box(mat(pick([0x2e7d32, 0x1565c0, 0xc62828, 0xef6c00]), { roughness: 0.8 }), 1.1, 0.05, d * 0.9, rf - side * 0.55, shopH - 0.7, 0, g); awn.rotation.z = side * 0.25;
  box(wallM, w + 0.2, 0.25, d + 0.1, 0, h + 0.12, 0, g); // parapet
  if (Math.random() < 0.6) { // black water tank on roof
    mesh(geo('tank', () => new THREE.CylinderGeometry(0.6, 0.65, 1.3, 16)), M.tank, g, rand(-1, 1), h + 0.9, rand(-d / 4, d / 4));
  }
  if (Math.random() < 0.35) mesh(geo('dish', () => new THREE.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, 1)), mat(0xdddddd, { roughness: 0.5 }), g, rand(-1.5, 1.5), h + 0.5, rand(-d / 3, d / 3)).rotation.z = side * 0.9;
  g.userData.w = w; g.userData.d = d;
  return g;
}
function makeTree() { // neem tree: leafy clusters
  const g = new THREE.Group();
  mesh(geo('trunk', () => new THREE.CylinderGeometry(0.18, 0.28, 3.2, 8)), mat(0x5d4430, { roughness: 1 }), g, 0, 1.6, 0);
  const leafs = [mat(0x2e6b2a, { roughness: 0.9, flatShading: true }), mat(0x3f8a35, { roughness: 0.9, flatShading: true }), mat(0x24561f, { roughness: 0.9, flatShading: true })];
  const lg = geo('leaf', () => new THREE.IcosahedronGeometry(1, 1));
  for (let i = 0; i < 6; i++) mesh(lg, leafs[i % 3], g, rand(-1, 1), rand(3.2, 4.6), rand(-1, 1), rand(1, 1.5), rand(0.8, 1.2), rand(1, 1.5));
  mesh(geo('treeGuard', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, true)), mat(0xc62828, { roughness: 0.6, side: THREE.DoubleSide, wireframe: true }), g, 0, 0.5, 0);
  g.userData.w = 2.5; g.userData.d = 3;
  return g;
}
const POLE_GAP = 15;
function makePole(side) { // electricity pole with sagging wires to the next pole
  const g = new THREE.Group();
  mesh(geo('pole', () => new THREE.CylinderGeometry(0.11, 0.17, 8, 8)), M.concrete, g, 0, 4, 0);
  box(M.concrete, 1.8, 0.14, 0.14, -side * 0.3, 7.6, 0, g);
  const wire = geo('wireGeo', () => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1.4, -POLE_GAP / 2), new THREE.Vector3(0, 0, -POLE_GAP));
    return new THREE.TubeGeometry(curve, 16, 0.018, 4, false);
  });
  for (const x of [-0.95, -0.3, 0.35]) {
    const wx = -side * 0.3 + x;
    mesh(geo('insul', () => new THREE.CylinderGeometry(0.05, 0.05, 0.16, 6)), mat(0xf5f5f5, { roughness: 0.3 }), g, wx, 7.75, 0);
    const wm = mesh(wire, M.wire, g, wx, 7.8, 0); wm.castShadow = false;
  }
  if (Math.random() < 0.25) { box(0x5f6a6a, 0.7, 0.9, 0.6, side * 0.4, 5.4, 0, g, { roughness: 0.6, metalness: 0.5 }); }
  for (let i = 0; i < 3; i++) box(pick([0xff5252, 0xffeb3b, 0x40c4ff, 0xffffff]), 0.02, rand(0.3, 0.5), 0.35, -side * 0.18, rand(2, 3.5), 0, g); // posters
  return g;
}

/* ---------------------------------------------------------------
 * 7. World: road, scenery, entities
 * ------------------------------------------------------------- */
// Tiled ground pieces move with the world and wrap by their tile length → seamless scrolling
const tiled = [];
function addTiled(o, period) { o.receiveShadow = true; o.userData.base = o.position.z; o.userData.period = period; scene.add(o); tiled.push(o); return o; }
const roadMesh = new THREE.Mesh(geo('roadGeo', () => new THREE.PlaneGeometry(ROAD_W, 400)), M.road);
roadMesh.rotation.x = -Math.PI / 2; roadMesh.position.z = -150; addTiled(roadMesh, 400 / 40);
for (const s of [-1, 1]) {
  const walk = new THREE.Mesh(geo('walkGeo', () => new THREE.PlaneGeometry(4, 400)), M.paver);
  walk.rotation.x = -Math.PI / 2; walk.position.set(s * (ROAD_W / 2 + 2.3), 0.22, -150); addTiled(walk, 2);
  const kerbM = [new THREE.MeshStandardMaterial({ map: TEX.kerbSide, roughness: 0.8 })]; kerbM.push(kerbM[0], new THREE.MeshStandardMaterial({ map: TEX.kerbTop, roughness: 0.8 }), kerbM[0], kerbM[0], kerbM[0]);
  const kerb = new THREE.Mesh(BOX, kerbM); kerb.scale.set(0.3, 0.24, 400); kerb.position.set(s * (ROAD_W / 2 + 0.15), 0.11, -150); addTiled(kerb, 2);
  box(0xf2f2f2, 0.12, 0.01, 400, s * (ROAD_W / 2 - 0.3), 0.012, -150, scene, { roughness: 0.8 }).receiveShadow = true; // edge line
}
const groundMesh = new THREE.Mesh(geo('groundGeo', () => new THREE.PlaneGeometry(300, 400)), M.dirt);
groundMesh.rotation.x = -Math.PI / 2; groundMesh.position.set(0, -0.02, -150); addTiled(groundMesh, 400 / 80);

const dashes = [];
const dashM = mat(0xeeeeee, { roughness: 0.8 });
for (let i = 0; i < 30; i++) for (const x of [-1.3, 1.3]) { const d = box(dashM, 0.14, 0.012, 2.4, x, 0.012, -i * 6, scene); d.castShadow = false; dashes.push(d); }

// Buildings & trees (recycled)
const scenery = [];
function placeScenery(obj, side, z) { obj.position.set(side * (ROAD_W / 2 + 4.5 + (obj.userData.w || 0) / 2), 0, z); }
for (const side of [-1, 1]) {
  let z = 12;
  for (let i = 0; i < 16; i++) {
    const b = Math.random() < 0.85 ? makeBuilding(side) : makeTree();
    z -= (b.userData.d || 6) / 2;
    placeScenery(b, side, z); scene.add(b); scenery.push({ obj: b, side });
    z -= (b.userData.d || 6) / 2 + rand(0.2, 1.2);
  }
}
// Electricity poles (fixed spacing so wires line up)
const POLES_N = 13, poles = [];
for (const side of [-1, 1]) for (let i = 0; i < POLES_N; i++) {
  const p = makePole(side); p.position.set(side * (ROAD_W / 2 + 0.9), 0, 8 - i * POLE_GAP - (side > 0 ? 7 : 0)); scene.add(p); poles.push(p);
}
let worldScroll = 0;
function scrollExtras(dz) {
  worldScroll += dz;
  for (const t of tiled) t.position.z = t.userData.base + (worldScroll % t.userData.period);
  for (const p of poles) { p.position.z += dz; if (p.position.z > 15) p.position.z -= POLES_N * POLE_GAP; }
}

const player = { lane: 1, x: 0, rick: null, tilt: 0, invuln: 0, bump: 0 };
function setSkin(id) {
  const skin = SKINS.find((s) => s.id === id) || SKINS[0];
  if (player.rick) scene.remove(player.rick);
  player.rick = makeRickshaw(skin); scene.add(player.rick);
}

let entities = []; // {type, obj, lane, z, len, ...}
function addEntity(type, lane, z, extra = {}) {
  let obj, len = 1.5;
  switch (type) {
    case 'cow': obj = makeCow(); len = 1.9; break;
    case 'bus': obj = makeBus(); len = 6.8; break;
    case 'pothole': obj = makePothole(); len = 1.6; break;
    case 'cart': obj = makeCart(); len = 2.1; break;
    case 'coin': obj = makeCoin(); len = 0.8; break;
    case 'passenger': obj = makePassenger(); len = 1.6; break;
    case 'drop': obj = makeDropZone(); len = 2.0; break;
  }
  obj.position.set(LANES[lane], 0, z);
  if (type === 'cow') obj.rotation.y = Math.random() < 0.5 ? 0.5 : -0.5;
  scene.add(obj);
  const e = { type, obj, lane, z, len, x: LANES[lane], targetX: LANES[lane], ...extra };
  entities.push(e); return e;
}
// Geometry & materials are cached and shared, so removing just detaches the object
function removeEntity(e) { scene.remove(e.obj); e.dead = true; }
function clearEntities() { entities.forEach(removeEntity); entities = []; }

/* ---------------------------------------------------------------
 * 8. Game state
 * ------------------------------------------------------------- */
const G = {
  state: 'menu', // menu | play | over | garage
  paused: false, speed: 0, dist: 0, fare: 0, rides: 0, lives: 3, maxLives: 3,
  nextRow: 30, ride: null, pendingPassenger: null, passengerAt: 40, hornCd: 0, shake: 0, time: 0, doubled: false,
};

function startRun() {
  clearEntities();
  Object.assign(G, { state: 'play', speed: 13, dist: 0, fare: 0, rides: 0, maxLives: 3 + save.armor, nextRow: 40,
    ride: null, pendingPassenger: null, passengerAt: 25, hornCd: 0, shake: 0, time: 0, doubled: false, hits: 0, cleanRides: 0, xpGain: 0 });
  checkMissions(); levelUps.length = 0;
  G.lives = G.maxLives;
  player.lane = 1; player.x = 0; player.invuln = 0;
  Audio.init();
  show('hud'); updateHud(); toast(T.pickup);
}

function endRun() {
  G.state = 'over';
  Audio.setEngine(false, 0); Audio.crash();
  save.wallet += G.fare;
  save.rides += G.rides;
  track('runFare', G.fare, 'max'); track('runDist', Math.floor(G.dist), 'max');
  G.xpGain = Math.round(G.rides * 15 + G.fare / 8 + G.dist / 80);
  addXp(G.xpGain);
  const isBest = G.fare > save.best;
  if (isBest) save.best = G.fare;
  writeSave();
  SDK.sendScore(save.best);
  el('overFare').textContent = '₹' + G.fare;
  el('overRides').textContent = `${T.rides}: ${G.rides}`;
  el('overBest').textContent = isBest && G.fare > 0 ? T.newBest : `${T.best}: ₹${save.best}`;
  el('btnDouble').style.display = (SDK.hasRewarded() && G.fare > 0) ? '' : 'none';
  el('overXp').textContent = `+${G.xpGain} XP`;
  const lu = levelUps[levelUps.length - 1];
  el('overLevel').textContent = lu ? `⭐ ${T.levelUp} ${lu.level}! +₹${levelUps.reduce((a, b) => a + b.reward, 0)}${lu.unlock ? ' · 🔓 ' + lu.unlock : ''}` : '';
  el('overLevel').classList.toggle('hidden', !lu);
  const ready = missionsReady(); el('btnMissions2').classList.toggle('dot', ready > 0);
  setTimeout(() => show('over'), 700);
}

/* Spawning ------------------------------------------------------ */
const SPAWN_AHEAD = -110;
function spawnRow() {
  const diff = Math.min(1, G.dist / 3000); // 0 → 1 difficulty
  const blocked = new Set();
  const nBlock = Math.random() < 0.25 + diff * 0.45 ? 2 : 1;
  while (blocked.size < nBlock) blocked.add(Math.floor(Math.random() * 3));
  for (const lane of blocked) {
    const r = Math.random();
    const type = r < 0.35 ? 'cow' : r < 0.6 ? 'pothole' : r < 0.82 ? 'cart' : 'bus';
    const e = addEntity(type, lane, SPAWN_AHEAD);
    if (type === 'cow' && Math.random() < 0.3 + diff * 0.3) e.wander = true; // cow crosses lanes
    if (type === 'bus') e.selfSpeed = 4; // bus moves forward slowly
  }
  // coins in a free lane
  const free = [0, 1, 2].filter((l) => !blocked.has(l));
  if (Math.random() < 0.7) {
    const lane = free[Math.floor(Math.random() * free.length)];
    for (let i = 0; i < 5; i++) addEntity('coin', lane, SPAWN_AHEAD - 8 - i * 2.5);
  }
  // passenger appears in a free lane, a bit after the obstacle row
  if (!G.ride && !G.pendingPassenger && G.dist >= G.passengerAt) {
    const lane = free[Math.floor(Math.random() * free.length)];
    G.pendingPassenger = addEntity('passenger', lane, SPAWN_AHEAD - 12);
  }
  // drop zone for current ride
  if (G.ride && !G.ride.zone && G.dist >= G.ride.zoneAt) {
    const lane = free[Math.floor(Math.random() * free.length)];
    G.ride.zone = addEntity('drop', lane, SPAWN_AHEAD - 12);
  }
  const gap = 26 - diff * 10 + Math.random() * 8;
  G.nextRow = G.dist + gap;
}

/* Rides --------------------------------------------------------- */
function pickUp(p) {
  removeEntity(p); G.pendingPassenger = null;
  const length = 220 + Math.random() * 260;
  G.ride = { start: G.dist, length, zoneAt: G.dist + length + SPAWN_AHEAD - 12, zone: null, timer: length / G.speed * 1.5 + 8, total: 0 };
  G.ride.total = G.ride.timer;
  Audio.pickup(); toast(T.gotIn, 'good');
}
function dropOff() {
  const r = G.ride;
  const base = 30 + Math.round(r.length * 0.12);
  const bonus = Math.round(Math.max(0, r.timer) * 2);
  const pay = base + bonus;
  G.fare += pay; G.rides++;
  track('rides', 1);
  if (r.timer / r.total > 0.5) track('fast', 1);
  if (G.hits === 0) { G.cleanRides++; track('clean', G.cleanRides, 'max'); }
  removeEntity(r.zone); G.ride = null; G.passengerAt = G.dist + 30;
  Audio.paid(); toast(`${T.paid} +₹${pay}`, 'good');
  floatText('+₹' + pay);
}
function rideFailed() {
  if (G.ride.zone) removeEntity(G.ride.zone);
  G.ride = null; G.passengerAt = G.dist + 40;
  Audio.fail(); toast(T.lost, 'bad');
}

/* Input --------------------------------------------------------- */
function moveLane(d) {
  if (G.state !== 'play' || G.paused) return;
  player.lane = Math.max(0, Math.min(2, player.lane + d));
}
function honk() {
  if (G.state !== 'play' || G.paused || G.hornCd > 0) return;
  G.hornCd = 3; Audio.horn();
  // cows ahead in your lane move aside
  for (const e of entities) {
    if (e.type === 'cow' && !e.dead && e.z < 0 && e.z > -45 && e.lane === player.lane) {
      const opts = [e.lane - 1, e.lane + 1].filter((l) => l >= 0 && l <= 2);
      e.lane = opts[Math.floor(Math.random() * opts.length)]; e.targetX = LANES[e.lane]; e.wander = false; e.scared = true;
      track('honk', 1);
    }
  }
  const btn = el('btnHorn'); btn.classList.add('used');
}
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') moveLane(-1);
  else if (e.key === 'ArrowRight' || e.key === 'd') moveLane(1);
  else if (e.key === ' ' || e.key === 'h' || e.key === 'ArrowUp') { honk(); e.preventDefault(); }
});
let touchStart = null;
canvas.addEventListener('pointerdown', (e) => { touchStart = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!touchStart) return;
  const dx = e.clientX - touchStart.x, dy = e.clientY - touchStart.y;
  if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (Math.abs(dx) < 15 && Math.abs(dy) < 15) moveLane(e.clientX < window.innerWidth / 2 ? -1 : 1); // tap left/right half
  touchStart = null;
});

/* ---------------------------------------------------------------
 * 9. Main loop
 * ------------------------------------------------------------- */
let last = performance.now(), firstFrame = true;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.paused) return;
  G.time += dt;
  if (G.state === 'play') { update(dt); perfCheck(dt); } else idle(dt);
  render(dt);
  if (firstFrame) { firstFrame = false; SDK.firstFrameReady(); }
}

function scrollWorld(dz) {
  for (const d of dashes) { d.position.z += dz; if (d.position.z > 8) d.position.z -= 180; }
  for (const s of scenery) {
    s.obj.position.z += dz;
    if (s.obj.position.z > 18) {
      // place behind the furthest object on this side, using real depths so they never overlap
      let far = null; for (const o of scenery) if (o.side === s.side && (!far || o.obj.position.z < far.obj.position.z)) far = o;
      s.obj.position.z = far.obj.position.z - (far.obj.userData.d || 6) / 2 - (s.obj.userData.d || 6) / 2 - rand(0.2, 1.2);
    }
  }
  scrollExtras(dz);
}

function idle(dt) { // menu background: gentle cruise
  const dz = 8 * dt; scrollWorld(dz);
  if (player.rick) { player.rick.position.set(0, 0, 0); player.rick.userData.wheels.forEach((w) => (w.rotation.x -= dz * 3)); }
}

function update(dt) {
  G.speed = Math.min(34, 13 + G.dist * 0.006);
  const dz = G.speed * dt;
  G.dist += dz;
  scrollWorld(dz);
  if (G.dist >= G.nextRow) spawnRow();
  if (G.hornCd > 0) { G.hornCd -= dt; if (G.hornCd <= 0) el('btnHorn').classList.remove('used'); }
  if (player.invuln > 0) player.invuln -= dt;

  // player movement
  const tx = LANES[player.lane];
  const prevX = player.x;
  player.x += (tx - player.x) * Math.min(1, dt * 12);
  player.tilt = (player.x - prevX) / dt * -0.03;
  const r = player.rick;
  r.position.x = player.x;
  r.rotation.y = THREE.MathUtils.clamp(player.tilt, -0.35, 0.35);
  r.rotation.z = THREE.MathUtils.clamp(player.tilt * 0.4, -0.12, 0.12);
  r.position.y = Math.abs(Math.sin(G.time * 18)) * 0.04 + (player.bump > 0 ? Math.sin(player.bump * 20) * 0.15 : 0);
  if (player.bump > 0) player.bump -= dt;
  r.visible = player.invuln <= 0 || Math.floor(player.invuln * 12) % 2 === 0;
  r.userData.wheels.forEach((w) => (w.rotation.x -= dz * 3));
  Audio.setEngine(true, G.speed);

  // entities
  for (const e of entities) {
    if (e.dead) continue;
    e.z += dz - (e.selfSpeed || 0) * dt;
    if (e.wander && e.z > -60 && !e.wTarget) { // cow starts crossing
      const opts = [e.lane - 1, e.lane + 1].filter((l) => l >= 0 && l <= 2);
      e.lane = opts[Math.floor(Math.random() * opts.length)]; e.targetX = LANES[e.lane]; e.wTarget = true;
    }
    const lerp = e.scared ? 6 : 1.4;
    e.x += (e.targetX - e.x) * Math.min(1, dt * lerp);
    e.obj.position.set(e.x, 0, e.z);
    if (e.type === 'coin') e.obj.userData.spin.rotation.z += dt * 5;
    if (e.type === 'cow') e.obj.userData.tail.rotation.z = Math.sin(G.time * 4 + e.z) * 0.3;
    if (e.type === 'passenger') {
      const s = 1 + Math.sin(G.time * 6) * 0.12; e.obj.userData.ring.scale.set(s, s, s);
      e.obj.userData.marker.position.y = 3 + Math.sin(G.time * 4) * 0.2; e.obj.userData.marker.rotation.y += dt * 3;
      e.obj.rotation.y = Math.sin(G.time * 3) * 0.3;
      e.obj.userData.arm.rotation.z = -0.35 + Math.sin(G.time * 10) * 0.35; // waving
    }
    if (e.type === 'drop') e.obj.userData.pad.material.opacity = 0.35 + Math.sin(G.time * 8) * 0.15;

    // collision (player occupies z ≈ -1.4 … 1.2)
    const overlapZ = e.z + e.len / 2 > -1.4 && e.z - e.len / 2 < 1.2;
    const overlapX = Math.abs(e.x - player.x) < (e.type === 'bus' ? 1.8 : 1.3);
    if (overlapZ && overlapX) {
      if (e.type === 'coin') { removeEntity(e); G.fare += 1; Audio.coin(); track('coins', 1); }
      else if (e.type === 'passenger') pickUp(e);
      else if (e.type === 'drop') { if (G.ride && G.ride.zone === e) dropOff(); }
      else if (player.invuln <= 0 && !e.hit) hitObstacle(e);
    }
    // drop zone passed without entering → make a new one soon
    if (e.type === 'drop' && e.z > 4 && G.ride && G.ride.zone === e) { removeEntity(e); G.ride.zone = null; G.ride.zoneAt = G.dist + 40; toast('↺', 'bad'); }
    if (e.type === 'passenger' && e.z > 4) { removeEntity(e); G.pendingPassenger = null; G.passengerAt = G.dist + 10; }
    if (e.z > 12) removeEntity(e);
  }
  entities = entities.filter((e) => !e.dead);

  // ride timer
  if (G.ride) { G.ride.timer -= dt; if (G.ride.timer <= 0) rideFailed(); }
  updateHud();
}

function hitObstacle(e) {
  e.hit = true;
  if (e.type === 'pothole') { player.bump = 0.4; }
  G.lives--; G.hits++; player.invuln = 1.5; G.shake = 0.4; Audio.crash();
  if (navigator.vibrate) try { navigator.vibrate(80); } catch (x) {}
  updateHud();
  if (G.lives <= 0) endRun();
}

function render(dt) {
  const px = player.x;
  let sx = 0, sy = 0;
  if (G.shake > 0) { G.shake -= dt; sx = (Math.random() - 0.5) * 0.4; sy = (Math.random() - 0.5) * 0.3; }
  const portrait = window.innerWidth < window.innerHeight;
  camera.position.set(px * 0.6 + sx, (portrait ? 7.2 : 5.2) + sy, portrait ? 10.5 : 8.0);
  camera.lookAt(px * 0.5, 0.5, portrait ? -16 : -12);
  renderer.render(scene, camera);
}

/* ---------------------------------------------------------------
 * 10. UI
 * ------------------------------------------------------------- */
function el(id) { return document.getElementById(id); }
function show(screen) {
  for (const s of ['menu', 'hud', 'over', 'garage', 'missions', 'daily', 'tutorial']) el(s).classList.toggle('hidden', s !== screen);
  if (screen !== 'hud' && screen !== 'over') G.state = screen;
  if (screen === 'menu') refreshMenu();
}
let toastTimer = null;
function toast(msg, kind = '') {
  const t = el('toast'); t.textContent = msg; t.className = 'toast show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.className = 'toast'), 1600);
}
function floatText(msg) {
  const f = document.createElement('div'); f.className = 'float'; f.textContent = msg; el('hud').appendChild(f);
  setTimeout(() => f.remove(), 1000);
}
function updateHud() {
  el('hudFare').textContent = '₹' + G.fare;
  el('hudLives').textContent = '❤'.repeat(Math.max(0, G.lives)) + '♡'.repeat(Math.max(0, G.maxLives - G.lives));
  const ride = el('ride');
  if (G.ride) {
    const left = Math.max(0, Math.round(G.ride.start + G.ride.length - G.dist));
    ride.classList.remove('hidden');
    el('rideText').textContent = `${T.dropIn} ${left}m`;
    const pct = Math.max(0, G.ride.timer / G.ride.total);
    const bar = el('rideBar'); bar.style.width = (pct * 100) + '%';
    bar.style.background = pct > 0.5 ? '#00c853' : pct > 0.25 ? '#ffb300' : '#e53935';
  } else ride.classList.add('hidden');
  // Direction guide: which way to steer for the passenger or the drop gate
  const target = G.ride ? G.ride.zone : G.pendingPassenger;
  const guide = el('guide');
  if (target && !target.dead && target.z < -3 && target.z > -100) {
    const d = target.lane - player.lane;
    const what = G.ride ? T.toDrop : T.toPick;
    guide.className = 'guide ' + (d === 0 ? 'ok' : 'turn') + (G.ride ? ' drop' : '');
    guide.innerHTML = d < 0 ? `<b>⬅</b> ${T.left} ${what}` : d > 0 ? `${T.right} ${what} <b>➡</b>` : `<b>⬆</b> ${T.stay}`;
    guide.style.display = '';
  } else guide.style.display = 'none';
}
function refreshMenu() {
  checkMissions();
  el('menuWallet').textContent = `${T.wallet}: ₹${save.wallet}`;
  el('menuBest').textContent = `${T.best}: ₹${save.best}`;
  el('menuLevel').textContent = `${T.lv} ${save.level}`;
  el('menuXpText').textContent = `${save.xp} / ${xpNeeded(save.level)} XP`;
  el('menuXpBar').style.width = (100 * save.xp / xpNeeded(save.level)) + '%';
  const ready = missionsReady();
  el('btnMissions').classList.toggle('dot', ready > 0);
  el('streakBadge').textContent = save.streak > 0 ? `🔥 ${save.streak}` : '';
}
function refreshMissions() {
  checkMissions();
  const list = el('missionList'); list.innerHTML = '';
  save.missions.forEach((m, i) => {
    const row = document.createElement('div'); row.className = 'mrow';
    const pct = Math.min(100, 100 * m.p / m.goal);
    row.innerHTML = `<div class="mtxt"><div class="mname">${missionText(m)}</div>
      <div class="barWrap"><div class="mbar" style="width:${pct}%"></div></div>
      <div class="mrew">${m.p}/${m.goal} · ₹${m.cash} · ${m.xp} XP</div></div>`;
    const b = document.createElement('button');
    b.textContent = m.claimed ? '✓ ' + T.done : T.claim;
    b.disabled = m.claimed || m.p < m.goal;
    if (!b.disabled) b.classList.add('green');
    b.onclick = () => { Audio.init(); claimMission(i); Audio.paid(); refreshMissions(); };
    row.appendChild(b); list.appendChild(row);
  });
  el('misWallet').textContent = `${T.wallet}: ₹${save.wallet} · ${T.lv} ${save.level}`;
}
function showDaily() {
  const row = el('dailyRow'); row.innerHTML = '';
  DAILY.forEach((r, i) => {
    const d = document.createElement('div');
    d.className = 'dday' + (i < dailyPending ? ' past' : '') + (i === dailyPending ? ' today' : '') + (i === 6 ? ' big' : '');
    d.innerHTML = `<div class="dlab">${T.day} ${i + 1}</div><div class="dico">${i === 6 ? '🎁' : '💰'}</div><div class="damt">₹${r.cash}</div>`;
    row.appendChild(d);
  });
  el('btnDaily2x').style.display = SDK.hasRewarded() ? '' : 'none';
  show('daily');
}
function refreshGarage() {
  el('garWallet').textContent = `${T.wallet}: ₹${save.wallet}`;
  const list = el('skinList'); list.innerHTML = '';
  for (const s of SKINS) {
    const owned = save.owned.includes(s.id), using = save.skin === s.id;
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = `<span class="sw" style="background:#${s.body.toString(16).padStart(6, '0')};border-top:8px solid #${s.roof.toString(16).padStart(6, '0')}"></span><span class="nm">${s.name}</span>`;
    const b = document.createElement('button');
    const locked = !owned && save.level < s.lvl;
    b.textContent = using ? T.inUse : owned ? T.use : locked ? `🔒 ${T.unlockAt} ${s.lvl}` : '₹' + s.price;
    b.disabled = using || locked || (!owned && save.wallet < s.price);
    b.onclick = () => {
      if (!owned) { if (save.wallet < s.price || locked) return; save.wallet -= s.price; save.owned.push(s.id); Audio.init(); Audio.paid(); }
      save.skin = s.id; setSkin(s.id); writeSave(); refreshGarage();
    };
    row.appendChild(b); list.appendChild(row);
  }
  const ar = document.createElement('div'); ar.className = 'row';
  ar.innerHTML = `<span class="sw armor">🛡️</span><span class="nm">${T.armor} (${save.armor}/${ARMOR_COST.length})</span>`;
  const ab = document.createElement('button');
  const cost = ARMOR_COST[save.armor];
  ab.textContent = cost ? '₹' + cost : T.max;
  ab.disabled = !cost || save.wallet < cost;
  ab.onclick = () => { if (!cost || save.wallet < cost) return; save.wallet -= cost; save.armor++; Audio.init(); Audio.paid(); writeSave(); refreshGarage(); };
  ar.appendChild(ab); list.appendChild(ar);
}
function applyText() {
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = T[n.dataset.t]; });
}

let tutStep = 0, tutThenPlay = false;
function showTutorial(thenPlay) {
  tutStep = 0; tutThenPlay = thenPlay; renderTut(); show('tutorial');
}
function renderTut() {
  const [icon, title, body] = T.tut[tutStep];
  el('tutIcon').textContent = icon; el('tutTitle').textContent = title; el('tutBody').textContent = body;
  el('tutDots').innerHTML = T.tut.map((_, i) => `<span class="${i === tutStep ? 'on' : ''}"></span>`).join('');
  el('btnTutNext').textContent = tutStep < T.tut.length - 1 ? T.next : T.letsGo;
}
el('btnTutNext').onclick = () => {
  if (tutStep < T.tut.length - 1) { tutStep++; renderTut(); return; }
  save.tutorialDone = true; writeSave();
  if (tutThenPlay) startRun(); else show('menu');
};
el('btnHowTo').onclick = () => showTutorial(false);
el('btnPlay').onclick = () => { if (!save.tutorialDone) showTutorial(true); else startRun(); };
el('btnAgain').onclick = () => startRun();
el('btnGarage').onclick = () => { refreshGarage(); show('garage'); };
el('btnGarage2').onclick = () => { refreshGarage(); show('garage'); };
el('btnBack').onclick = () => show('menu');
el('btnMissions').onclick = () => { refreshMissions(); show('missions'); };
el('btnMissions2').onclick = () => { refreshMissions(); show('missions'); };
el('btnMisBack').onclick = () => show('menu');
el('btnDailyClaim').onclick = () => { Audio.init(); claimDaily(false); Audio.paid(); show('menu'); };
el('btnDaily2x').onclick = async () => {
  el('btnDaily2x').disabled = true;
  const ok = await SDK.rewarded('double_daily');
  Audio.init(); claimDaily(ok); Audio.paid(); if (ok) toast(T.doubled, 'good');
  el('btnDaily2x').disabled = false; show('menu');
};
el('btnMenu').onclick = () => show('menu');
el('btnHorn').addEventListener('pointerdown', (e) => { e.stopPropagation(); honk(); });
el('btnLeft').addEventListener('pointerdown', (e) => { e.stopPropagation(); moveLane(-1); });
el('btnRight').addEventListener('pointerdown', (e) => { e.stopPropagation(); moveLane(1); });
el('btnDouble').onclick = async () => {
  el('btnDouble').disabled = true;
  const ok = await SDK.rewarded('double_fare');
  if (ok && !G.doubled) {
    G.doubled = true; save.wallet += G.fare; writeSave();
    el('overFare').textContent = '₹' + (G.fare * 2); toast(T.doubled, 'good');
  }
  el('btnDouble').style.display = 'none'; el('btnDouble').disabled = false;
};

/* Pause / resume from YouTube */
SDK.onPause(() => { G.paused = true; Audio.paused = true; Audio.apply(); writeSave(); });
SDK.onResume(() => { G.paused = false; Audio.paused = false; Audio.apply(); last = performance.now(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { G.paused = true; Audio.paused = true; Audio.apply(); }
  else if (!SDK.inPlayables) { G.paused = false; Audio.paused = false; Audio.apply(); last = performance.now(); }
});

/* ---------------------------------------------------------------
 * 11. Boot
 * ------------------------------------------------------------- */
if (/[?&]test\b/.test(location.search)) window.__arr = { G, player, ents: () => entities, moveLane, save }; // automated tests only
(async function boot() {
  setSkin('delhi');
  requestAnimationFrame(loop); // first frame shows the street right away
  const [lang] = await Promise.all([SDK.language(), loadSave()]);
  const code = String(lang || 'en').slice(0, 2).toLowerCase();
  T = STR[code] || STR.en;
  document.documentElement.lang = STR[code] ? code : 'en';
  MT = MISSION_TEXT[code] || MISSION_TEXT.en;
  applyText();
  setSkin(save.skin);
  checkMissions(); checkDaily();
  if (dailyPending !== null) showDaily(); else show('menu');
  el('loading').classList.add('hidden');
  SDK.gameReady();
})();
