const { query } = require('../connection');

class Message {
  static async create({ userId, chatId, text, response, channel = 'telegram' }) {
    const sql = `
      INSERT INTO messages (id, user_id, chat_id, text, response, channel, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW())
      RETURNING *
    `;
    const result = await query(sql, [userId, chatId, text, response, channel]);
    return result.rows[0];
  }

  static async getRecent(userId, limit = 10) {
    const sql = `
      SELECT * FROM messages 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await query(sql, [userId, limit]);
    return result.rows;
  }

  static async getByChat(chatId, limit = 50) {
    const sql = `
      SELECT * FROM messages 
      WHERE chat_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await query(sql, [chatId, limit]);
    return result.rows;
  }

  static async getStats() {
    const sql = `
      SELECT 
        COUNT(*) as total_messages,
        COUNT(DISTINCT user_id) as unique_users,
        COUNT(DISTINCT chat_id) as unique_chats
      FROM messages
    `;
    const result = await query(sql);
    return result.rows[0];
  }
}

module.exports = Message;
