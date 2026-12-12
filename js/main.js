import {
  conditionName, placeKey, suggestCities, weatherForCity, weatherForCoordinates, weatherForPlace,
} from './weather-api.js';
import { metric, misery, roastWeather, speed, temperature } from './roast-engine.js';
import { downloadCard, drawMascot, roastText } from './share-card.js';

const byId = id => document.getElementById(id);
const show = (id, text) => { byId(id).textContent = text; };
const cityButtons = [...byId('cities').querySelectorAll('button')];
const unitButtons = document.querySelectorAll('[data-unit]');
const recentKey = 'roaster:recent';
let unit = 'C';
let level = document.querySelector('input[name="level"]:checked').value;
let roll = 0;
let latest;
let opponent;
let card;
let primaryRequest = 0;
let rivalRequest = 0;
let recent = [];

try {
  const stored = JSON.parse(localStorage.getItem(recentKey));
  if (Array.isArray(stored)) {
    recent = stored.filter(place => place && typeof place.name === 'string' &&
      Number.isFinite(place.latitude) && Number.isFinite(place.longitude)).slice(0, 5);
  }
} catch { /* Private browsing can restrict storage. */ }

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function remember(place) {
  recent = [place, ...recent.filter(item => placeKey(item) !== placeKey(place))].slice(0, 5);
  try {
    localStorage.setItem(recentKey, JSON.stringify(recent));
  } catch { /* Recent cities still work in this tab. */ }
  renderRecent();
}

function renderRecent() {
  byId('recents').hidden = recent.length === 0;
  byId('recent').replaceChildren(...recent.map(place => {
    const sameName = recent.some(other => other !== place && place.name === other.name);
    const button = element('button', sameName ? `${place.name}, ${place.region}` : place.name);
    button.title = `${place.region} · ${place.latitude}, ${place.longitude}`;
    button.dataset.placeKey = placeKey(place);
    button.addEventListener('click', () => selectCity(place));
    return button;
  }));
}

