import { conditionName, weatherForCity, weatherForCoordinates } from './weather-api.js';
import { metric, roastWeather } from './roast-engine.js';

const byId = id => document.getElementById(id);
const show = (id, text) => { byId(id).textContent = text; };
const cityButtons = [...byId('cities').querySelectorAll('button')];
const themes = {
  heat: { banner: '#ffd565', accent: '#ad3c24' },
  rain: { banner: '#b9d0e4', accent: '#315171' },
  haze: { banner: '#d8cf8c', accent: '#5b4c1f' },
  clear: { banner: '#ace0cc', accent: '#155c52' },
  cold: { banner: '#d2d4f5', accent: '#464782' },
};

let latest;
let activeRequest = 0;
let level = document.querySelector('input[name="level"]:checked').value;
let animation;

function sourceLabel(place, weather) {
  if (!weather.demo) return 'LIVE WEATHER';
  return weather.demo === place.name ? 'DEMO WEATHER' : `DEMO WEATHER · ${weather.demo.toUpperCase()} PRESET`;
}

function render() {
  if (!latest) return;
  const { place, weather } = latest;
  const roast = roastWeather(weather, level);
  document.body.dataset.theme = roast.theme;
  show('source', sourceLabel(place, weather));
  show('place', place.name);
  show('region', place.region);
  show('temperature', metric(weather.temperature));
  show('condition', conditionName(weather.code));
  show('feels', Number.isFinite(weather.feels) ? `Feels like ${metric(weather.feels, '°C')}` : '');
  show('humidity', metric(weather.humidity, '%'));
  show('wind', metric(weather.wind, ' km/h'));
  byId('wind').title = Number.isFinite(weather.gust) ? `Gusts up to ${metric(weather.gust, ' km/h')}` : '';
  show('rain', metric(weather.rain, '%'));
  show('uv', metric(weather.uv));
  show('roast', roast.line);
  show('roast-detail', roast.detail);
  show('verdict', roast.verdict);
  byId('advice').replaceChildren(...roast.advice.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  for (const button of cityButtons) {
    button.setAttribute('aria-pressed', String(button.textContent === place.name));
  }
  show('share-status', '');
  show('report-status', `${place.name}. ${sourceLabel(place, weather)}. ${roast.line}`);
  byId('copy').disabled = false;
  byId('download').disabled = false;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animation?.cancel();
    animation = byId('report').animate([
      { opacity: .62, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 220, easing: 'ease-out' });
  }
}

async function loadWeather(getForecast, status) {
  const request = ++activeRequest;
  show('request-status', status);
  byId('report').setAttribute('aria-busy', 'true');
  try {
    const result = await getForecast();
    if (request !== activeRequest) return;
    latest = result;
    show('request-status', result.weather.demo ? 'Live weather unavailable. Showing a demo forecast.' : '');
    render();
  } catch (error) {
    if (request === activeRequest) show('request-status', error.message || 'Weather is unavailable. Try again.');
  } finally {
    if (request === activeRequest) byId('report').removeAttribute('aria-busy');
  }
}

function loadCity(city) {
  if (city) loadWeather(() => weatherForCity(city), `Checking the forecast for ${city}…`);
}

function locate() {
  if (!navigator.geolocation) throw new Error('Location is unavailable here. Use city search or open the app over HTTPS.');
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      resolve(coords);
    }, error => {
      const message = error.code === 1 ? 'Location permission was denied. You can still search for a city.'
        : 'Your location couldn’t be determined. Try again or search for a city.';
      reject(new Error(message));
    }, { timeout: 10000, maximumAge: 120000, enableHighAccuracy: true });
  });
}

byId('search-form').addEventListener('submit', event => {
  event.preventDefault();
  const query = byId('city').value.trim();
  if (!query) {
    show('request-status', 'Enter a city name to search.');
    return;
  }
  loadCity(query);
});

for (const button of cityButtons) {
  button.addEventListener('click', () => {
    byId('city').value = '';
    loadCity(button.textContent);
  });
}

byId('locate').addEventListener('click', () => {
  byId('city').value = '';
  loadWeather(async () => {
    const { latitude, longitude } = await locate();
    return weatherForCoordinates(latitude, longitude);
  }, 'Finding your location and checking the forecast…');
});

document.querySelectorAll('input[name="level"]').forEach(input => {
  input.addEventListener('change', () => {
    level = input.value;
    render();
  });
});

