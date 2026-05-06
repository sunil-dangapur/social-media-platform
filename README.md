# Social Media Publishing Platform

A full-stack social media publishing platform that allows users to create, schedule, and publish posts to platforms like Telegram.

## Features

- User Authentication
- Create & Schedule Posts
- Telegram Integration
- Queue-based Publishing System
- Worker Architecture
- Protected Routes
- Dashboard UI

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS

### Backend
- TypeScript
- Cloudflare Workers
- Queue Workers
- JWT Authentication

## Project Structure

/social-backend
/social-frontend

## Environment Variables

Create `.dev.vars`

```env
TELEGRAM_BOT_TOKEN=YOUR_TOKEN
TELEGRAM_CHAT_ID=YOUR_CHAT_ID
```

## Run Frontend

```bash
cd social-frontend
npm install
npm run dev
```

## Run Backend

```bash
cd social-backend
npm install
npx wrangler dev
```
