const assert = require('node:assert/strict');
const test = require('node:test');
const { createApp } = require('./server');

async function withServer(options, run) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

function mockedClient(get) {
  return { get };
}

test('city weather request forwards city, API key, and metric units', async () => {
  let request;
  const weather = { name: 'Accra' };

  await withServer({
    apiKey: 'test-key',
    weatherClient: mockedClient(async (url, options) => {
      request = { url, options };
      return { data: weather };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather?city=Accra`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), weather);
  });

  assert.equal(request.url, 'https://api.openweathermap.org/data/2.5/weather');
  assert.deepEqual(request.options.params, {
    q: 'Accra',
    appid: 'test-key',
    units: 'metric'
  });
});

test('coordinate weather request forwards valid numeric coordinates', async () => {
  let request;

  await withServer({
    apiKey: 'test-key',
    weatherClient: mockedClient(async (url, options) => {
      request = { url, options };
      return { data: { name: 'Accra' } };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather-by-coords?lat=5.6037&lon=-0.1870`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { name: 'Accra' });
  });

  assert.deepEqual(request.options.params, {
    lat: 5.6037,
    lon: -0.187,
    appid: 'test-key',
    units: 'metric'
  });
});

test('missing API key returns a configuration error without calling provider', async () => {
  let called = false;

  await withServer({
    apiKey: '',
    weatherClient: mockedClient(async () => {
      called = true;
      return { data: {} };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather?city=Accra`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      error: 'Weather service is not configured. Please contact support.'
    });
  });

  assert.equal(called, false);
});

test('provider city-not-found errors are returned as 404', async () => {
  await withServer({
    apiKey: 'test-key',
    weatherClient: mockedClient(async () => {
      throw { response: { status: 404 }, code: 'ERR_BAD_REQUEST' };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather?city=Unknownville`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      error: 'City not found. Check the spelling and try again.'
    });
  });
});

test('provider authentication errors are reported as a service failure', async () => {
  await withServer({
    apiKey: 'test-key',
    weatherClient: mockedClient(async () => {
      throw { response: { status: 401 }, code: 'ERR_BAD_REQUEST' };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather-by-coords?lat=5.6&lon=-0.1`);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      error: 'Weather provider authentication failed. Please contact support.'
    });
  });
});

test('invalid coordinates are rejected before contacting the provider', async () => {
  let called = false;

  await withServer({
    apiKey: 'test-key',
    weatherClient: mockedClient(async () => {
      called = true;
      return { data: {} };
    })
  }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/weather-by-coords?lat=91&lon=0`);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: 'Valid latitude and longitude are required'
    });
  });

  assert.equal(called, false);
});
