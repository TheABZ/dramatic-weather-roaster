const geocoding = 'https://geocoding-api.open-meteo.com/v1/search';
const forecast = 'https://api.open-meteo.com/v1/forecast';

const demos = new Map([
  ['lagos', ['Lagos', 'Nigeria', 6.45, 3.39, 34, 42, 77, 14, 25, 8, 22, 2]],
  ['london', ['London', 'United Kingdom', 51.51, -0.13, 13, 10, 87, 20, 38, 1, 92, 63]],
  ['new york', ['New York', 'United States', 40.71, -74.01, 20, 19, 49, 12, 21, 4, 9, 1]],
  ['tokyo', ['Tokyo', 'Japan', 35.68, 139.69, 26, 29, 89, 8, 16, 3, 36, 45]],
  ['dubai', ['Dubai', 'United Arab Emirates', 25.20, 55.27, 41, 46, 43, 17, 30, 10, 2, 0]],
]);

const fields = {
  temperature: 'temperature_2m',
  feels: 'apparent_temperature',
  humidity: 'relative_humidity_2m',
  wind: 'wind_speed_10m',
  gust: 'wind_gusts_10m',
  code: 'weather_code',
};

export function conditionName(code) {
  const names = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
    56: 'Light freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
    66: 'Light freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
    77: 'Snow grains', 80: 'Light rain showers', 81: 'Rain showers', 82: 'Heavy rain showers',
    85: 'Light snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
    96: 'Thunderstorm with hail', 99: 'Severe thunderstorm with hail',
  };
  return names[code] ?? 'Unknown conditions';
}

const cache = new Map();
const pending = new Map();
const ttl = 10 * 60 * 1000;

async function cached(key, fetchValue) {
  const id = `roaster:v1:${key}`;
  let entry = cache.get(id);
  if (!entry) {
    try {
      entry = JSON.parse(sessionStorage.getItem(id));
    } catch { /* Storage can be disabled. */ }
  }
  if (entry?.expires > Date.now()) {
    cache.set(id, entry);
    return entry.value;
  }
  if (pending.has(id)) return pending.get(id);
  const request = fetchValue().then(value => {
    const record = { value, expires: Date.now() + ttl };
    cache.set(id, record);
    try {
      sessionStorage.setItem(id, JSON.stringify(record));
    } catch { /* The memory cache still works. */ }
    return value;
  }).finally(() => pending.delete(id));
  pending.set(id, request);
  return request;
}

async function getJSON(endpoint, parameters) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(parameters);
  const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error('Weather service unavailable.');
  return response.json();
}

function demoPlace([name, region, latitude, longitude]) {
  return { name, region, latitude, longitude };
}

function matchingPreset({ name, latitude, longitude }) {
  const preset = demos.get(name.toLowerCase());
  // A geocoded city center may differ slightly from the quick pick's rounded coordinates.
  if (preset && Math.abs(latitude - preset[2]) < .05 && Math.abs(longitude - preset[3]) < .05) {
    return preset;
  }
}

export function placeKey(place) {
  const preset = matchingPreset(place);
  return preset ? preset[0] : `${place.latitude},${place.longitude}`;
}

export async function suggestCities(query) {
  const term = query.trim().toLowerCase();
  if (term.length < 2) return [];
  try {
    return await cached(`city:${term}`, async () => {
      const data = await getJSON(geocoding, { name: query.trim(), count: 5, language: 'en' });
      return (data.results ?? []).map(({ name, admin1, country, latitude, longitude }) => ({
        name, latitude, longitude,
        region: [...new Set([admin1, country].filter(part => part && part !== name))].join(', '),
      }));
    });
  } catch {
    const matches = [...demos.values()].map(demoPlace).filter(place => place.name.toLowerCase().startsWith(term));
    if (matches.length) return matches;
    throw new Error('City search unavailable. Try a quick pick or a recent city.');
  }
}

function clockFor(timeZone) {
  const format = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone,
  });
  return seconds => format.format(seconds * 1000);
}

function demoWeather(preset) {
  const [name, , , , temperature, feels, humidity, wind, gust, uv, rain, code] = preset;
  const zones = {
    Lagos: 'Africa/Lagos', London: 'Europe/London', 'New York': 'America/New_York',
    Tokyo: 'Asia/Tokyo', Dubai: 'Asia/Dubai',
  };
  const clock = clockFor(zones[name]);
  const now = Date.now() / 1000;
  const sunlight = hour => Math.max(0, Math.round(uv * Math.sin((hour - 6) * Math.PI / 12)));
  const hours = Array.from({ length: 12 }, (_, i) => {
    const time = clock((Math.floor(now / 3600) + i + 1) * 3600);
    const hour = Number(time.slice(0, 2));
    const change = Math.round(3 * Math.cos((hour - 14) * Math.PI / 12));
    return {
      time, temperature: temperature + change, feels: feels + change, gust, humidity,
      rain: Math.min(100, Math.max(0, rain + [0, 8, 28, 14, -6, -22][i % 6])),
      uv: sunlight(hour),
    };
  });
  const time = clock(now);
  return { temperature, feels, humidity, wind, gust, uv: sunlight(Number(time.slice(0, 2))), rain, code, demo: name, hours, time };
}

const hourlyFields = {
  temperature: fields.temperature, feels: fields.feels, gust: fields.gust, humidity: fields.humidity,
  uv: 'uv_index', rain: 'precipitation_probability', code: fields.code,
};

async function fetchForecast({ latitude, longitude }) {
  const { current, hourly, timezone } = await getJSON(forecast, {
    latitude, longitude,
    current: Object.values(fields).join(','),
    hourly: Object.values(hourlyFields).join(','),
    timezone: 'auto', timeformat: 'unixtime', forecast_days: 2,
    temperature_unit: 'celsius', wind_speed_unit: 'kmh',
  });
  // Match absolute instants first, then format in the city's local time (including DST).
  const clock = clockFor(timezone);
  const index = hourly.time.findLastIndex(time => time <= current.time);
  if (index < 0 || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.weather_code)) {
    throw new Error('Incomplete forecast.');
  }
  const weather = {
    time: clock(current.time), uv: hourly.uv_index?.[index], rain: hourly.precipitation_probability?.[index],
    hours: hourly.time.slice(index + 1, index + 13).map((time, i) => {
      const hour = { time: clock(time) };
      for (const [key, field] of Object.entries(hourlyFields)) {
        hour[key] = hourly[field]?.[index + i + 1];
      }
      return hour;
    }),
  };
  for (const [key, field] of Object.entries(fields)) weather[key] = current[field];
  return weather;
}

export async function weatherForPlace(place) {
  try {
    const weather = await cached(`forecast:${placeKey(place)}`, () => fetchForecast(place));
    return { place, weather };
  } catch {
    const preset = matchingPreset(place);
    if (preset) {
      return { place, weather: demoWeather(preset) };
    }
    throw new Error(`Forecast unavailable for ${place.name}. Try again or choose a demo city.`);
  }
}

export async function weatherForCity(query) {
  const preset = demos.get(query.trim().toLowerCase());
  const place = preset ? demoPlace(preset) : (await suggestCities(query))[0];
  if (!place) throw new Error('No city found. Check the spelling or try a nearby city.');
  return weatherForPlace(place);
}

export function weatherForCoordinates(latitude, longitude) {
  return weatherForPlace({ name: 'Your location', region: 'Device coordinates', latitude, longitude });
}
