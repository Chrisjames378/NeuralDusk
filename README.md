# NeuralDusk | Ghostform Autonomous Command Center

An underground electronic music command center and audiovisual hub powered by autonomous dual-AI (**Gemini 3.7 Flash × DeepSeek-R1**).

Official Hub: [ghostform.ai.studio](https://ghostform.ai.studio)

---

## 🚀 Quick Deployment Guide

### Option 1: Export Directly to GitHub from Google AI Studio
1. In the Google AI Studio top-right navigation / settings menu, click **Export to GitHub** (or **Download ZIP**).
2. Connect your GitHub account and select your desired repository name (e.g. `ghostform-command-center`).
3. AI Studio will automatically push the entire repository to GitHub.

---

### Option 2: Deploy to Vercel in 2 Minutes

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
2. Select your imported **GitHub Repository**.
3. **Framework Preset**: Select **Vite** (Build command: `npm run build`, Output Directory: `dist`).
4. **Environment Variables**:
   - Add `GEMINI_API_KEY` = `your_google_gemini_api_key`
5. Click **Deploy**. Vercel will automatically build and serve the application globally with SSL.

---

### Option 3: Manual Git Push via Terminal

If you have downloaded the repository or are working in a local terminal:

```bash
# 1. Initialize git (if not already done)
git init
git add .
git commit -m "feat: NeuralDusk Ghostform command center with dual-AI synthesis"

# 2. Create repository on GitHub and link remote
git remote add origin https://github.com/YOUR_USERNAME/ghostform-command-center.git
git branch -M main
git push -u origin main

# 3. Deploy via Vercel CLI (Optional)
npx vercel
```

---

## 🎛️ Key Features

- **Official Hub Synchronization**: Synced with [`ghostform.ai.studio`](https://ghostform.ai.studio)
- **16:9 Audio-Reactive Visualizer**: 5 themes, particle rain, and 10s WebM HD video recording
- **909 & 2-Step Beat Sequencer**: 16-step grid, micro-timing swing, live Web Audio synthesis
- **AI Stem Lab**: 4-channel real-time stem isolator with live volume/mute/solo and VIP remix director
- **Real-Time DSP Mastering Suite**: 5-band parametric EQ, tape saturation, stereo width, True-Peak VU meters
- **Release Dispatchers**: SoundCloud metadata formatter, Bandcamp 3D vinyl & cassette package, and YouTube Kit
- **Physical Merch Studio**: Gatefold vinyl, smoky cassettes, and cyberpunk apparel customizer
- **Promo & Countdown Hub**: Live release drop timer, EPK press release generator, and social campaign threads

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Run full-stack dev server
npm run dev

# Build for production
npm run build
```
