# Deployment Instructions for Render.com

## Step 1: Connect GitHub Repository
1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub account
4. Select the `davidmschy/david-genius` repository

## Step 2: Configure Web Service
- **Name**: `david-genius`
- **Environment**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Plan**: Starter ($7/month) or Free

## Step 3: Add PostgreSQL Database
1. Click "New +" → "PostgreSQL"
- **Name**: `david-genius-db`
- **Plan**: Starter or Free
2. Copy the "Internal Database URL" 
3. Add it as environment variable `DATABASE_URL`

## Step 4: Set Environment Variables
In the Web Service settings, add these environment variables:

```
TELEGRAM_BOT_TOKEN=<your_telegram_bot_token>
GROQ_API_KEY=<your_groq_api_key>
NODE_ENV=production
DATABASE_URL=<from PostgreSQL service>
```

## Step 5: Deploy
1. Click "Create Web Service"
2. Wait for build to complete
3. Copy the deployed URL (e.g., `https://david-genius.onrender.com`)

## Step 6: Set Telegram Webhook
```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://david-genius.onrender.com/telegram"}'
```

## Step 7: Verify
1. Visit `https://david-genius.onrender.com/health`
2. Send message to @Clawdthe_bot
3. Check Render logs for activity

## Troubleshooting

**Health check fails:**
- Check that DATABASE_URL is set correctly
- Check Render logs for startup errors

**Bot doesn't respond:**
- Verify TELEGRAM_BOT_TOKEN is correct
- Check that webhook URL matches your Render URL
- Check Groq API key is valid

**Database errors:**
- Run migrations manually: `npm run db:migrate`
- Check PostgreSQL connection string
