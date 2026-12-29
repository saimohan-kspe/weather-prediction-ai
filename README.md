# SkyCast

**Live website:** [Open SkyCast Project 18](https://skycast-project18.vercel.app)

Created by Mohan.

**Contributor** · <a href="https://github.com/Bhavagnya-ctrl"><img src="https://github.com/Bhavagnya-ctrl.png?size=64" width="32" height="32" align="middle" alt=""> @Bhavagnya-ctrl</a>
SkyCast Project 18 is a collaborative weather dashboard built with Next.js 15.

A Next.js 15 App Router weather dashboard inspired by the supplied Aurora liquid-glass design. Real illustrative photographs, animated weather layers, and live forecast data. No weather values are hardcoded. The default city and suggested saved city coordinates are fixed, not their weather.
 
## Setup
Requires Node.js 22+ and npm.
```bash
npm ci
npm run dev
```
Open http://localhost:3000. Use location permission, or search a city. Saved locations, units and theme persist locally; notifications are opt-in and only run while the app is open. 
```bash
npm run typecheck
npm test
npm run build
npm start
```
 
## API / data
- GET /api/weather?lat=17.385&lon=78.4867 — forecast and current air quality. 10-day daily and 240-hour hourly forecast; current conditions, UTF local timestamps, wind, pressure, visibility, UV, humidity. Air quality is independently optional when its provider fails.
- GET /api/search?q=Hyderabad — geocoding via Open-Meteo.
- Server routes validate parameters and provider output with Zod, enforce per-instance IP rate limits, use Next fetch caching (10 min weather / 30 min AQ / 60 min geocoding), round coordinates to 3 decimal places, time out after 12 seconds, and never send secret keys to the browser. No secret is needed by the Open-Meteo non-commercial API. WEATHER_API_KEY is a placeholder only, not consumed by this provider. A commercial launch must comply with Open-Meteo's paid commercial license and update endpoint/auth configuration. Use a shared distributed rate limiter (e.g. Redis) for multi-instance production; the included map is best-effort per server instance.
- Weather code mapping is ordinary deterministic UI logic. The latest received model forecast is not an onsite sensor or official warning. Precipitation outlook is a point forecast, not radar. Maps are omitted from the interface.
- Backgrounds are mood illustrations, not actual local webcam imagery. 
- Notifications need permission, supported browser and secure origin. No service worker or background push; no claim of official warnings.
 
## Attribution
Forecast and geocoding: https://open-meteo.com/ (CC BY 4.0; free endpoint for non-commercial use). Air quality: Copernicus Atmosphere Monitoring Service (CAMS), via https://open-meteo.com/en/docs/air-quality-api .
Photographs from Pexels, https://www.pexels.com/license/ . Each downloaded photograph is credited on About.
- Storm: https://www.pexels.com/photo/15876268/
- Rain: https://www.pexels.com/photo/15171911/
- Sunny: https://www.pexels.com/photo/4493156/
- Cloudy: https://www.pexels.com/photo/14197176/
- Night: https://www.pexels.com/photo/7473737/
- Snow: https://www.pexels.com/photo/28614305/
- Fog: https://www.pexels.com/photo/10530961/
 
## Vercel deployment
Create a Git repository with this folder (never commit .env.local). Import it into Vercel → New Project → Next.js preset → Deploy. Node 22 or later. No environment variable needed on free non-commercial endpoints. Or authenticate with the Vercel CLI using `npx vercel login`, then `npx vercel` for preview and `npx vercel --prod` when ready. Test geolocation on HTTPS. Review provider limits and licensing before public launch.

## Location and saved places
The browser requests a new high-accuracy position and selects the best fix within 15 seconds. The shown uncertainty is the browser's reported accuracy; actual weather uses the device coordinates (rounded to three decimals server-side), not nearby city coordinates. A nearby city label is approximate, derived locally on our server from [GeoNames cities15000](https://download.geonames.org/export/dump/) (CC BY 4.0, https://www.geonames.org/). GPS data is not persistently saved unless the user expressly pins the location; a previously authorized device selection is refreshed on reload. Saved locations are device-local, with a maximum of 12. The glass navigation is an original adapted implementation inspired by the [21st.dev DockMorph component](https://21st.dev/@ruixen.ui/components/dock-morph); source code access was unavailable.

## Project 18 review: AI rainfall analysis
This separate review adds a sidebar module. It never changes the operational weather forecast. The historical mode requests ~730 days of Open-Meteo ERA5 reanalysis via the server, groups complete local-date samples, computes average daily humidity and signed daily mean sea-level pressure drop, and sums hourly rain. A chronological 80/20 split separates training and evaluation; history mode uses standardized features for gradient methods, least squares, Gaussian naive Bayes, logistic regression, and a single sigmoid neuron trained with SGD. Tomorrow's forecast humidity and pressure change may populate inputs; these are not independently observed advance features. Metrics measure reanalysis holdout performance, not a calibrated operational weather forecast.
The isolated textbook mode reproduces the five-day illustrative classroom dataset and CO1–CO6 hand results (not real weather data). The Python verification script is downloadable, along with CSV and a computed CO-wise report. Rainy class means daily rain ≥20 mm, not any precipitation. No map or live-model tag has been restored. Source: Open-Meteo historical API, https://open-meteo.com/en/docs/historical-weather-api; Dr M Nagesh, Mathematics for AI, Project 18, pp. 302–317.
