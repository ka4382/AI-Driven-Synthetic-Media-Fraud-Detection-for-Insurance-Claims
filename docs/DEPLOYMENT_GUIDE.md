# GuardLens AI — Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js 18+
- npm 9+
- (Optional) MongoDB Atlas account for persistent storage

### 1. Clone and Install

```bash
# Clone or navigate to project
cd MediaFraud_proj

# Install frontend dependencies
cd client
npm install
cd ..

# Install backend dependencies
cd server
npm install
cd ..
```

### 2. Run Frontend (React + Vite)

```bash
cd client
npm run dev
# → App running at http://localhost:5173
```

### 3. Run Backend (Express)

```bash
cd server
npm run dev
# → API running at http://localhost:5000
# → NOTE: Frontend works without backend (uses localStorage mock)
```

---

## Frontend Deployment — Vercel

### Step 1: Create Vercel Account
Go to [vercel.com](https://vercel.com) and sign up with GitHub, GitLab, or Bitbucket.

### Step 2: Push to GitHub
```bash
git init
git add .
git commit -m "Initial GuardLens AI project"
git remote add origin https://github.com/your-username/guardlens-ai.git
git push -u origin main
```

### Step 3: Import to Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Set **Root Directory** to `client`
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```
7. Click **Deploy**

### Vercel `vercel.json` (optional, for SPA routing)
Create `/client/vercel.json`:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

---

## Backend Deployment — Render

### Step 1: Go to Render
Visit [render.com](https://render.com) and create an account.

### Step 2: New Web Service
1. Click **New → Web Service**
2. Connect your GitHub repository
3. Set:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
   - **Environment**: Node

### Step 3: Environment Variables
Add in Render dashboard:
```
JWT_SECRET=your-super-secret-key-change-me
PORT=5000
NODE_ENV=production
```

### Step 4: Deploy
Click **Create Web Service**. Render will deploy and give you a URL like:
`https://guardlens-backend.onrender.com`

---

## Database Setup — MongoDB Atlas

### Step 1: Create Atlas Cluster
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create free M0 cluster
3. Create database user
4. Whitelist `0.0.0.0/0` for Render IP

### Step 2: Get Connection String
```
mongodb+srv://username:password@cluster.mongodb.net/guardlens?retryWrites=true&w=majority
```

### Step 3: Add to Render ENV
```
MONGODB_URI=mongodb+srv://...
```

### Step 4: Update `/server/index.js`
Add Mongoose connection (replace in-memory store).

---

## Environment Variables Reference

### Frontend (`/client/.env`)
```
VITE_API_URL=http://localhost:5000
```

### Backend (`/server/.env`)
```
PORT=5000
JWT_SECRET=your-secret-key-here
MONGODB_URI=mongodb+srv://...
NODE_ENV=development
```

---

## Quick Start Commands Summary

```bash
# Frontend
cd client && npm install && npm run dev

# Backend  
cd server && npm install && npm run dev

# Build frontend for production
cd client && npm run build
```

---

## Troubleshooting

| Issue | Solution |
|-------|---------|
| CORS errors | Backend `cors({ origin: '*' })` is already set |
| Frontend works without backend | By design — uses localStorage mock data |
| Port 5173 in use | `npm run dev -- --port 5174` |
| JWT errors | Check `JWT_SECRET` env var matches on both ends |
| Vite proxy not working | Ensure backend is running on port 5000 |
