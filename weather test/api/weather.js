async function getWeather(city) {
  const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
  const response = await fetch(url, {
    headers: { "User-Agent": "WeatherAI/1.0" },
    signal: AbortSignal.timeout(15_000)
  });
  if (!response.ok) throw new Error("Weather service unavailable");

  const weather = await response.json();
  if (!weather.current_condition?.[0]) throw new Error("Location not found");
  return weather;
}

function formatWeather(weather) {
  const current = weather.current_condition[0];
  const area = weather.nearest_area?.[0];
  const place = area?.areaName?.[0]?.value || "this location";
  const country = area?.country?.[0]?.value;
  const condition = current.weatherDesc?.[0]?.value?.toLowerCase() || "mixed conditions";
  return `In ${place}${country ? `, ${country}` : ""}, it is ${current.temp_C}°C and ${condition}. It feels like ${current.FeelsLikeC}°C, with ${current.humidity}% humidity and winds around ${current.windspeedKmph} km/h.`;
}

module.exports = { getWeather, formatWeather };
