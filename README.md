# 🏥 ShafiShifa: The Digital Health Heritage of Gujranwala
**Powered by Honeybee Code Studio** | **Version:** 2.0 (Three-Act Architecture)

ShafiShifa is a high-end, responsive web application that digitizes and showcases the historical and contemporary medical luminaries of Gujranwala. It integrates cultural heritage with modern health-tech functionalities through a unique UI journey.

## 🎭 The Three-Act Architecture
The application is strictly divided into three distinct visual and functional layers:
1. **Act I (The Entry):** Heritage Gateway (`data-theme="heritage"`). Features Truck Art motifs, Wax Seals, and Cultural entry tickets.
2. **Act II (The Gazette):** Main Menu / Broadsheet (`data-theme="gazette"`). A vintage newspaper layout featuring 47 historical and medical ambassadors as guides. Features tactile desk props and typography-heavy classifieds.
3. **Act III (Deep Layers):** Action & Telemetry (`data-theme="futuristic"`). A glassmorphic, obsidian-styled UI for actual clinical features like AI Triage, Telehealth, and the Civilian Health Pass.

## 🛠 Tech Stack
* **Frontend:** React.js, Tailwind CSS, TypeScript
* **Routing:** React Router / TabNav Screen Manager
* **Backend Integration:** Firebase Firestore & WebRTC Telehealth
* **Deployment:** Docker / Nginx / Node.js

## 📁 Key Directories
* `/src/components/` - Global components (Wrappers, Gateway, Overlays)
* `/src/components/process/` - Act III Deep Layer Process Edition features (Triage, Telehealth, Pharmacy)
* `/src/components/common/` - Management Ledger & Review Desk
* `/src/styles/` - Theme tokens (`broadsheet-theme.css`)
* `/docs/` - AI Image Generation Briefs and Reachability Audit

## 🚀 Quick Start
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle
npm run build
```

## 🐳 Docker Deployment
```bash
# Build Docker image
docker build -t shafishifa-app .

# Run Docker container on port 80
docker run -d -p 80:80 shafishifa-app
```
