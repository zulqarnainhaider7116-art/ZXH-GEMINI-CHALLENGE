const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dataDir = process.env.VERCEL ? '/tmp' : path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'zxh.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      architecture TEXT NOT NULL,
      live_url TEXT NOT NULL,
      featured INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS tools (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      endpoint_or_url TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@zxhofficial.com').toLowerCase().trim();
  const adminPass = process.env.ADMIN_PASSWORD || 'ZXH@Luxury2026!Strong';
  if (!db.prepare('SELECT id FROM admins WHERE email = ?').get(adminEmail)) {
    const hash = bcrypt.hashSync(adminPass, 12);
    db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(adminEmail, hash);
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM projects').get().count === 0) {
    const insert = db.prepare('INSERT INTO projects (title, category, summary, architecture, live_url, featured) VALUES (?, ?, ?, ?, ?, ?)');
    const items = [
      ['ZXH Enterprise Toolkit Hub','Web Platform','Unified cloud utility ecosystem for developer workflows and real-time tools.','Vanilla ES6+ • Modular CSS3 • Edge CDN','https://zxh-official-tools.pages.dev/',1],
      ['ZXH MD Automation Engine','Bot Architecture','Multi-device automation and group governance engine.','Node.js • Event-driven sockets • Queue workers','#contact',1],
      ['ZXH Universal Media Streamer','Media Systems','Adaptive web media player with multi-source stream support.','HTML5 Media API • Responsive UI','#tools',1],
      ['ZXH Source Shield Obfuscator','Security','JavaScript source protection and transformation pipeline.','AST Parser • Control-flow transformation','#tools',1]
    ];
    const tx = db.transaction(rows => rows.forEach(row => insert.run(...row)));
    tx(items);
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM tools').get().count === 0) {
    const insert = db.prepare('INSERT INTO tools (name, category, description, endpoint_or_url, status) VALUES (?, ?, ?, ?, ?)');
    const items = [
      ['JSON Schema & Payload Validator','Developer','Format, minify and validate JSON payloads.','builtin:json-formatter','ACTIVE'],
      ['Cryptographic Hash & Token Studio','Security','Generate SHA-256 digests and secure tokens.','builtin:crypto-gen','ACTIVE'],
      ['Base64 & URL Encoder Suite','Utilities','Encode and decode Base64 and URL values.','builtin:base64-tool','ACTIVE'],
      ['ZXH Live Tools Portal','Cloud Suite','Production hub for ZXH web utilities.','https://zxh-official-tools.pages.dev/','ACTIVE'],
      ['CSS Luxury Gradient & Contrast Lab','Design','Generate metallic gold gradients and contrast tokens.','builtin:contrast-lab','ACTIVE']
    ];
    const tx = db.transaction(rows => rows.forEach(row => insert.run(...row)));
    tx(items);
  }
}
initDatabase();
module.exports = db;