function setupSearch(input, list, choose) {
  let timer;
  let version = 0;
  let active = -1;
  let matches = [];
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);

  function close() {
    clearTimeout(timer);
    version++;
    active = -1;
    matches = [];
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function submit(selection) {
    close();
    if (!selection) return;
    input.value = '';
    choose(selection);
  }

  async function search(query, request) {
    let results;
    let message = 'No cities found.';
    try {
      results = await suggestCities(query);
    } catch (error) {
      message = error.message;
      results = [];
    }
    if (request !== version) return;
    matches = results;
    list.replaceChildren(...results.map((place, i) => {
      const item = element('li', '');
      item.id = `${list.id}-${i}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.append(element('strong', place.name), element('small', place.region),
        element('small', `${place.latitude.toFixed(3)}°, ${place.longitude.toFixed(3)}°`));
      item.addEventListener('mousedown', event => event.preventDefault());
      item.addEventListener('click', () => submit(place));
      return item;
    }));
    if (!matches.length) list.append(element('li', message));
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  close();
  input.addEventListener('input', () => {
    close();
    const query = input.value.trim();
    if (query.length >= 2) timer = setTimeout(() => search(query, version), 250);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    }
    if (!matches.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    active = active < 0 && step < 0 ? matches.length - 1 : (active + step + matches.length) % matches.length;
    [...list.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', list.children[active].id);
    list.children[active].scrollIntoView({ block: 'nearest' });
  });
  input.addEventListener('blur', close);
  input.form.addEventListener('submit', event => {
    event.preventDefault();
    submit(matches[active] ?? input.value.trim());
  });
}

function makeCard({ place, weather }) {
  return {
    name: place.name, region: place.region, source: weather.demo ? 'DEMO WEATHER' : 'LIVE WEATHER',
    temp: temperature(weather.temperature, unit),
    condition: conditionName(weather.code),
    feels: Number.isFinite(weather.feels) ? `Feels like ${temperature(weather.feels, unit)}` : 'Feels like unavailable',
    metrics: [
      ['Humidity', metric(weather.humidity, '%')], ['Wind', speed(weather.wind, unit)],
      ['Rain chance', metric(weather.rain, '%')], ['UV index', metric(weather.uv)],
    ],
    roast: roastWeather(weather, level, roll, unit),
  };
}

function renderTimeline({ hours, rain: currentRain, time }) {
  const valid = hours.filter(hour => Number.isFinite(hour.temperature) && Number.isFinite(hour.rain));
  const best = valid.reduce((choice, hour) => !choice || misery(hour) < misery(choice) ? hour : choice, null);
  const strip = byId('hours');
  strip.replaceChildren(...hours.map((hour, index) => {
    const item = element('li', hour.time);
    const rain = element('span', metric(hour.rain, '%'));
    const previousRain = index ? hours[index - 1].rain : currentRain;
    const jump = Number.isFinite(previousRain) ? hour.rain - previousRain : 0;
    if (hour.rain >= 60 || jump >= 25) rain.className = 'spike';
    rain.setAttribute('aria-label', `Rain chance ${rain.textContent}`);
    item.append(element('strong', temperature(hour.temperature, unit).replace(unit, '')), rain);
    if (hour === best) item.className = 'best';
    return item;
  }));
  if (!best) {
    show('window', 'Hourly outlook unavailable.');
    return;
  }
  const end = String((Number(best.time.slice(0, 2)) + 1) % 24).padStart(2, '0') + best.time.slice(2);
  const day = best.time <= time ? ' tomorrow' : '';
  byId('window').replaceChildren('Least Terrible Window to Go Outside · ',
    element('strong', `${best.time}–${end}${day}`));
}

function renderBattle() {
  if (byId('battle').hidden || !opponent || !latest) return;
  const scores = byId('scores');
  const same = placeKey(latest.place) === placeKey(opponent.place);
  if (same) {
    scores.replaceChildren();
    show('battle-verdict', 'That’s the same place. Pick another opponent.');
    return;
  }
  const reports = [latest, opponent];
  const points = reports.map(report => misery(report.weather));
  const worst = Math.max(...points);
  const tie = points[0] === points[1];
  const names = reports.map(({ place }) => latest.place.name === opponent.place.name
    ? `${place.name}, ${place.region}` : place.name);
  scores.replaceChildren(...reports.map(({ place, weather }, i) => {
    const city = element('section', '');
    if (!tie && points[i] === worst) city.className = 'worse';
    city.append(
      element('h3', place.name),
      element('small', `${place.region} · ${weather.demo ? 'Demo' : 'Live'}`),
      element('strong', temperature(weather.temperature, unit)),
      element('p', conditionName(weather.code)),
      element('p', `Feels like ${temperature(weather.feels, unit)}`),
      element('p', `Rain ${metric(weather.rain, '%')} · UV ${metric(weather.uv)}`),
      element('p', `Gusts ${speed(weather.gust, unit)}`),
      element('b', `${points[i].toFixed(1)} misery points`),
    );
    return city;
  }));
  show('battle-verdict', tie ? 'A draw. Shared custody of the misery.' :
    `${names[points.indexOf(worst)]} has it worse today by ${Math.abs(points[0] - points[1]).toFixed(1)} misery points.`);
}

function render() {
  unitButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.unit === unit)));
  show('degree', `°${unit}`);
  if (!latest) return;
  card = makeCard(latest);
  const { weather, place } = latest;
  const { roast } = card;
  document.body.dataset.theme = roast.theme;
  drawMascot(byId('mascot'), roast.theme);
  show('source', card.source);
  show('place', card.name);
  show('region', card.region);
  show('temperature', card.temp.slice(0, -2));
  show('condition', card.condition);
  show('feels', card.feels);
  const ids = ['humidity', 'wind', 'rain', 'uv'];
  card.metrics.forEach(([, value], i) => show(ids[i], value));
  byId('wind').title = Number.isFinite(weather.gust) ? `Gusts up to ${speed(weather.gust, unit)}` : '';
  renderRoast();
  show('verdict', roast.verdict);
  byId('advice').replaceChildren(...roast.advice.map(text => element('li', text)));
  for (const button of cityButtons) {
    button.setAttribute('aria-pressed', String(button.textContent === placeKey(place)));
  }
  for (const button of byId('recent').children) {
    button.setAttribute('aria-pressed', String(button.dataset.placeKey === placeKey(place)));
  }
  renderTimeline(weather);
  renderBattle();
  for (const id of ['copy', 'download', 'reroll', 'compare']) byId(id).disabled = false;
}

function renderRoast() {
  show('roast', card.roast.line);
  show('roast-detail', card.roast.detail);
  show('share-status', '');
  show('report-status', `${card.name}. ${card.source}. ${card.roast.line}`);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    byId('roast').animate([{ opacity: .55, transform: 'translateY(3px)' }, { opacity: 1 }], { duration: 180 });
  }
}

function changeRoast() {
  if (!latest) return;
  card.roast = roastWeather(latest.weather, level, roll, unit);
  renderRoast();
}

function forecastFor(selection) {
  return typeof selection === 'string' ? weatherForCity(selection) : weatherForPlace(selection);
}

async function selectCity(selection, save = true) {
  const request = ++primaryRequest;
  byId('city').value = '';
  show('request-status', selection ? 'Checking the forecast…' : 'Finding your location…');
  byId('report').setAttribute('aria-busy', 'true');
  try {
    const result = await (selection ? forecastFor(selection) : locate());
    if (request !== primaryRequest) return;
    latest = result;
    roll = 0;
    if (save && selection) remember(result.place);
    show('request-status', result.weather.demo ? 'Live weather unavailable. Showing a demo forecast.' : '');
    byId('hours').scrollLeft = 0;
    render();
  } catch (error) {
    if (request === primaryRequest) show('request-status', error.message);
  } finally {
    if (request === primaryRequest) byId('report').removeAttribute('aria-busy');
  }
}

function locate() {
  if (!navigator.geolocation) throw new Error('Location is unavailable here. Try city search or open the app over HTTPS.');
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      resolve(weatherForCoordinates(coords.latitude, coords.longitude));
    }, error => {
      const message = error.code === 1 ? 'Location permission was denied. You can still search for a city.'
        : 'Your location couldn’t be determined. Try again or search for a city.';
      reject(new Error(message));
    }, { timeout: 10000, maximumAge: 120000, enableHighAccuracy: true });
  });
}

async function selectRival(selection, save = true) {
  const request = ++rivalRequest;
  byId('rival').value = '';
  opponent = null;
  show('scores', '');
  show('battle-verdict', '');
  show('battle-status', 'Checking the opposition…');
  try {
    const result = await forecastFor(selection);
    if (request !== rivalRequest) return;
    opponent = result;
    show('battle-status', '');
    if (save) remember(result.place);
    renderBattle();
  } catch (error) {
    if (request === rivalRequest) show('battle-status', error.message);
  }
}

function toggleBattle() {
  const battle = byId('battle');
  battle.hidden = !battle.hidden;
  byId('compare').setAttribute('aria-expanded', String(!battle.hidden));
  if (battle.hidden) {
    rivalRequest++;
    byId('compare').focus();
    return;
  }
  if (opponent) renderBattle();
  else selectRival(latest.place.name === 'London' ? 'Lagos' : 'London', false);
  byId('rival').focus({ preventScroll: true });
  battle.scrollIntoView({ block: 'nearest' });
}

setupSearch(byId('city'), byId('suggestions'), selectCity);
setupSearch(byId('rival'), byId('rival-results'), selectRival);
for (const button of cityButtons) {
  button.addEventListener('click', () => selectCity(button.textContent));
  const rival = element('button', button.textContent);
  rival.addEventListener('click', () => selectRival(button.textContent));
  byId('opponents').append(rival);
}

byId('locate').addEventListener('click', () => selectCity(null));
byId('compare').addEventListener('click', toggleBattle);
byId('close-battle').addEventListener('click', toggleBattle);
byId('reroll').addEventListener('click', () => {
  roll++;
  changeRoast();
});
unitButtons.forEach(button => button.addEventListener('click', () => {
  unit = button.dataset.unit;
  render();
}));
document.querySelectorAll('input[name="level"]').forEach(input => {
  input.addEventListener('change', () => {
    level = input.value;
    changeRoast();
  });
});

byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(roastText(card));
    show('share-status', 'Roast text copied.');
  } catch {
    show('share-status', 'Clipboard unavailable. You can still download the roast image.');
  }
});

byId('download').addEventListener('click', async () => {
  try {
    await downloadCard(card);
    show('share-status', 'Roast card downloaded.');
  } catch {
    show('share-status', 'Couldn’t create the roast image. Please try again.');
  }
});

renderRecent();
selectCity('Lagos', false);
