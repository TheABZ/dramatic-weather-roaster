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
const hourlyFields = { uv: 'uv_index', rain: 'precipitation_probability' };
const valid = Number.isFinite;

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

function demoWeather(preset) {
  const [name, , , , temperature, feels, humidity, wind, gust, uv, rain, code] = preset;
  return { temperature, feels, humidity, wind, gust, uv, rain, code, demo: name };
}

async function findPlace(query) {
  const preset = demos.get(query.toLowerCase());
  let data;
  try {
    data = await getJSON(geocoding, { name: query, count: 1, language: 'en' });
  } catch {
    if (preset) return demoPlace(preset);
    throw new Error('City search is unavailable. Try again or choose one of the five demo cities.');
  }

  const place = data.results?.[0];
  if (!place) {
    if (preset) return demoPlace(preset);
    throw new Error('No city found. Check the spelling or try a nearby city.');
  }

  return {
    name: place.name,
    region: [...new Set([place.admin1, place.country].filter(part => part && part !== place.name))].join(', '),
    latitude: place.latitude,
    longitude: place.longitude,
  };
}

async function getWeather(place, demo) {
  try {
    const data = await getJSON(forecast, {
      latitude: place.latitude,
      longitude: place.longitude,
      current: Object.values(fields).join(','),
      hourly: Object.values(hourlyFields).join(','),
      timezone: 'auto',
      forecast_days: 1,
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
    });
    const hour = data.current?.time?.slice(0, 13);
    const index = data.hourly?.time?.findIndex(time => time.slice(0, 13) === hour);
    const weather = Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [key, data.current?.[field]]),
    );
    for (const [key, field] of Object.entries(hourlyFields)) {
      weather[key] = data.hourly?.[field]?.[index];
    }
    if (!valid(weather.temperature) || !valid(weather.code)) throw new Error('Incomplete forecast.');
    return weather;
  } catch {
    return demoWeather(demo);
  }
}

export async function weatherForCity(query) {
  const place = await findPlace(query);
  const demo = demos.get(query.toLowerCase()) ?? demos.get(place.name.toLowerCase()) ?? demos.get('lagos');
  return { place, weather: await getWeather(place, demo) };
}

export async function weatherForCoordinates(latitude, longitude) {
  const place = {
    name: 'Your location',
    region: 'Device coordinates',
    latitude,
    longitude,
  };
  return { place, weather: await getWeather(place, demos.get('lagos')) };
}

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
