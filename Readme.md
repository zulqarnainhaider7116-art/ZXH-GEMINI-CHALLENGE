# ZXH OFFICIAL — Luxury Digital Architecture & AI Ecosystem

- **Brand:** ZXH OFFICIAL
- **Developer:** ZULQARNAIN X HAIDER
- **Tagline:** BRAND ALWAYS ZXH-OFFICIAL

## Overview
A production-grade full-stack web platform engineered with a Black (`#070709`) and Metallic Gold (`#D4AF37` / `#F3E5AB`) luxury aesthetic. Built without frontend frameworks using pure HTML5, CSS3, Vanilla ES6+ JavaScript, Three.js WebGL, Node.js/Express, and SQLite.

## Core Features
1. **Interactive 3D Spatial Hero:** Real-time WebGL metallic gold geometric monolith with pointer/touch physics and live state morphing.
2. **Dynamic Projects Portfolio:** Database-driven showcase with live filtering and modal case-study inspection.
3. **Live Tools Directory:** Real-time search, category filtering, and instant launch modals/links.
4. **Working AI Assistant:** Context-aware assistant backed by `/api/ai/chat` with rate limiting and fallback knowledge engine.
5. **Functional Contact Pipeline:** Validated inquiry submission stored directly in SQLite and viewable in Admin.
6. **Secure Admin Dashboard (`/admin.html`):** JWT HttpOnly cookie authentication with full CRUD for Projects, Tools, and Contact Messages.

## Setup & Deployment
1. Install Node.js v18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and configure `JWT_SECRET` and `ADMIN_PASSWORD`.
4. Start server: `npm start`.
5. Visit `http://localhost:3000` (Public Site) and `http://localhost:3000/admin.html` (Admin Portal).
