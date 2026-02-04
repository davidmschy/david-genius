# Deploy to Render Script
# Run this after the web service is deployed

# Set the webhook (replace with your actual Render URL)
$RENDER_URL = Read-Host "Enter your Render URL (e.g., https://david-genius.onrender.com)"

$TELEGRAM_TOKEN = Read-Host "Enter your Telegram Bot Token"
$WEBHOOK_URL = "$RENDER_URL/telegram"

Write-Host "Setting Telegram webhook to: $WEBHOOK_URL"

$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    url = $WEBHOOK_URL
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "https://api.telegram.org/bot$TELEGRAM_TOKEN/setWebhook" -Method POST -Headers $headers -Body $body
    Write-Host "Webhook set successfully!"
    Write-Host ($response | ConvertTo-Json)
} catch {
    Write-Host "Error setting webhook: $_"
}

# Verify webhook
Write-Host "`nVerifying webhook..."
try {
    $info = Invoke-RestMethod -Uri "https://api.telegram.org/bot$TELEGRAM_TOKEN/getWebhookInfo" -Method GET
    Write-Host ($info | ConvertTo-Json)
} catch {
    Write-Host "Error getting webhook info: $_"
}
