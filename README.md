SkyLens: Your window to the sky.
SkyLens is a sophisticated, full-stack weather application that combines high-precision meteorological data with a modern Glassmorphism design. Built for real-time tracking, it provides a comprehensive overview of current conditions and future forecasts through a sleek, frosted-glass interface.

 Key Features
Modern Glassmorphism UI: A visually stunning, translucent interface that prioritizes readability and aesthetic appeal.
Dual-Unit Support: Integrated toggle for seamless switching between Celsius (°C) and Fahrenheit (°F).
Dynamic Solar Tracking: Real-time display of Sunrise and Sunset times based on the local timezone.
Advanced Metrics: High-accuracy reporting for Humidity (%), Wind Speed (m/s), and "Feels Like" temperatures.
5-Day Extended Forecast: A dedicated forecast tray providing visual weather trends for the upcoming week.
Live Synchronization: Includes a "Last Updated" timestamp to ensure data freshness.

 Technical Stack
Frontend: HTML5, CSS3 , JavaScript (Fetch API)
Backend: Node.js & Express.js
API Integration: OpenWeatherMap API (Current & Forecast Data)

Design: Glassmorphism CSS Principles

Live Demo: https://skylens-swpk.onrender.com/

## Running locally

Set `WEATHER_API_KEY` in a `.env` file in the backend project directory before starting the server:

```env
WEATHER_API_KEY=your_openweathermap_api_key
```

Install dependencies with `npm install`, then start the server with `npm start`. Keep `.env` private and do not put the key in frontend code.

For Render, add `WEATHER_API_KEY` under the service's **Environment** settings using the same exact variable name, then redeploy or restart the service. The key must be active for the OpenWeatherMap current-weather and forecast endpoints.
