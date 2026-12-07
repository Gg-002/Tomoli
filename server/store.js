const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function createStore(filePath) {
  const absolutePath = path.resolve(filePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });

  const db = new DatabaseSync(absolutePath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      receivedAt TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT NOT NULL
    )
  `);

  const insertStmt = db.prepare(`
    INSERT INTO inquiries (id, receivedAt, name, email, phone, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  return {
    insert(record) {
      insertStmt.run(
        record.id,
        record.receivedAt,
        record.name,
        record.email,
        record.phone || '',
        record.message
      );
    },
    close() {
      db.close();
    }
  };
}

module.exports = { createStore };
