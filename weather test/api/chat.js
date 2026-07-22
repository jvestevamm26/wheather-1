const { extractCity, askOpenAI } = require("../ai/openai");
const { getWeather, formatWeather } = require("./weather");

async function handleChat(value) {
  const question = String(value || "").trim();
  if (!question || question.length > 500) {
    return [400, { error: "Enter a weather question under 500 characters." }];
  }

  const city = extractCity(question);
  const weather = await getWeather(city);
  let answer = formatWeather(weather);

  if (process.env.OPENAI_API_KEY) {
    try {
      answer = await askOpenAI(question, weather);
    } catch (error) {
      console.warn("OpenAI request failed; using weather summary:", error.message);
    }
  }

  return [200, { answer }];
}

module.exports = { handleChat };
