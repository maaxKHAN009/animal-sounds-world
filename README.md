<div align="center">
<img width="1200" height="475" alt="Animal Sounds World" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🌍 Animal Sounds World - Enhanced Edition

A modern, interactive React + Express web application featuring a vibrant cyberpunk-themed multiplayer animal exploration game with AI-powered chatbot integration.

**Live Features:**
- 🎮 Interactive 2D Canvas-based World
- 🎨 Glassmorphic Dark Theme with Neon Effects  
- 🦁 Pixel Art Animals with Smooth Animations
- 🗺️ Dynamic Procedural Terrain Generation
- 🎤 Sound Recording & Playback
- 💬 AI-Powered Chatbot (Google Gemini)
- 👨‍💼 Admin Dashboard with User Management
- 📱 Responsive Mobile-Friendly Design

## 🚀 Quick Start

### Prerequisites
- Node.js 20.x or higher
- npm or yarn package manager
- Gemini API Key (free at [ai.google.dev](https://ai.google.dev))

### Local Development

1. **Clone and Install**
   ```bash
   git clone <your-repo-url>
   cd animal-sounds-world
   npm install
   ```

2. **Set Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

4. **Login Credentials**
   - **Admin Account:**
     - Username: `maghaz._.khan`
     - Password: `ubuntu099009`
   - **Create New Account:** Register with any username/password

## 🎯 Features Overview

### Game Canvas
- **Animated Terrain** - Trees sway, water ripples, mountains with gradients
- **Player Movement** - WASD or Arrow keys to navigate
- **Animal Interaction** - Click nearby animals to hear sounds
- **Real-time HUD** - Status panel, minimap, FPS counter
- **Proximity Detection** - Automatic sound playback when near animals

### Admin Dashboard
- User account management (approve/reject registrations)
- Real-time statistics dashboard
- Game controls and settings
- Responsive grid-based layout

### Authentication
- User registration with country selection
- Admin approval workflow
- Local session persistence
- Secure password handling

### Chat System
- Real-time AI chatbot (Google Gemini)
- Context-aware responses
- High-level thinking for complex queries
- Accessible from game canvas

## 📦 Tech Stack

**Frontend:**
- React 19 with TypeScript
- Vite (fast bundler)
- TailwindCSS 4 with custom theme
- Canvas API for game rendering
- React Router DOM for navigation
- Zustand for state management
- Lucide Icons for UI

**Backend:**
- Express.js server
- SQLite database (better-sqlite3)
- Vite dev server integration
- CORS-enabled API routes

**AI/ML:**
- Google Generative AI (Gemini 3.1 Pro)
- Advanced reasoning with thinking mode

## 🎨 Design System

### Color Scheme
- **Dark Theme** - Slate-950 to slate-800 backgrounds
- **Neon Accents** - Cyan (#00FFFF), Lime (#00FF88), Pink (#FF1493)
- **Glassmorphism** - Backdrop blur with transparency
- **Glow Effects** - Neon text shadows and box glows

### Animations
- **Pulse Glow** - Pulsing light effects (2s cycle)
- **Float** - Gentle up/down movement (3s cycle)
- **Shimmer** - Animated gradient backgrounds
- **Scan Lines** - Retro CRT effect overlay

### Typography
- **Monospace** - Technical/cyber aesthetic
- **Neon Text** - Glowing text effects
- **Contrasting** - High readability on dark backgrounds

## 🚀 Deployment to Vercel

### 1. Prepare Repository
```bash
git add .
git commit -m "Production release: Enhanced Animal Sounds World"
git push origin main
```

### 2. Create Vercel Project
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Select the root directory

### 3. Configure Environment Variables
In Vercel Project Settings → Environment Variables, add:

| Variable Name | Value |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key |
| `NODE_ENV` | `production` |

### 4. Build Settings
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm ci`

### 5. Deploy
Click "Deploy" and wait for the build to complete.

**Your app will be live at:** `https://[project-name].vercel.app`

## 📚 Project Structure

```
animal-sounds-world/
├── src/
│   ├── components/
│   │   ├── GameCanvas.tsx        # Main game canvas with rendering
│   │   ├── Login.tsx             # Glassmorphic login form
│   │   ├── AdminPanel.tsx        # Admin dashboard
│   │   ├── AddAnimalModal.tsx    # Animal creation modal
│   │   ├── Chatbot.tsx           # AI chatbot widget
│   ├── lib/
│   │   ├── animations.ts         # Animation utility functions
│   │   ├── spriteRenderer.ts     # Canvas sprite rendering
│   │   ├── db.ts                 # Database utilities
│   ├── store/
│   │   ├── useStore.ts           # Zustand global state
│   ├── App.tsx                   # Main router component
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Global styles & animations
├── server.ts                     # Express server
├── vite.config.ts                # Vite configuration
├── tailwind.config.ts            # TailwindCSS configuration
├── tsconfig.json                 # TypeScript configuration
├── vercel.json                   # Vercel deployment config
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 🔧 Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run TypeScript type checking
npm run clean     # Remove dist folder
```

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Admin
- `GET /api/admin/users` - List users (requires admin)
- `POST /api/admin/users/:id/status` - Update user status

### Animals
- `GET /api/animals` - Get all animals
- `POST /api/animals` - Add new animal
- `POST /api/animals/sync` - Sync multiple animals

## 🎮 Game Controls

| Key | Action |
|---|---|
| `W` / `↑` | Move Up |
| `A` / `←` | Move Left |
| `S` / `↓` | Move Down |
| `D` / `→` | Move Right |
| `Q` | Add Animal |
| `Space` | Interact with nearby animals |

## 🐛 Troubleshooting

### "GEMINI_API_KEY not set"
- Ensure `.env.local` exists in project root
- API key must be configured in Vercel environment variables

### Port 3000 already in use
```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows
```

### Database locked error
- Delete `game.db` and restart the server
- Database will reinitialize with default admin user

## 📝 License

This project is provided as-is for educational and demonstration purposes.

## 🤝 Contributing

Contributions welcome! Please follow the existing code style and test thoroughly.

## 📞 Support

For issues and questions, please open a GitHub issue or contact the development team.

---

**Last Updated:** March 6, 2026  
**Version:** 2.0.0 - Enhanced Edition  
**Status:** ✅ Production Ready
