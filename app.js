// === STATE ===
let currentWeatherData = null;
let isCelsius = true;

// === LOCALSTORAGE KEYS ===
const HISTORY_KEY = 'weatherHistory';
const UNIT_KEY = 'weatherUnit';

async function getWeather(city) {
  const API_KEY = 'bd5e378503939ddaee76f12ad7a97608';

  const url =
    `https://api.openweathermap.org/data/2.5/weather?q=${city.toLowerCase()}&appid=${API_KEY}&units=metric`;

  try {
    showLoading(true);

    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('City not found! Please check spelling');
      }

      if (response.status === 401) {
        throw new Error('Invalid API key!');
      }

      throw new Error(`Error: ${response.status}`);
    }

    const data = await response.json();

    displayWeather(data);

  } catch (error) {

    if (
      error.name === 'TypeError' ||
      error.message.includes('Failed to fetch')
    ) {
      showError('Network error. Check your connection');
    } else {
      showError(error.message);
    }

  } finally {
    showLoading(false);
  }
}

function displayWeather(data) {
  currentWeatherData = data;

  const cityCountry =
    `${data.name}, ${data.sys.country}`;

  const temp =
    convertTemp(Math.round(data.main.temp));

  const feelsLike =
    convertTemp(Math.round(data.main.feels_like));

  const description =
    data.weather[0].description.charAt(0).toUpperCase() +
    data.weather[0].description.slice(1);

  document.getElementById('cityName').textContent =
    cityCountry;

  document.getElementById('lastUpdated').textContent =
    `Updated: ${new Date(data.dt * 1000).toLocaleTimeString()}`;

  document.getElementById('temperature').textContent =
    temp;

  document.getElementById('weatherDesc').textContent =
    description;

  document.getElementById('feelsLike').textContent =
    `Feels like: ${feelsLike}°`;

  document.getElementById('humidity').textContent =
    `${data.main.humidity}%`;

  document.getElementById('windSpeed').textContent =
    `${data.wind.speed} m/s`;

  document.getElementById('visibility').textContent =
    `${(data.visibility / 1000).toFixed(1)} km`;

  document.getElementById('pressure').textContent =
    `${data.main.pressure} hPa`;

  document.getElementById('weatherIcon').src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  document.getElementById('weatherIcon').alt =
    description;

  document.getElementById('unitLabel').textContent =
    isCelsius ? '°C' : '°F';

  document.getElementById('weatherCard').style.display =
    'block';

  document.getElementById('errorBox').style.display =
    'none';

  addToHistory(data.name);
}

function showLoading(show) {
  document.getElementById('loadingSpinner').style.display =
    show ? 'block' : 'none';

  document.getElementById('searchBtn').disabled =
    show;
}

function showError(message) {
  const errorBox =
    document.getElementById('errorBox');

  errorBox.textContent = message;
  errorBox.style.display = 'block';

  document.getElementById('weatherCard').style.display =
    'none';

  setTimeout(() => {
    errorBox.style.display = 'none';
  }, 4000);
}

function addToHistory(city) {
  let history =
    JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

  history =
    history.filter(
      item =>
        item.toLowerCase() !== city.toLowerCase()
    );

  history.unshift(city);

  history = history.slice(0, 5);

  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(history)
  );

  renderHistory();
}

function renderHistory() {
  const container =
    document.getElementById('searchHistory');

  container.innerHTML = '';

  const history =
    JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

  history.forEach(city => {

    const chip =
      document.createElement('div');

    chip.className = 'history-chip';

    const cityText =
      document.createElement('span');

    cityText.textContent = city;

    cityText.addEventListener('click', () => {
      getWeather(city);
    });

    const removeBtn =
      document.createElement('button');

    removeBtn.className = 'chip-remove';
    removeBtn.innerHTML = '&times;';

    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFromHistory(city);
    });

    chip.appendChild(cityText);
    chip.appendChild(removeBtn);

    container.appendChild(chip);
  });
}

function removeFromHistory(city) {
  let history =
    JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

  history =
    history.filter(
      item =>
        item.toLowerCase() !== city.toLowerCase()
    );

  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(history)
  );

  renderHistory();
}

function toggleUnit() {
  isCelsius = !isCelsius;

  localStorage.setItem(
    UNIT_KEY,
    JSON.stringify(isCelsius)
  );

  document.getElementById('unitToggle').textContent =
    isCelsius
      ? 'Switch to °F'
      : 'Switch to °C';

  document.getElementById('unitLabel').textContent =
    isCelsius ? '°C' : '°F';

  if (currentWeatherData) {
    displayWeather(currentWeatherData);
  }
}

function convertTemp(celsius) {
  if (isCelsius) {
    return Math.round(celsius);
  }

  return Math.round((celsius * 9 / 5) + 32);
}

function handleSearch() {
  const city =
    document
      .getElementById('cityInput')
      .value
      .trim();

  if (!city) {
    showError('Please enter a city name!');
    return;
  }

  getWeather(city);
}

function init() {

  const savedUnit =
    localStorage.getItem(UNIT_KEY);

  if (savedUnit !== null) {
    isCelsius = JSON.parse(savedUnit);
  }

  document.getElementById('unitToggle').textContent =
    isCelsius
      ? 'Switch to °F'
      : 'Switch to °C';

  document.getElementById('unitLabel').textContent =
    isCelsius ? '°C' : '°F';

  renderHistory();

  document
    .getElementById('searchBtn')
    .addEventListener('click', handleSearch);

  document
    .getElementById('cityInput')
    .addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleSearch();
      }
    });

  document
    .getElementById('unitToggle')
    .addEventListener('click', toggleUnit);

  getWeather('London');
}

init();