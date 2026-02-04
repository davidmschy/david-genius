const axios = require('axios');
const { getAIResponse } = require('./ai');
const Message = require('../db/models/Message');

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API = 'https://api.telegram.org/bot';

async function sendTelegramMessage(chatId, text) {
  if (!TELEGRAM_TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN not configured');
  }

  try {
    const url = `${TELEGRAM_API}${TELEGRAM_TOKEN}/sendMessage`;
    
    // Truncate message if too long (Telegram limit is 4096)
    const truncatedText = text.length > 4000 ? text.substring(0, 4000) + '...' : text;
    
    const response = await axios.post(url, {
      chat_id: chatId,
      text: truncatedText,
      parse_mode: 'HTML'
    }, {
      timeout: 10000
    });

    console.log('Telegram message sent successfully');
    return response.data;
  } catch (error) {
    console.error('Error sending Telegram message:', error.message);
    if (error.response) {
      console.error('Telegram API error:', error.response.data);
    }
    throw error;
  }
}

async function processTelegramMessage(webhookBody) {
  try {
    const message = webhookBody.message;
    
    if (!message || !message.text) {
      console.log('No text message in webhook payload');
      return;
    }

    const chatId = message.chat.id;
    const text = message.text;
    const userId = message.from.id;
    const userName = message.from.first_name || message.from.username || 'User';
    const chatType = message.chat.type;

    console.log(`Message from ${userName} (${userId}): ${text}`);

    // Skip processing for group chats unless mentioned (for now)
    if (chatType === 'group' || chatType === 'supergroup') {
      // Only respond if bot is mentioned or it's a direct reply
      if (!text.includes('@Clawdthe_bot') && !text.toLowerCase().includes('david-genius')) {
        console.log('Skipping group message without mention');
        return;
      }
    }

    // Get conversation history for context (if database available)
    let conversationHistory = [];
    if (process.env.DATABASE_URL) {
      try {
        const recentMessages = await Message.getRecent(userId.toString(), 5);
        conversationHistory = recentMessages.reverse().map(msg => ([
          { role: 'user', content: msg.text },
          { role: 'assistant', content: msg.response }
        ])).flat();
      } catch (dbError) {
        console.log('Database not available for conversation history:', dbError.message);
      }
    }

    // Get AI response
    const aiResponse = await getAIResponse(text, userName, conversationHistory);

    // Send response to Telegram
    await sendTelegramMessage(chatId, aiResponse);

    // Store in database (if available)
    if (process.env.DATABASE_URL) {
      try {
        await Message.create({
          userId: userId.toString(),
          chatId: chatId.toString(),
          text: text,
          response: aiResponse,
          channel: 'telegram'
        });
        console.log('Message stored in database');
      } catch (dbError) {
        console.log('Failed to store message:', dbError.message);
      }
    }

    console.log('Message processed and stored successfully');

  } catch (error) {
    console.error('Error processing Telegram message:', error);
    
    // Try to send error message to user
    try {
      if (webhookBody.message && webhookBody.message.chat) {
        await sendTelegramMessage(
          webhookBody.message.chat.id,
          'Sorry, I encountered an error processing your message. Please try again later.'
        );
      }
    } catch (sendError) {
      console.error('Failed to send error message:', sendError);
    }
  }
}

module.exports = { 
  processTelegramMessage,
  sendTelegramMessage 
};
