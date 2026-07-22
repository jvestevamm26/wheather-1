# Weather AI

Weather AI is a simple chatbot that answers weather questions about cities around the world. It gets live forecasts from wttr.in and uses OpenAI to turn the data into friendly, easy-to-understand answers.

## Setup

Add your key to `.env`:

```env
OPENAI_API_KEY=your_key_here
```

Start the app:

```powershell
npm.cmd start
```

Open `http://localhost:3000`.

## Folders

- `ai/` — OpenAI integration
- `api/` — chat and weather APIs
- `public/` — website files
- `server.js` — Node server
