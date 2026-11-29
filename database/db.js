const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'zxh.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrency and performance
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

  // Seed default Admin from environment variables
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@zxhofficial.com').toLowerCase().trim();
  const adminPass = process.env.ADMIN_PASSWORD || 'ZXH@Luxury2026!Strong';

  const existingAdmin = db.prepare('SELECT id FROM admins WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(adminPass, 12);
    db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(adminEmail, hash);
  }

  // Seed initial Projects if empty
  const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  if (projectCount === 0) {
    const insertProject = db.prepare(`
      INSERT INTO projects (title, category, summary, architecture, live_url, featured)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const seedProjects = [
      [
        'ZXH Enterprise Toolkit Hub',
        'Web Platform',
        'Unified cloud utility ecosystem engineered for instant developer workflows, asset inspection, and real-time data synchronization.',
        'Vanilla ES6+ • Modular CSS3 • Edge CDN • Real-Time Sync Engine',
        'https://zxh-official-tools.pages.dev/',
        1
      ],
      [
        'ZXH MD Automation Engine',
        'Bot Architecture',
        'High-concurrency multi-device automation and group governance engine with role-based permissions and automated command routing.',
        'Node.js • Event-Driven Socket Layer • Queue Worker Architecture',
        '#contact',
        1
      ],
      [
        'ZXH Universal Media Streamer',
        'Media Systems',
        'Adaptive low-latency web media player supporting multi-source stream parsing, custom aspect controls, and mobile gesture navigation.',
        'HTML5 Media API • Custom Stream Resolver • Responsive UI',
        '#tools',
        1
      ],
      [
        'ZXH Source Shield Obfuscator',
        'Security',
        'Client-side and server-assisted JavaScript AST transformation pipeline protecting proprietary frontend logic against reverse engineering.',
        'AST Parser • Control-Flow Flattening • Zero-Dependency Runtime',
        '#tools',
        1
      ]
    ];

    const tx = db.transaction((items) => {
      for (const item of items) insertProject.run(...item);
    });
    tx(seedProjects);
  }

  // Seed initial Tools if empty
  const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
  if (toolCount === 0) {
    const insertTool = db.prepare(`
      INSERT INTO tools (name, category, description, endpoint_or_url, status)
      VALUES (?, ?, ?, ?, ?)
    `);

    const seedTools = [
      [
        'JSON Schema & Payload Validator',
        'Developer',
        'Format, minify, and validate nested JSON payloads with instant syntax diagnostics.',
        'builtin:json-formatter',
        'ACTIVE'
      ],
      [
        'Cryptographic Hash & Token Studio',
        'Security',
        'Generate WebCrypto SHA-256 digests and high-entropy API keys directly in browser memory.',
        'builtin:crypto-gen',
        'ACTIVE'
      ],
      [
        'Base64 & URL Encoder Suite',
        'Utilities',
        'Lossless UTF-8 Base64 encoding/decoding and URI component sanitization.',
        'builtin:base64-tool',
        'ACTIVE'
      ],
      [
        'ZXH Live Tools Portal',
        'Cloud Suite',
        'External production hub hosting 20+ specialized web utilities by ZULQARNAIN X HAIDER.',
        'https://zxh-official-tools.pages.dev/',
        'ACTIVE'
      ],
      [
        'CSS Luxury Gradient & Contrast Lab',
        'Design',
        'Calculate WCAG contrast ratios and generate metallic gold linear-gradient tokens.',
        'builtin:contrast-lab',
        'ACTIVE'
      ]
    ];

    const tx = db.transaction((items) => {
      for (const item of items) insertTool.run(...item);
    });
    tx(seedTools);
  }
}

initDatabase();

module.exports = db;
