const { app, BrowserWindow, ipcMain, shell } = require('electron')
const path = require('path')
const { fork } = require('child_process')
const fs = require('fs')

// Disable sandbox for Ubuntu 24.04 compatibility
app.commandLine.appendSwitch('no-sandbox')

// Globals
let mainWindow
let serverProcess
const SERVER_PORT = 3001

// Setup environment
process.env.NODE_ENV = process.env.NODE_ENV || 'production'
const isDev = !app.isPackaged

// Calculate paths
const isPackaged = app.isPackaged

if (isPackaged) {
  // Point to unpacked server script
  SERVER_SCRIPT = path.join(process.resourcesPath, 'app.asar.unpacked', 'server', 'index.cjs')
} else {
  SERVER_SCRIPT = path.join(__dirname, '../server/index.cjs')
}
const FRONTEND_DIST = path.join(__dirname, '../dist')

function startServer() {
  console.log('Starting server from:', SERVER_SCRIPT)
  
  if (!fs.existsSync(SERVER_SCRIPT)) {
    console.error('Server script not found!', SERVER_SCRIPT)
    return
  }

  // Spawn server as a child process
  serverProcess = fork(SERVER_SCRIPT, [], {
    env: { 
      ...process.env, 
      PORT: SERVER_PORT,
      USER_DATA_PATH: app.getPath('userData') // Pass writable path to server
    },
    cwd: path.dirname(SERVER_SCRIPT), // Explicitly set CWD to server directory
    stdio: ['pipe', 'pipe', 'pipe', 'ipc']
  })

  serverProcess.on('message', (msg) => {
    console.log('Server message:', msg)
  })

  serverProcess.stdout.on('data', (data) => console.log(`[Server]: ${data}`))
  serverProcess.stderr.on('data', (data) => console.error(`[Server Error]: ${data}`))
}

function stopServer() {
  if (serverProcess) {
    console.log('Stopping server...')
    serverProcess.kill()
    serverProcess = null
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    frame: false, // Frameless for custom UI
    backgroundColor: '#0f172a', // Matches app bg
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, '../public/icon.png') // Assuming icon exists (optional)
  })

  // IPC Handlers for Window Controls
  ipcMain.on('window-min', () => mainWindow.minimize())
  ipcMain.on('window-max', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize()
    else mainWindow.maximize()
  })
  ipcMain.on('window-close', () => mainWindow.close())

  // Force DevTools for debugging
  mainWindow.webContents.openDevTools({ mode: 'detach' })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    // In production, load the built html
    mainWindow.loadFile(path.join(FRONTEND_DIST, 'index.html'))
  }

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

app.whenReady().then(() => {
  startServer()
  // Wait a bit for server to start before creating window? 
  // actually frontend retries or just waits, standard browser behavior.
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  stopServer()
})