function wrapText(text, context, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function createCard({ place, weather }, roast) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const theme = themes[roast.theme];
  const width = 960;
  const inset = 56;
  const available = width - 2 * inset;

  function block(text, font, lineHeight, color) {
    context.font = font;
    return { lines: wrapText(text, context, available), font, lineHeight, color };
  }

  const title = block(place.name, 'bold 72px Georgia', 75, '#231d19');
  const region = block(place.region, '25px system-ui', 31, '#231d19');
  const heading = block(`“${roast.line}”`, 'bold 47px Georgia', 54, '#231d19');
  const detail = block(roast.detail, '26px system-ui', 34, '#63524a');
  const advice = roast.advice.map(text => block(`✓  ${text}`, '23px system-ui', 31, '#231d19'));
  const heightOf = part => part.lines.length * part.lineHeight;
  const split = 131 + heightOf(title) + heightOf(region) + 114;
  canvas.width = width;
  canvas.height = split + 222 + heightOf(heading) + heightOf(detail)
    + advice.reduce((height, part) => height + heightOf(part) + 6, 0);
  context.textBaseline = 'top';

  function print(text, x, y, font, color) {
    context.font = font;
    context.fillStyle = color;
    context.fillText(text, x, y);
  }

  function printBlock(part, y) {
    for (const line of part.lines) {
      print(line, inset, y, part.font, part.color);
      y += part.lineHeight;
    }
    return y;
  }

  context.fillStyle = '#fffcf5';
  context.fillRect(0, 0, width, canvas.height);
  context.fillStyle = theme.banner;
  context.fillRect(0, 0, width, split);
  print('DRAMATIC WEATHER ROASTER', inset, 39, 'bold 25px system-ui', '#231d19');
  print(sourceLabel(place, weather), inset, 84, 'bold 20px system-ui', theme.accent);
  let y = printBlock(title, 126);
  y = printBlock(region, y);
  print(metric(weather.temperature, '°C'), inset, y + 5, 'bold 52px Georgia', '#231d19');
  const condition = [conditionName(weather.code),
    Number.isFinite(weather.feels) ? `Feels like ${metric(weather.feels, '°C')}` : ''].filter(Boolean);
  print(condition.join('  ·  '), inset, y + 67, '24px system-ui', '#231d19');

  const metrics = [
    `Humidity ${metric(weather.humidity, '%')}`,
    `Wind ${metric(weather.wind, ' km/h')}`,
    `Rain ${metric(weather.rain, '%')}`,
    `UV ${metric(weather.uv)}`,
  ];
  print(metrics.join('  ·  '), inset, split + 24, 'bold 23px system-ui', '#231d19');
  print('THE ROAST', inset, split + 73, 'bold 20px system-ui', theme.accent);
  y = printBlock(heading, split + 106);
  y = printBlock(detail, y + 6);
  print(`SHOULD YOU LEAVE YOUR HOUSE?  ${roast.verdict}`, inset, y + 14, 'bold 19px system-ui', theme.accent);
  y += 49;
  for (const part of advice) y = printBlock(part, y) + 6;
  print('Weather data by Open-Meteo', inset, y + 12, '17px system-ui', '#63524a');

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('PNG creation failed'));
    }, 'image/png');
  });
}

function roastText({ place, weather }, roast) {
  return [
    `${place.name} · ${metric(weather.temperature, '°C')} · ${sourceLabel(place, weather)}`,
    roast.line, roast.detail, `Should you leave your house? ${roast.verdict}.`,
    ...roast.advice, 'Dramatic Weather Roaster · Weather data by Open-Meteo',
  ].join('\n');
}

byId('copy').addEventListener('click', async () => {
  const report = latest;
  const roast = roastWeather(report.weather, level);
  try {
    if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) throw new Error('Image clipboard unavailable');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': createCard(report, roast) })]);
    show('share-status', 'Roast image copied.');
  } catch {
    try {
      await navigator.clipboard.writeText(roastText(report, roast));
      show('share-status', 'Roast copied as text.');
    } catch {
      show('share-status', 'Clipboard unavailable. You can still download the roast image.');
    }
  }
});

byId('download').addEventListener('click', async () => {
  const report = latest;
  const roast = roastWeather(report.weather, level);
  try {
    const blob = await createCard(report, roast);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const name = report.place.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    link.download = `${name || 'weather'}-roast.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    show('share-status', 'Roast image downloaded.');
  } catch {
    show('share-status', 'Couldn’t create the roast image. Please try again.');
  }
});

loadCity('Lagos');
