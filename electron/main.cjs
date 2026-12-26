// PhysicsLab 桌面外壳：用自定义协议 app:// 读取本地 dist，全程离线。
const { app, BrowserWindow, protocol, session, shell, Menu } = require('electron')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const ROOT = path.join(__dirname, '..', 'dist'), HOST = 'app://physicslab'
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.wasm': 'application/wasm', '.json': 'application/json', '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' }

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }])
app.commandLine.appendSwitch('force_high_performance_gpu') // 双显卡笔记本优先使用独立显卡
app.commandLine.appendSwitch('ignore-gpu-blocklist')
if (!app.requestSingleInstanceLock()) app.quit()

let win = null
function create() {
  win = new BrowserWindow({ width: 1480, height: 900, minWidth: 900, minHeight: 600, backgroundColor: '#f2f4ef', title: 'PhysicsLab 无限物理实验室', show: false, icon: path.join(__dirname, 'icon.png'), webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } })
  win.once('ready-to-show', () => win.show())
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) void shell.openExternal(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOST)) e.preventDefault() })
  win.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault() } if (i.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault() } })
  win.on('page-title-updated', e => e.preventDefault())
  void win.loadURL(HOST + '/index.html')
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } })
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  protocol.handle('app', async q => {
    const p = decodeURIComponent(new URL(q.url).pathname), f = path.normalize(path.join(ROOT, p === '/' ? 'index.html' : p))
    if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return new Response('', { status: 403 })
    try { return new Response(await readFile(f), { headers: { 'content-type': MIME[path.extname(f).toLowerCase()] ?? 'application/octet-stream' } }) } catch { return new Response('', { status: 404 }) }
  })
  const s = session.defaultSession, own = u => (u || '').startsWith('app://physicslab')
  // 只允许本程序页面使用摄像头和全屏，其余权限一律拒绝
  s.setPermissionRequestHandler((w, perm, cb, d) => cb(own(d.requestingUrl || w.getURL()) && (perm === 'fullscreen' || (perm === 'media' && !(d.mediaTypes || []).includes('audio')))))
  s.setPermissionCheckHandler((_w, perm, origin) => own(origin) && (perm === 'fullscreen' || perm === 'media'))
  // 离线保证：拦截所有网络请求
  s.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_d, cb) => cb({ cancel: true }))
  create()
})
app.on('window-all-closed', () => app.quit())
