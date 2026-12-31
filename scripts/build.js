// Merakit src/ menjadi www/ (webDir Capacitor)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const out = path.join(root, 'www');
const { version } = require(path.join(root, 'package.json'));

// Urutan penting: inti dulu, lalu plugin baru (otomatis), game.js terakhir
const CORE = ['sprites', 'map', 'core_state', 'core_ui', 'core_actions', 'raka'];
const all = fs.readdirSync(src).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const ORDER = [...CORE, ...all.filter(n => !CORE.includes(n) && n !== 'game').sort(), 'game'];

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true });
const tags = ORDER.map(n => {
  if (!fs.existsSync(path.join(src, n + '.js'))) throw new Error(`File hilang: src/${n}.js`);
  return `<script src="${n}.js"></script>`;
}).join('\n  ');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8')
  .replace('<!-- AUTO_PLUGINS -->', tags)
  .replace('__APP_VERSION__', 'v' + version);
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`Build v${version} selesai -> www/`);
