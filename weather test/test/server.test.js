const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { extractCity } = require("../ai/openai");
const { formatWeather } = require("../api/weather");
const { server } = require("../server");

test("extracts a city from a weather question", () => {
  assert.equal(extractCity("What is the weather in London today?"), "London");
  assert.equal(extractCity("Will it rain in New York?"), "New York");
  assert.equal(extractCity("How warm is New York?"), "New York");
  assert.equal(extractCity("How cold is it in Toronto today?"), "Toronto");
  assert.equal(extractCity("Weather in Newark, New Jersey, USA"), "Newark, New Jersey, USA");
});

test("defaults to London when no place is supplied", () => {
  assert.equal(extractCity("What is the weather?"), "London");
});

test("formats a basic weather summary", () => {
  const result = formatWeather({
    nearest_area: [{ areaName: [{ value: "London" }], country: [{ value: "United Kingdom" }] }],
    current_condition: [{ temp_C: "19", FeelsLikeC: "18", humidity: "70", windspeedKmph: "12", weatherDesc: [{ value: "Partly cloudy" }] }]
  });
  assert.match(result, /London, United Kingdom.*19°C.*partly cloudy.*12 km\/h/);
});

test("serves the website and rejects invalid API JSON", async () => {
  await new Promise(resolve => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<title>Weather AI<\/title>/);

    const invalid = await fetch(`${base}/api/chat`, { method: "POST", body: "{" });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), { error: "Invalid JSON." });
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test("blocks static-file path traversal", async () => {
  await new Promise(resolve => server.listen(0, resolve));
  try {
    const status = await new Promise((resolve, reject) => {
      const request = http.request({ hostname: "127.0.0.1", port: server.address().port, path: "/../package.json" }, response => resolve(response.statusCode));
      request.on("error", reject);
      request.end();
    });
    assert.equal(status, 403);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
