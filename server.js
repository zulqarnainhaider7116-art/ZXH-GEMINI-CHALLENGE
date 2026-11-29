require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const db = require('./database/db');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'ZXH-LOCAL-ONLY-CHANGE-JWT-SECRET';
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use('/api/', rateLimit({ windowMs: 60 * 1000, limit: 90, standardHeaders: true, legacyHeaders: false }));

// Serve the root-level website and assets directly from the Vercel Express function.
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));

function requireAdmin(req, res, next) {
  const token = req.cookies.zxh_admin || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ success: false, error: 'Authentication required.' });
  try { req.admin = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ success: false, error: 'Session expired. Please sign in again.' }); }
}
const rows = (sql, params = []) => db.prepare(sql).all(...params);
const one = (sql, params = []) => db.prepare(sql).get(...params);
const run = (sql, params = []) => db.prepare(sql).run(...params);

app.get('/api/health', (req, res) => res.json({ success: true, service: 'ZXH OFFICIAL API', status: 'online' }));
app.get('/api/projects', (req, res) => res.json(rows('SELECT * FROM projects ORDER BY id DESC')));
app.get('/api/tools', (req, res) => res.json(rows('SELECT * FROM tools ORDER BY id DESC')));

app.post('/api/contact', (req, res) => {
  const { full_name, email, subject, message } = req.body || {};
  if (![full_name, email, subject, message].every(v => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ success: false, error: 'Please complete every field.' });
  }
  if (full_name.length > 120 || email.length > 180 || subject.length > 180 || message.length > 5000) {
    return res.status(400).json({ success: false, error: 'One or more fields exceed the allowed length.' });
  }
  run('INSERT INTO messages (full_name,email,subject,message) VALUES (?,?,?,?)',
    [full_name.trim(), email.trim(), subject.trim(), message.trim()]);
  res.status(201).json({ success: true, message: 'Inquiry received successfully.' });
});

app.post('/api/ai/chat', (req, res) => {
  const prompt = String((req.body || {}).prompt || '').trim().slice(0, 800);
  if (!prompt) return res.status(400).json({ success: false, error: 'Enter a message first.' });
  const q = prompt.toLowerCase();
  let reply = 'I can help with ZXH OFFICIAL projects, tools, web development, automation, and security services. What would you like to know?';
  if (/who|founder|ceo|behind/.test(q)) reply = 'ZXH OFFICIAL is the development brand of ZULQARNAIN X HAIDER.';
  else if (/project|portfolio|work/.test(q)) reply = rows('SELECT title,category,summary,live_url FROM projects ORDER BY id DESC').map(p => p.title + ' — ' + p.summary + ' (' + p.live_url + ')').join('\n');
  else if (/tool|utility/.test(q)) reply = rows('SELECT name,category,description FROM tools ORDER BY id DESC').map(t => t.name + ' (' + t.category + ') — ' + t.description).join('\n');
  else if (/contact|hire|commission/.test(q)) reply = 'Use the Direct Command Desk contact form to submit your project brief.';
  res.json({ success: true, mode: 'zxh-engine', reply });
});

app.post('/api/admin/login', (req, res) => {
  const email = String((req.body || {}).email || '').toLowerCase().trim();
  const password = String((req.body || {}).password || '');
  const admin = one('SELECT * FROM admins WHERE email = ?', [email]);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  const token = jwt.sign({ id: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: '8h' });
  res.cookie('zxh_admin', token, { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, maxAge: 8 * 60 * 60 * 1000, path: '/' });
  res.json({ success: true, admin: { email: admin.email } });
});
app.get('/api/admin/session', requireAdmin, (req, res) => res.json({ success: true, admin: { email: req.admin.email } }));
app.post('/api/admin/logout', (req, res) => { res.clearCookie('zxh_admin', { path: '/' }); res.json({ success: true }); });
app.get('/api/admin/dashboard', requireAdmin, (req, res) => res.json({
  projects: rows('SELECT * FROM projects ORDER BY id DESC'),
  tools: rows('SELECT * FROM tools ORDER BY id DESC'),
  messages: rows('SELECT * FROM messages ORDER BY id DESC')
}));
app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (![b.title,b.category,b.summary,b.architecture,b.live_url].every(v => typeof v === 'string' && v.trim())) return res.status(400).json({success:false,error:'All project fields are required.'});
  const result = run('INSERT INTO projects (title,category,summary,architecture,live_url) VALUES (?,?,?,?,?)',[b.title.trim(),b.category.trim(),b.summary.trim(),b.architecture.trim(),b.live_url.trim()]);
  res.status(201).json({success:true,id:result.lastInsertRowid});
});
app.post('/api/admin/tools', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (![b.name,b.category,b.description,b.endpoint_or_url].every(v => typeof v === 'string' && v.trim())) return res.status(400).json({success:false,error:'All tool fields are required.'});
  const result = run('INSERT INTO tools (name,category,description,endpoint_or_url) VALUES (?,?,?,?)',[b.name.trim(),b.category.trim(),b.description.trim(),b.endpoint_or_url.trim()]);
  res.status(201).json({success:true,id:result.lastInsertRowid});
});
app.delete('/api/admin/:resource/:id', requireAdmin, (req, res) => {
  const table = ({ projects:'projects', tools:'tools', messages:'messages' })[req.params.resource];
  if (!table) return res.status(404).json({success:false,error:'Unknown resource.'});
  const result = run('DELETE FROM ' + table + ' WHERE id = ?', [Number(req.params.id)]);
  res.json({success:true,deleted:result.changes});
});
app.patch('/api/admin/messages/:id/read', requireAdmin, (req, res) => {
  const result = run('UPDATE messages SET is_read = 1 WHERE id = ?', [Number(req.params.id)]);
  res.json({success:true,updated:result.changes});
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log('ZXH OFFICIAL server listening on ' + port));
}
module.exports = app;
