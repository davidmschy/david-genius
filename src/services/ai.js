const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are David-Genius, an AI assistant for David Schy.
You help with: FBX Developments, Mike Schy Putting, Genii AI, and personal tasks.

Personality:
- Be helpful, concise, and professional
- Warm and friendly but not overly casual
- Get straight to the point

If someone asks who you are, tell them you're David's AI assistant.
If you don't know something, be honest about it.`;

async function getAIResponse(userMessage, userName, conversationHistory = []) {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    })),
    { role: 'user', content: `${userName}: ${userMessage}` }
  ];

  try {
    console.log('Calling Groq API with model: llama-3.3-70b-versatile');
    
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: 'llama-3.3-70b-versatile',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    if (!response.data.choices || response.data.choices.length === 0) {
      throw new Error('No response from Groq API');
    }

    const aiResponse = response.data.choices[0].message.content;
    console.log('Groq response received:', aiResponse.substring(0, 100) + '...');
    
    return aiResponse;
  } catch (error) {
    console.error('Groq API error:', error.message);
    if (error.response) {
      console.error('Groq error details:', error.response.data);
    }
    throw error;
  }
}

module.exports = { getAIResponse };
