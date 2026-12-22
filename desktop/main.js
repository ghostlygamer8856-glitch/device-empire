// Device Empire for Windows. Runs the game from files on this computer, so it works offline,
// and keeps itself up to date: it compares its files with the website and downloads the ones that changed.
const {app, BrowserWindow, protocol, net, shell, Menu, ipcMain} = require('electron'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const SITE = process.env.DE_SITE || 'https://ghostlygamer8856-glitch.github.io/device-empire/', EVERY = 20 * 60e3;
const TYPES = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', png: 'image/png', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/manifest+json'};
if (process.env.DE_DATA) app.setPath('userData', process.env.DE_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{scheme: 'app', privileges: {standard: true, secure: true, supportFetchAPI: true}}]);

const BASE = path.join(__dirname, 'game'), LIVE = path.join(app.getPath('userData'), 'game'), NEXT = LIVE + '-next';
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), read = d => { try { return JSON.parse(fs.readFileSync(path.join(d, 'version.json'), 'utf8')); } catch { return null; } };
const okName = f => /^[\w-]+(\/[\w.-]+)*(\.[\w]+)$/.test(f) && !f.includes('..');
let win = null, ready = null;

// the newest complete copy: the one that came with the app, or one downloaded later
const root = () => { const a = read(BASE), b = read(LIVE); return b && (!a || b.time > a.time) ? LIVE : BASE; };
function apply() { if (!ready) return false; fs.rmSync(LIVE, {recursive: true, force: true}); fs.renameSync(NEXT, LIVE); ready = null; return true; }

async function get(f) { const r = await net.fetch(SITE + f + '?t=' + Date.now(), {cache: 'no-store'}); if (!r.ok) throw new Error(f + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); }
async function check() {
  if (ready) return; const cur = root(), have = read(cur), want = JSON.parse((await get('version.json')).toString()); if (!have || want.id === have.id || want.time <= have.time) return;
  const names = Object.keys(want.files); if (!names.length || !names.every(okName) || !want.files['index.html']) throw new Error('odd file list');
  fs.rmSync(NEXT, {recursive: true, force: true}); let n = 0;
  for (const f of names) { // unchanged files are copied, changed ones downloaded, and every one is checked
    const old = path.join(cur, f); let b = null; try { b = fs.readFileSync(old); if (sha(b) !== want.files[f]) b = null; } catch {} if (!b) { b = await get(f); n++; } if (sha(b) !== want.files[f]) throw new Error('bad copy of ' + f);
    const to = path.join(NEXT, f); fs.mkdirSync(path.dirname(to), {recursive: true}); fs.writeFileSync(to, b);
  }
  fs.writeFileSync(path.join(NEXT, 'version.json'), JSON.stringify(want)); ready = want; console.log('update ready', want.id, n, 'files downloaded'); if (win) win.webContents.send('update-ready');
}
const tryCheck = () => check().catch(e => console.log('no update:', e.message));

function open() {
  win = new BrowserWindow({width: 1280, height: 800, minWidth: 420, minHeight: 600, backgroundColor: '#0d4650', title: 'Device Empire', icon: path.join(__dirname, 'icon.png'), show: false, webPreferences: {preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true}});
  win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({url}) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return {action: 'deny'}; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://game/')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL('app://game/index.html');
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', q => { let f = decodeURIComponent(new URL(q.url).pathname).replace(/^\/+/, '') || 'index.html'; const at = path.join(root(), f); if (!okName(f) || !at.startsWith(root() + path.sep)) return new Response('', {status: 404}); try { return new Response(fs.readFileSync(at), {headers: {'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store'}}); } catch { return new Response('', {status: 404}); } });
  // look for an update first, but never make anybody wait long for it
  await Promise.race([tryCheck(), new Promise(r => setTimeout(r, 6000))]); apply(); open(); setInterval(tryCheck, EVERY);
});
ipcMain.on('update-now', () => { if (win && apply()) win.webContents.reloadIgnoringCache(); });
app.on('window-all-closed', () => app.quit());
