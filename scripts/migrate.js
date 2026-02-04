const { pool } = require('../src/db/connection');

const createTablesSQL = `
-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  chat_id VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  response TEXT,
  channel VARCHAR(50) DEFAULT 'telegram',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
`;

async function migrate() {
  console.log('Starting database migration...');
  
  try {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      console.log('Creating tables and indexes...');
      await client.query(createTablesSQL);
      
      await client.query('COMMIT');
      console.log('Migration completed successfully!');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Migration failed:', error);
      process.exit(1);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
