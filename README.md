# Dramatic Weather Roaster

Real weather, unnecessary commentary. Get a local forecast, a roast, and a sarcastic survival checklist with a verdict on leaving the house.

[Open Dramatic Weather Roaster on GitHub Pages](https://theabz.github.io/dramatic-weather-roaster/)

## Find your forecast

- Start in Lagos or pick London, New York, Tokyo, or Dubai. Type at least two characters for autocomplete. After a 250 ms pause, the app shows up to five matches with regions, countries, and coordinates. Click a match or use the arrow keys and Enter.
- **Recent** keeps the last five distinct cities you chose in either search or the quick picks. The most recent appears first. The list uses `localStorage` and excludes device locations.
- **Roast My Exact Location** requests permission to send your coordinates to Open-Meteo. Device coordinates can appear in the tab’s forecast cache.
- **°C / °F** switches temperatures and wind units (km/h or mph) across the forecast, comparison, and shared cards.
- Choose **Mildly Judgmental**, **Brutally Honest**, or **Unhinged Meteorologist**. **New Roast (Re-Roll)** cycles through matching lines from a bank of 108. The selection uses local time, feels-like temperature, humidity, gusts, UV, rain probability, and weather codes.

## Plan your escape

**Hourly Regret Timeline** shows the next 12 full hours in the city’s local time. Swipe or scroll the strip on smaller screens. Blue badges flag rain probabilities of at least 60% or jumps of 25 percentage points. The highlighted **Least Terrible Window to Go Outside** is the first hour with the lowest discomfort score.

**Compare Two Cities** opens City Battle. Choose the first city in the main search and the opponent in the battle panel. The verdict compares current conditions side by side. Higher misery points mean worse conditions, and equal scores produce a draw.

Both features use the same playful scoring formula. It adds points for apparent temperatures outside 17–24°C, humidity above 65% in warm weather, gusts over 25 km/h, UV above 3, rain probability, wet weather codes, and thunderstorms. The result is rounded to the nearest tenth of a point.

## Share a roast

**Download Roast Card (PNG)** draws a 2×, 1440-pixel-wide image with the current theme, mascot, weather metrics, units, and selected roast. **Copy Roast Text** puts the forecast, roast, verdict, and checklist on the clipboard. Clipboard access and geolocation require HTTPS or localhost and browser permission.

## Caching and fallback

Successful geocoding and forecast responses are cached in memory and in `sessionStorage` for 10 minutes. Search keys use normalized city queries. Forecast keys use coordinates or a matching quick-pick city. Repeated requests in flight share one network call. Reloading the tab can reuse fresh results. Changing the roast level, re-rolling, and converting units all use the displayed data locally.

If the APIs are unavailable, the five quick picks have clearly labeled demo forecasts and illustrative hourly data. Other locations show an error when a forecast cannot be retrieved. Demo results never replace a live cache entry.

## Run locally

The site uses static HTML, CSS, and vanilla JavaScript modules. It requires no packages, API keys, or build step. From the repository root, run

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000/` in a modern browser. GitHub Pages deploys the root of `main`. Relative asset paths also work under the repository’s Pages path.

## Weather data

City search uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api). Current conditions and hourly forecasts come from the [Open-Meteo Forecast API](https://open-meteo.com/en/docs).
