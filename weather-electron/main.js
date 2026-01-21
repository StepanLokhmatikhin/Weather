require('dotenv').config()

const { app, BrowserWindow, ipcMain, shell } = require('electron')
const path = require('path')
const https = require('https')

function httpsGetBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = []
        res.on('data', (chunk) => data.push(chunk))
        res.on('end', () => resolve(Buffer.concat(data)))
      })
      .on('error', reject)
  })
}

async function httpsGetJson(url) {
  const buf = await httpsGetBuffer(url)
  const text = buf.toString('utf-8')
  return JSON.parse(text)
}

ipcMain.handle('weather:getCurrent', async (_event, city) => {
  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) throw new Error('Нет OPENWEATHER_API_KEY в .env')
  if (!city || !city.trim()) throw new Error('Введите город')

  const q = encodeURIComponent(city.trim())
  const weatherUrl =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?q=${q}&appid=${apiKey}&units=metric&lang=ru`

  const data = await httpsGetJson(weatherUrl)

  if (String(data.cod) !== '200') {
    throw new Error(data.message || 'Ошибка запроса погоды')
  }

  return {
    city: data.name,
    country: data.sys?.country,
    temp: data.main?.temp,
    feelsLike: data.main?.feels_like,
    humidity: data.main?.humidity,
    windSpeed: data.wind?.speed,
    description: data.weather?.[0]?.description,
  }
})

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.on('ready-to-show', () => {
    win.show()
    win.center()
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'))
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
