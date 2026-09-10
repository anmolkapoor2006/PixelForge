# PixelForge

PixelForge is a media processing and compression web application for images and PDFs.

## Architecture

- **`client/`**: React + Vite frontend application.
- **`server/`**: Express.js + Prisma + Sharp + pdf-lib backend API.

## Local Setup

### 1. Backend
```bash
cd server
npm install
npx prisma generate
npx prisma db push
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### Quick Launch (Windows)
Run `start.bat` from the root directory.
