require('dotenv').config();

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

function getErrorDetails(error) {
  const status = error.response && error.response.status;
  const code = error.code;
  const message = error.response && error.response.data && error.response.data.message;

  console.error('OpenWeatherMap request failed', { status, code, message });

  if (status === 404) {
    return { status: 404, error: 'City not found. Check the spelling and try again.' };
  }
  if (status === 401) {
    return { status: 502, error: 'Weather provider authentication failed. Please contact support.' };
  }
  if (status === 429) {
    return { status: 503, error: 'Weather service is temporarily rate-limited. Please try again later.' };
  }

  return { status: 502, error: 'Weather provider is unavailable. Please try again later.' };
}

function createApp({ weatherClient = axios, apiKey = process.env.WEATHER_API_KEY } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.static(path.join(__dirname, 'public')));

  async function fetchWeather(res, url, params, serviceName) {
    if (typeof apiKey !== 'string' || !apiKey.trim()) {
      console.error(`Cannot fetch ${serviceName}: WEATHER_API_KEY is not configured`);
      return res.status(503).json({
        error: 'Weather service is not configured. Please contact support.'
      });
    }

    try {
      const response = await weatherClient.get(url, {
        params: { ...params, appid: apiKey.trim(), units: 'metric' }
      });
      return res.json(response.data);
    } catch (error) {
      const details = getErrorDetails(error);
      return res.status(details.status).json({ error: details.error });
    }
  }

  app.get('/weather', async (req, res) => {
    const city = req.query.city;
    if (typeof city !== 'string' || !city.trim()) {
      return res.status(400).json({ error: 'City is required' });
    }

    return fetchWeather(res, WEATHER_URL, { q: city.trim() }, 'weather');
  });

  app.get('/weather-by-coords', async (req, res) => {
    const { lat, lon } = req.query;
    const latitude = Number(lat);
    const longitude = Number(lon);

    if (typeof lat !== 'string' || !lat.trim() ||
        typeof lon !== 'string' || !lon.trim() ||
        !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
        latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: 'Valid latitude and longitude are required'
      });
    }

    return fetchWeather(res, WEATHER_URL, { lat: latitude, lon: longitude }, 'weather');
  });

  app.get('/forecast', async (req, res) => {
    const city = req.query.city;
    if (typeof city !== 'string' || !city.trim()) {
      return res.status(400).json({ error: 'City is required' });
    }

    return fetchWeather(res, FORECAST_URL, { q: city.trim() }, 'forecast');
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createApp().listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = { createApp };
