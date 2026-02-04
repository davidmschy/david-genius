# David-Genius AI Assistant

AI assistant for David Schy, built with Node.js, Express, Groq API, and Telegram.

## Features

- **Telegram Bot**: @Clawdthe_bot
- **AI Powered**: Llama 3.3 70B via Groq API
- **Database**: PostgreSQL for conversation history
- **Deployment**: Render.com

## Endpoints

- `GET /health` - Health check
- `POST /telegram` - Telegram webhook
- `GET /` - API info

## Environment Variables

```bash
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql://...
NODE_ENV=production
```

## Local Development

```bash
# Install dependencies
npm install

# Set environment variables
export TELEGRAM_BOT_TOKEN=your_token
export GROQ_API_KEY=your_key

# Run migrations
npm run db:migrate

# Start development server
npm run dev
```

## Deployment

1. Push code to GitHub
2. Connect repo to Render
3. Set environment variables in Render dashboard
4. Deploy

## Setting Telegram Webhook

```bash
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://david-genius.onrender.com/telegram"}'
```

## Architecture

```
david-genius/
├── src/
│   ├── server.js           # Express app
│   ├── services/
│   │   ├── ai.js           # Groq integration
│   │   └── telegram.js     # Telegram bot
│   └── db/
│       ├── connection.js   # PostgreSQL pool
│       └── models/
│           └── Message.js  # Message model
├── scripts/
│   └── migrate.js          # Database migrations
├── render.yaml             # Render config
└── package.json
```
