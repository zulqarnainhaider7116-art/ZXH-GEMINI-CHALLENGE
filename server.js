require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./src/db');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Middleware for Auth
const authenticate = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: "No token provided" });
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Unauthorized" });
        next();
    });
};

// --- API ROUTES ---

// Contact
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    if(!name || !email || !message) return res.status(400).json({ error: "All fields required" });
    db.run(`INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)`, [name, email, message], function(err) {
        if (err) return res.status(500).json({ error: "Database error" });
        res.status(201).json({ success: true, message: "Message sent to CEO!" });
    });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM admin WHERE username = ?`, [username], (err, user) => {
        if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: "Unauthorized" });
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '2h' });
        res.json({ token });
    });
});

// Projects (Public Read, Protected Write)
app.get('/api/projects', (req, res) => {
    db.all(`SELECT * FROM projects`, [], (err, rows) => res.json(rows));
});

app.post('/api/projects', authenticate, (req, res) => {
    const { title, description } = req.body;
    db.run(`INSERT INTO projects (title, description) VALUES (?, ?)`, [title, description], function(err) {
        res.json({ id: this.lastID, title, description });
    });
});

// Messages (Admin Only)
app.get('/api/messages', authenticate, (req, res) => {
    db.all(`SELECT * FROM contacts ORDER BY date DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(rows);
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`👑 ZXH Server running on port ${PORT}`));