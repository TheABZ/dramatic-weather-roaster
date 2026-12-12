# Dramatic Weather Roaster

Real weather, unnecessary commentary. Search for a city and get the forecast, an attitude problem, and a sarcastic survival checklist. [Open on GitHub Pages](https://theabz.github.io/dramatic-weather-roaster/).

## Features

- Search Open-Meteo’s city database, jump to Lagos, London, New York, Tokyo, or Dubai, or use your device location.
- See current temperature, feels-like temperature, humidity, wind, gusts, and conditions, plus the current hour’s rain probability and UV index.
- Switch between Mildly Judgmental, Brutally Honest, and Unhinged Meteorologist. The colors, roast, checklist, and verdict respond to the weather.
- Copy a Canvas roast card to the clipboard or download it as a PNG. When image clipboard access is unavailable, the copy button tries plain text.
- Clearly labeled demo forecasts keep the five quick picks usable if Open-Meteo is unreachable.

## Run locally

This is a static HTML, CSS, and JavaScript site. It needs no packages, API keys, or build step. From the repository root, run:

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000/` in a modern browser. Clipboard images and geolocation require a secure context, such as localhost or HTTPS. Geolocation is opt-in and sends coordinates to Open-Meteo to request a forecast.

To publish, configure GitHub Pages to deploy from the root of the `main` branch. All application asset paths are relative, so the site also runs under the repository’s Pages path.

## Weather data

City search uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api). Observations and forecasts use the [Open-Meteo Forecast API](https://open-meteo.com/en/docs). The demo presets are illustrative.
