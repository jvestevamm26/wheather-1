function extractCity(question) {
  const end = "(?:\\?|$|\\s+(?:today|tomorrow|now|this|next|on)\\b)";
  const match = question.match(new RegExp(`\\b(?:in|for|at|near)\\s+([\\p{L} .,'-]+?)${end}`, "iu"))
    || question.match(new RegExp(`\\bhow\\s+(?:warm|cold|hot)\\s+is(?:\\s+it)?(?:\\s+in)?\\s+([\\p{L} .,'-]+?)${end}`, "iu"));
  return match?.[1]?.trim() || "London";
}

async function askOpenAI(question, weather) {
  const area = weather.nearest_area?.[0];
  const data = {
    location: [area?.areaName?.[0]?.value, area?.region?.[0]?.value, area?.country?.[0]?.value].filter(Boolean).join(", "),
    current: weather.current_condition?.[0],
    forecast: weather.weather?.map(day => ({
      date: day.date,
      minC: day.mintempC,
      maxC: day.maxtempC,
      hourly: day.hourly?.map(hour => ({
        time: hour.time,
        tempC: hour.tempC,
        condition: hour.weatherDesc?.[0]?.value,
        chanceOfRain: hour.chanceofrain
      }))
    }))
  };
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.6-sol",
      input: [
        { role: "system", content: "You are a concise, friendly weather assistant. Answer only from the supplied live weather JSON. Mention useful clothing or umbrella advice when appropriate. Use Celsius and km/h. Never invent data." },
        { role: "user", content: `Question: ${question}\nLive weather JSON: ${JSON.stringify(data)}` }
      ]
    }),
    signal: AbortSignal.timeout(15_000)
  });
  if (!response.ok) throw new Error(`OpenAI returned ${response.status}`);
  const result = await response.json();
  const text = result.output?.flatMap(item => item.content || []).find(item => item.type === "output_text")?.text;
  if (!text) throw new Error("No AI response text");
  return text.trim();
}

module.exports = { extractCity, askOpenAI };
