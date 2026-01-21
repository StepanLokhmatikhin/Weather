const $ = (id) => document.getElementById(id)

const cityInput = $('cityInput')
const btn = $('btn')
const hint = $('hint')
const errorBox = $('error')
const card = $('card')

const cityName = $('cityName')
const country = $('country')
const desc = $('desc')

const temp = $('temp')
const feels = $('feels')
const humidity = $('humidity')
const wind = $('wind')

function show(el) { el.classList.remove('hidden') }
function hide(el) { el.classList.add('hidden') }

function setError(message) {
  errorBox.textContent = message
  message ? show(errorBox) : hide(errorBox)
}

function capitalize(s) {
  if (!s) return s
  return s.charAt(0).toUpperCase() + s.slice(1)
}

async function loadWeather() {
  const city = cityInput.value.trim()
  setError('')
  hide(card)
  hint.innerHTML = 'Загрузка…'

  btn.disabled = true

  try {

    const w = await window.api.getCurrent(city)

    cityName.textContent = w.city || city
    country.textContent = w.country ? `, ${w.country}` : ''
    desc.textContent = capitalize(w.description || '')

    temp.textContent = `${Math.round(w.temp)}°C`
    feels.innerHTML = `Ощущается как <b>${Math.round(w.feelsLike)}°C</b>`
    humidity.textContent = `${w.humidity}%`
    wind.textContent = `${w.windSpeed} м/с`

    show(card)
    hint.innerHTML = 'Можете ввести другой город и нажать <b>Показать</b>.'
  } catch (e) {
    setError(e && e.message ? e.message : 'Ошибка')
    hint.innerHTML = 'Попробуйте снова.'
  } finally {
    btn.disabled = false
  }
}

btn.addEventListener('click', loadWeather)
cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadWeather()
})
